/* Wiki Studio v2 — Clean Relational Data Store & Sandbox Sync SDK (DOM-free) */
(() => {
  "use strict";

  const APP_VERSION = "2.0.0-beta.1";
  const DEFAULT_REPO = "przemekpardyak/philosophical-inquiry";
  const DEFAULT_SANDBOX_BRANCH = "thread/app-phase3-data-model";

  // Shared with Stable (no re-login, consistent theme)
  const LS_CONFIG = "phi_wiki_studio_cfg_v1";
  const LS_THEME = "phi_wiki_studio_theme_v1";

  // Strictly isolated Beta v2 namespace (zero collision with Stable or legacy beta:)
  const LS_V2_BRANCH = "phi_wiki_studio_v2_beta_branch";
  const LS_V2_DRAFT = "phi_wiki_studio_v2_beta_draft";
  const IDB_NAME = "phi_wiki_studio_v2_beta_idb";
  const IDB_STORE = "slices";

  function utcNowIso() {
    return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB unavailable"));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGet(key) {
    try {
      const db = await openDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async function idbPut(key, val) {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(val, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Non-fatal cache write failure
    }
  }

  function b64EncodeUtf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64DecodeUtf8(b64) {
    const clean = (b64 || "").replace(/\s+/g, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  function emptyLearnerState(sha = "local") {
    return {
      schema_version: 2,
      sandbox: true,
      migrated_from_main_sha: sha,
      updated_at: utcNowIso(),
      entries: {},
      collection_progress: {},
      custom_collections: [],
      library_progress: {},
      reading_queue: [],
      term_queue: {
        target_collection_id: "on-demand-terms",
        pending: [],
        resolved_archive_count: 0,
      },
      mentor_sync: { requested_at: null, request_note: "" },
    };
  }

  class StudioStore {
    constructor() {
      this.appVersion = APP_VERSION;
      this.repo = DEFAULT_REPO;
      this.token = "";
      this.sandboxBranch = DEFAULT_SANDBOX_BRANCH;
      this.mode = "disconnected"; // "github" | "local" | "disconnected"

      // Loaded read-only compiled slices
      this.manifest = null;
      this.catalog = null;
      this.library = null;
      this.curriculum = null;
      this.overlay = null;

      // Lazy caches
      this.explanationsMap = null;
      this.explanationsLoading = null;
      this.termArchive = null;

      // Mutable sandbox learner state + remote SHA + local dirty tracking
      this.remoteState = emptyLearnerState();
      this.remoteStateSha = null;
      this.state = emptyLearnerState();
      this.dirtyKeys = new Set(); // tracks dirty mutation keys for badge count

      // Relational in-memory indexes
      this.idx = this._emptyIndexes();
      this._listeners = new Set();
    }

    _emptyIndexes() {
      return {
        entryBySlug: new Map(),
        redirectBySlug: new Map(),
        worksById: new Map(),
        worksByAuthor: new Map(),
        worksByConcept: new Map(),
        readingsById: new Map(),
        readingsByConcept: new Map(),
        readingsByTension: new Map(),
        tensionsById: new Map(),
        tensionsBySlug: new Map(),
        auditsById: new Map(),
        auditsBySlug: new Map(), // includes BOTH primary & related slugs
        collectionsById: new Map(),
        collectionsBySlug: new Map(),
        domainsById: new Map(),
        unitsById: new Map(),
        inquiriesById: new Map(),
        inquiriesByCollection: new Map(),
        libraryItemById: new Map(),
      };
    }

    subscribe(fn) {
      this._listeners.add(fn);
      return () => this._listeners.delete(fn);
    }

    emit(event = "change") {
      for (const fn of this._listeners) {
        try {
          fn(event, this);
        } catch (err) {
          console.error("[StudioStore listener error]", err);
        }
      }
    }

    loadConfig() {
      try {
        const raw = localStorage.getItem(LS_CONFIG);
        if (raw) {
          const cfg = JSON.parse(raw);
          if (cfg.repo) this.repo = cfg.repo;
          if (cfg.token) this.token = cfg.token;
        }
      } catch {}
      try {
        const br = localStorage.getItem(LS_V2_BRANCH);
        if (br && br.trim()) this.sandboxBranch = br.trim();
      } catch {}
    }

    saveConfig(repo, token, sandboxBranch) {
      if (typeof repo === "string" && repo.trim()) this.repo = repo.trim();
      if (typeof token === "string") this.token = token.trim();
      if (typeof sandboxBranch === "string" && sandboxBranch.trim()) {
        this.sandboxBranch = sandboxBranch.trim();
      }
      localStorage.setItem(LS_CONFIG, JSON.stringify({ repo: this.repo, token: this.token }));
      localStorage.setItem(LS_V2_BRANCH, this.sandboxBranch);
    }

    clearToken() {
      this.token = "";
      localStorage.setItem(LS_CONFIG, JSON.stringify({ repo: this.repo, token: "" }));
    }

    getTheme() {
      const saved = localStorage.getItem(LS_THEME);
      if (saved === "dark" || saved === "light") return saved;
      const prefersDark =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      return prefersDark ? "dark" : "light";
    }

    setTheme(theme) {
      const next = theme === "dark" ? "dark" : "light";
      localStorage.setItem(LS_THEME, next);
      return next;
    }

    // ---------- GitHub & Local HTTP Transport ----------
    async ghFetch(path, opts = {}) {
      const headers = Object.assign(
        {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
        opts.headers || {}
      );
      if (this.token) headers.Authorization = `Bearer ${this.token}`;
      const res = await fetch(`https://api.github.com/repos/${this.repo}${path}`, {
        ...opts,
        headers,
        cache: "no-store",
      });
      if (!res.ok) {
        let detail = "";
        try {
          const j = await res.json();
          detail = j.message || "";
        } catch {}
        const err = new Error(`GitHub API ${res.status}${detail ? `: ${detail}` : ""}`);
        err.status = res.status;
        throw err;
      }
      return res;
    }

    async fetchRawJson(relPath, ref) {
      if (this.mode === "local") {
        const res = await fetch(`../${relPath}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`Local HTTP ${res.status} for ../${relPath}`);
        return await res.json();
      }
      const res = await this.ghFetch(`/contents/${relPath}?ref=${encodeURIComponent(ref)}`, {
        headers: { Accept: "application/vnd.github.raw+json" },
      });
      return await res.json();
    }

    async fetchJsonWithSha(relPath, ref) {
      if (this.mode === "local") {
        const data = await this.fetchRawJson(relPath, ref);
        return { data, sha: "local" };
      }
      const res = await this.ghFetch(`/contents/${relPath}?ref=${encodeURIComponent(ref)}`);
      const meta = await res.json();
      if (meta && typeof meta.content === "string" && meta.encoding === "base64") {
        return { data: JSON.parse(b64DecodeUtf8(meta.content)), sha: meta.sha };
      }
      // Large file fallback (>1MB)
      const data = await this.fetchRawJson(relPath, ref);
      return { data, sha: meta.sha || null };
    }

    async _loadSliceCached(sliceKey, sliceMeta, ref) {
      const cacheKey = `${this.mode}:${this.repo}:${ref}:${sliceKey}`;
      const cached = await idbGet(cacheKey);
      if (cached && cached.sha256 === sliceMeta.sha256 && cached.payload) {
        return { payload: cached.payload, fromCache: true };
      }
      const payload = await this.fetchRawJson(sliceMeta.path, ref);
      await idbPut(cacheKey, { sha256: sliceMeta.sha256, payload, cached_at: utcNowIso() });
      return { payload, fromCache: false };
    }

    async loadFromGithub() {
      this.mode = "github";
      return await this._loadAllSlices(this.sandboxBranch);
    }

    async loadFromLocalHttp() {
      this.mode = "local";
      return await this._loadAllSlices("local");
    }

    async _loadAllSlices(ref) {
      const manifest = await this.fetchRawJson("core/studio/manifest.json", ref);
      this.manifest = manifest;

      const s = manifest.slices;
      const [catR, libR, curR, ovlR, stateR] = await Promise.all([
        this._loadSliceCached("catalog", s.catalog, ref),
        this._loadSliceCached("library", s.library, ref),
        this._loadSliceCached("curriculum", s.curriculum, ref),
        this._loadSliceCached("learner_overlay", s.learner_overlay, ref),
        this.fetchJsonWithSha(manifest.mutable.learner_state.path, ref),
      ]);

      this.catalog = catR.payload;
      this.library = libR.payload;
      this.curriculum = curR.payload;
      this.overlay = ovlR.payload;
      this.remoteState = deepClone(stateR.data || emptyLearnerState());
      this.remoteStateSha = stateR.sha;

      // Apply any unsaved local sandbox drafts on top of remote state
      this.state = deepClone(this.remoteState);
      this._applyLocalDraftOverlay();
      this.rebuildIndexes();
      this.emit("loaded");
      return {
        cachedSlices: [catR, libR, curR, ovlR].filter((r) => r.fromCache).length,
        fetchedSlices: [catR, libR, curR, ovlR].filter((r) => !r.fromCache).length,
      };
    }

    async getExplanation(slug) {
      if (this.explanationsMap && typeof this.explanationsMap[slug] === "string") {
        return this.explanationsMap[slug];
      }
      if (!this.explanationsLoading) {
        this.explanationsLoading = this.fetchRawJson("core/wiki_explanations.json", this.sandboxBranch)
          .then((d) => {
            this.explanationsMap = (d && d.entries) || {};
            return this.explanationsMap;
          })
          .catch(() => {
            this.explanationsMap = {};
            return this.explanationsMap;
          });
      }
      const map = await this.explanationsLoading;
      return map[slug] || null;
    }

    async loadTermArchive() {
      if (this.termArchive) return this.termArchive;
      const path = this.manifest?.mutable?.term_archive?.path || "core/studio/term_queue_archive.json";
      this.termArchive = await this.fetchRawJson(path, this.sandboxBranch);
      return this.termArchive;
    }

    // ---------- Relational Index Builder ----------
    rebuildIndexes() {
      const idx = this._emptyIndexes();
      if (!this.catalog || !this.library || !this.curriculum || !this.overlay) {
        this.idx = idx;
        return;
      }

      const pushMap = (map, key, val) => {
        if (!key) return;
        let arr = map.get(key);
        if (!arr) {
          arr = [];
          map.set(key, arr);
        }
        arr.push(val);
      };

      for (const e of this.catalog.entries || []) {
        idx.entryBySlug.set(e.slug, e);
      }
      for (const [oldSlug, targetSlug] of Object.entries(this.catalog.slug_redirects || {})) {
        idx.redirectBySlug.set(oldSlug, targetSlug);
      }

      for (const w of this.library.works || []) {
        idx.worksById.set(w.id, w);
        idx.libraryItemById.set(w.id, { kind: "work", item: w });
        if (w.author_slug) pushMap(idx.worksByAuthor, w.author_slug, w);
        for (const s of w.concept_slugs || []) pushMap(idx.worksByConcept, s, w);
      }

      for (const r of this.library.readings || []) {
        idx.readingsById.set(r.id, r);
        idx.libraryItemById.set(r.id, { kind: "reading", item: r });
        for (const s of r.concept_slugs || []) pushMap(idx.readingsByConcept, s, r);
        for (const tid of r.tension_ids || []) pushMap(idx.readingsByTension, tid, r);
      }

      for (const t of this.overlay.tensions || []) {
        idx.tensionsById.set(t.id, t);
        for (const s of t.concept_slugs || []) pushMap(idx.tensionsBySlug, s, t);
      }

      for (const a of this.overlay.audits || []) {
        idx.auditsById.set(a.id, a);
        for (const s of a.all_slugs || []) pushMap(idx.auditsBySlug, s, a);
      }

      for (const d of this.curriculum.domains || []) idx.domainsById.set(d.id, d);
      for (const u of this.curriculum.units || []) idx.unitsById.set(u.id, u);
      for (const inq of this.curriculum.inquiries || []) {
        idx.inquiriesById.set(inq.id, inq);
        for (const cid of inq.collection_ids || []) pushMap(idx.inquiriesByCollection, cid, inq);
      }

      for (const c of this.curriculum.collections || []) {
        idx.collectionsById.set(c.id, c);
        for (const s of c.entries || []) pushMap(idx.collectionsBySlug, s, c);
      }

      this.idx = idx;
    }

    // ---------- Read Helpers ----------
    resolveSlug(slug) {
      if (!slug) return null;
      if (this.idx.entryBySlug.has(slug)) return slug;
      const target = this.idx.redirectBySlug.get(slug);
      return target && this.idx.entryBySlug.has(target) ? target : null;
    }

    getEntry(slug) {
      const r = this.resolveSlug(slug);
      return r ? this.idx.entryBySlug.get(r) : null;
    }

    getStance(slug) {
      const base = (this.overlay && this.overlay.stances && this.overlay.stances[slug]) || null;
      const rev = this.getReview(slug);
      const ov = rev && rev.stance_override ? rev.stance_override : {};
      const hasOverride = Object.keys(ov).length > 0;
      if (!base && !hasOverride) return null;
      return Object.assign(
        {
          position: "",
          knowledge: "",
          rigor: 0,
          confidence: "N/A",
          take: "",
          open_question: "",
          source: "",
          domain: "",
          tension_ids: [],
        },
        base || {},
        ov,
        { _has_override: hasOverride, _mapped: Boolean(base) }
      );
    }

    getReview(slug) {
      return (this.state.entries && this.state.entries[slug]) || {
        status: "unread",
        flags: { needs_review: false, debate_me: false, pinned: false },
        refs_checked: [],
        comments: [],
        stance_override: {},
        audit_actions: {},
        seen_rev: 1,
        time_spent_sec: 0,
        pending_sync: false,
        dirty_fields: [],
        updated_at: null,
      };
    }

    getCollectionDoneSet(collectionId) {
      const prog = this.state.collection_progress && this.state.collection_progress[collectionId];
      return new Set((prog && prog.done_entries) || []);
    }

    getLibraryProgress(itemId) {
      const rec = this.state.library_progress && this.state.library_progress[itemId];
      const meta = this.idx.libraryItemById.get(itemId);
      const defaultStatus = meta ? meta.item.default_status || "queued" : "queued";
      return {
        status: (rec && rec.status) || defaultStatus,
        default_status: defaultStatus,
        has_override: Boolean(rec && rec.status && rec.status !== defaultStatus),
        notes: (rec && rec.notes) || [],
        updated_at: (rec && rec.updated_at) || null,
      };
    }

    isInReadingQueue(slug) {
      return (this.state.reading_queue || []).some((x) => x.slug === slug);
    }

    getDirtyCount() {
      return this.dirtyKeys.size;
    }

    // ---------- Local Draft Overlay ----------
    _draftStorageKey() {
      return `${LS_V2_DRAFT}:${this.repo}:${this.sandboxBranch}`;
    }

    _persistLocalDraft() {
      try {
        if (this.dirtyKeys.size === 0) {
          localStorage.removeItem(this._draftStorageKey());
          return;
        }
        const payload = {
          saved_at: utcNowIso(),
          dirty_keys: Array.from(this.dirtyKeys),
          entries: {},
          collection_progress: {},
          library_progress: {},
          reading_queue: this.dirtyKeys.has("reading_queue") ? this.state.reading_queue : null,
        };
        for (const k of this.dirtyKeys) {
          if (k.startsWith("entry:")) {
            const slug = k.slice(6);
            payload.entries[slug] = this.state.entries[slug];
          } else if (k.startsWith("col:")) {
            const cid = k.slice(4);
            payload.collection_progress[cid] = this.state.collection_progress[cid];
          } else if (k.startsWith("lib:")) {
            const lid = k.slice(4);
            payload.library_progress[lid] = this.state.library_progress[lid];
          }
        }
        localStorage.setItem(this._draftStorageKey(), JSON.stringify(payload));
      } catch {}
    }

    _applyLocalDraftOverlay() {
      this.dirtyKeys.clear();
      try {
        const raw = localStorage.getItem(this._draftStorageKey());
        if (!raw) return;
        const d = JSON.parse(raw);
        if (!d || !Array.isArray(d.dirty_keys)) return;
        for (const [slug, val] of Object.entries(d.entries || {})) {
          this.state.entries[slug] = val;
        }
        for (const [cid, val] of Object.entries(d.collection_progress || {})) {
          this.state.collection_progress[cid] = val;
        }
        for (const [lid, val] of Object.entries(d.library_progress || {})) {
          this.state.library_progress[lid] = val;
        }
        if (Array.isArray(d.reading_queue)) {
          this.state.reading_queue = d.reading_queue;
        }
        for (const k of d.dirty_keys) this.dirtyKeys.add(k);
      } catch {}
    }

    discardLocalDrafts() {
      this.dirtyKeys.clear();
      try {
        localStorage.removeItem(this._draftStorageKey());
      } catch {}
      this.state = deepClone(this.remoteState);
      this.emit("change");
    }

    // ---------- Mutations (Staged to Sandbox Save) ----------
    _ensureEntryRecord(slug) {
      if (!this.state.entries[slug]) {
        const entry = this.getEntry(slug);
        this.state.entries[slug] = {
          status: "unread",
          flags: { needs_review: false, debate_me: false, pinned: false },
          refs_checked: [],
          comments: [],
          stance_override: {},
          audit_actions: {},
          seen_rev: entry ? entry.substantive_rev || 1 : 1,
          time_spent_sec: 0,
          pending_sync: false,
          dirty_fields: [],
          updated_at: utcNowIso(),
        };
      }
      return this.state.entries[slug];
    }

    updateEntryReview(slug, mutatorFn) {
      const rec = this._ensureEntryRecord(slug);
      mutatorFn(rec);
      rec.updated_at = utcNowIso();
      this.state.updated_at = rec.updated_at;
      this.dirtyKeys.add(`entry:${slug}`);
      this._persistLocalDraft();
      this.emit("change");
    }

    toggleCollectionDone(collectionId, slug) {
      if (!this.state.collection_progress[collectionId]) {
        this.state.collection_progress[collectionId] = {
          done_entries: [],
          updated_at: utcNowIso(),
        };
      }
      const rec = this.state.collection_progress[collectionId];
      const set = new Set(rec.done_entries || []);
      if (set.has(slug)) set.delete(slug);
      else set.add(slug);
      rec.done_entries = Array.from(set);
      rec.updated_at = utcNowIso();
      this.state.updated_at = rec.updated_at;
      this.dirtyKeys.add(`col:${collectionId}`);
      this._persistLocalDraft();
      this.emit("change");
      return set.has(slug);
    }

    updateLibraryProgress(itemId, { status, addNote, deleteNoteId }) {
      if (!this.state.library_progress[itemId]) {
        const cur = this.getLibraryProgress(itemId);
        this.state.library_progress[itemId] = {
          status: cur.status,
          notes: [],
          updated_at: utcNowIso(),
        };
      }
      const rec = this.state.library_progress[itemId];
      if (typeof status === "string") rec.status = status;
      if (typeof addNote === "string" && addNote.trim()) {
        rec.notes = rec.notes || [];
        rec.notes.push({
          id: `ln_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          text: addNote.trim(),
          created_at: utcNowIso(),
        });
      }
      if (deleteNoteId) {
        rec.notes = (rec.notes || []).filter((n) => n.id !== deleteNoteId);
      }
      rec.updated_at = utcNowIso();
      this.state.updated_at = rec.updated_at;
      this.dirtyKeys.add(`lib:${itemId}`);
      this._persistLocalDraft();
      this.emit("change");
    }

    toggleReadingQueue(slug, fromSlug = null) {
      const list = this.state.reading_queue || [];
      const existsIdx = list.findIndex((x) => x.slug === slug);
      let added = false;
      if (existsIdx >= 0) {
        list.splice(existsIdx, 1);
      } else {
        list.push({ slug, from_slug: fromSlug || null, added_at: utcNowIso() });
        added = true;
      }
      this.state.reading_queue = list;
      this.state.updated_at = utcNowIso();
      this.dirtyKeys.add("reading_queue");
      this._persistLocalDraft();
      this.emit("change");
      return added;
    }

    // ---------- Single Atomic Sandbox Save to GitHub ----------
    async saveToSandbox() {
      if (this.mode !== "github") {
        throw new Error("Connect to GitHub in Setup to save sandbox changes (local mode is read-only).");
      }
      if (this.dirtyKeys.size === 0) return { saved: false, message: "No unsaved changes." };

      const targetPath = this.manifest?.mutable?.learner_state?.path || "core/studio/learner_state.json";
      const latest = await this.fetchJsonWithSha(targetPath, this.sandboxBranch);
      const merged = deepClone(latest.data || emptyLearnerState());

      // Per-record timestamp merge for dirty keys only
      for (const k of this.dirtyKeys) {
        if (k.startsWith("entry:")) {
          const slug = k.slice(6);
          merged.entries[slug] = deepClone(this.state.entries[slug]);
        } else if (k.startsWith("col:")) {
          const cid = k.slice(4);
          merged.collection_progress[cid] = deepClone(this.state.collection_progress[cid]);
        } else if (k.startsWith("lib:")) {
          const lid = k.slice(4);
          merged.library_progress[lid] = deepClone(this.state.library_progress[lid]);
        } else if (k === "reading_queue") {
          merged.reading_queue = deepClone(this.state.reading_queue);
        }
      }
      merged.sandbox = true;
      merged.updated_at = utcNowIso();

      const body = {
        message: `Sandbox save (${this.dirtyKeys.size} update${this.dirtyKeys.size === 1 ? "" : "s"}) [skip ci]`,
        content: b64EncodeUtf8(JSON.stringify(merged, null, 2) + "\n"),
        branch: this.sandboxBranch,
      };
      if (latest.sha) body.sha = latest.sha;

      const res = await this.ghFetch(`/contents/${targetPath}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const respJson = await res.json();
      const count = this.dirtyKeys.size;

      this.remoteState = deepClone(merged);
      this.remoteStateSha = respJson?.content?.sha || null;
      this.state = deepClone(merged);
      this.dirtyKeys.clear();
      this._persistLocalDraft();
      this.emit("saved");
      return { saved: true, count, sha: this.remoteStateSha };
    }

    ghBlobUrl(relPath, ref = "main") {
      return `https://github.com/${this.repo}/blob/${ref}/${relPath}`;
    }
  }

  window.StudioV2Data = {
    APP_VERSION,
    DEFAULT_REPO,
    DEFAULT_SANDBOX_BRANCH,
    StudioStore,
  };
})();
