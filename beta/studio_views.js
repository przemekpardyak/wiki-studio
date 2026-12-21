/* Wiki Studio v2 Beta — Clean Modular Views & App Controller */
(() => {
  "use strict";

  const { StudioStore, APP_VERSION } = window.StudioV2Data;

  const REVIEW_STATUSES = [
    { id: "unread", label: "Unread", mark: "" },
    { id: "skimmed", label: "Skimmed", mark: "·" },
    { id: "read", label: "Read", mark: "·" },
    { id: "understood", label: "Understood", mark: "✓" },
    { id: "deeply-reviewed", label: "Deeply Reviewed", mark: "✓✓" },
    { id: "deferred", label: "Deferred", mark: "⏸" },
  ];

  const LIB_STATUSES = ["queued", "in-progress", "read", "completed", "skipped"];
  const POSITIONS = ["", "endorse", "lean-for", "nuanced", "questioning", "suspended", "lean-against", "reject", "context-only"];
  const KNOWLEDGES = ["", "unfamiliar", "gap", "cursory", "solid", "deep"];
  const CONFIDENCES = ["N/A", "Low", "Med", "High"];

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function statusBadgeClass(status) {
    const s = String(status || "").toLowerCase();
    if (["deeply-reviewed", "understood", "completed", "resolved", "closed", "read"].includes(s)) return "badge-green";
    if (["in-progress", "in_progress", "under-inquiry", "skimmed"].includes(s)) return "badge-teal";
    if (["open", "deferred", "paused", "queued"].includes(s)) return "badge-amber";
    if (["skipped", "rejected"].includes(s)) return "badge-red";
    return "";
  }

  function reviewTick(status) {
    if (status === "deeply-reviewed") return " ✓✓";
    if (status === "understood") return " ✓";
    if (status === "read" || status === "skimmed") return " ·";
    return "";
  }

  function formatDurationSec(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    return h > 0 ? `${h}h ${String(m % 60).padStart(2, "0")}m` : `${m}m`;
  }

  function renderBasicEmph(escapedStr) {
    return escapedStr
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function renderInlineMd(md, store) {
    if (!md) return "";
    // Protect links first before escaping HTML
    const tokens = [];
    let working = String(md).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => {
      const idx = tokens.length;
      tokens.push({ label, href });
      return `@@LINK_${idx}@@`;
    });
    working = renderBasicEmph(esc(working));
    working = working.replace(/@@LINK_(\d+)@@/g, (_m, iStr) => {
      const { label, href } = tokens[Number(iStr)];
      const renderedLabel = renderBasicEmph(esc(label));
      const hashIdx = href.indexOf("#");
      if (hashIdx >= 0 && !href.startsWith("http")) {
        const rawSlug = href.slice(hashIdx + 1);
        const target = store.resolveSlug(rawSlug);
        if (target) {
          const rev = store.getReview(target);
          const reviewed = rev.status && rev.status !== "unread";
          const tick = reviewTick(rev.status);
          return `<a href="#catalog/${esc(target)}" class="wiki-int-link${reviewed ? " reviewed" : ""}" data-nav-slug="${esc(target)}">${renderedLabel}${esc(tick)}</a>`;
        }
      }
      if (href.startsWith("http://") || href.startsWith("https://")) {
        return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${renderedLabel} ↗</a>`;
      }
      return renderedLabel;
    });
    return working;
  }

  function renderProseParagraphs(md, store) {
    if (!md) return "";
    return String(md)
      .split(/\n{2,}/)
      .map((p) => `<p>${renderInlineMd(p.trim(), store).replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  // ---------- App Controller ----------
  class StudioV2App {
    constructor() {
      this.store = new StudioStore();
      this.ui = {
        tab: "overview", // overview | catalog | curriculum | library | coherence | queues
        // Catalog filters
        selectedSlug: null,
        catSearch: "",
        catType: "all",
        catBranch: "all",
        catIncludeThinkersInBranch: true,
        catSubbranch: "all",
        catEra: "all",
        catReview: "all",
        catStance: "all",
        catCollection: "",
        catSort: "title",
        catShowAll: false,
        expOpenSlug: null,
        expHtmlCache: new Map(),
        // Curriculum sub-tab
        curSubtab: "collections", // collections | domains | inquiries
        inqStatusFilter: "all",
        // Library filters
        libKind: "all", // all | work | reading
        libTier: "all",
        libStatus: "all",
        libBranch: "all",
        libSearch: "",
        libNoteOpenId: null,
        // Coherence sub-tab
        cohSubtab: "tensions", // tensions | audits
        cohStatus: "all",
        cohSearch: "",
        // Queues
        showTermArchive: false,
      };
      this._toastTimer = null;
    }

    init() {
      this.store.loadConfig();
      this.applyTheme(this.store.getTheme(), false);
      this.bindGlobalEvents();
      this.store.subscribe((ev) => {
        this.updateTopbar();
        if (ev === "loaded" || ev === "change" || ev === "saved") {
          this.render();
        }
      });
      this.bootLoad();
    }

    applyTheme(theme, persist = true) {
      const next = persist ? this.store.setTheme(theme) : theme;
      document.documentElement.setAttribute("data-theme", next);
      const lightBtn = document.getElementById("themeLightBtn");
      const darkBtn = document.getElementById("themeDarkBtn");
      if (lightBtn) {
        lightBtn.classList.toggle("active", next === "light");
        lightBtn.setAttribute("aria-pressed", String(next === "light"));
      }
      if (darkBtn) {
        darkBtn.classList.toggle("active", next === "dark");
        darkBtn.setAttribute("aria-pressed", String(next === "dark"));
      }
    }

    toast(msg, ms = 3200) {
      const el = document.getElementById("toast");
      if (!el) return;
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.remove("show"), ms);
    }

    async bootLoad() {
      const mainEl = document.getElementById("appMain");
      mainEl.innerHTML = `<div class="card"><p class="muted">Loading Studio v2 normalized slices from sandbox…</p></div>`;
      try {
        if (this.store.token && this.store.repo) {
          const info = await this.store.loadFromGithub();
          this.toast(`Loaded v2 Sandbox (${info.fetchedSlices} fetched, ${info.cachedSlices} cached)`);
        } else {
          await this.store.loadFromLocalHttp();
          this.toast("Loaded local v2 snapshot (read-only local mode)");
        }
      } catch (err) {
        // Fallback to local HTTP if GitHub fails without token
        if (!this.store.token) {
          try {
            await this.store.loadFromLocalHttp();
            return;
          } catch {}
        }
        mainEl.innerHTML = `
          <div class="card" style="max-width:620px;margin:28px auto;">
            <h2>Connect to GitHub Sandbox</h2>
            <p class="muted">Could not load <code>core/studio/manifest.json</code> from branch <code>${esc(this.store.sandboxBranch)}</code> (${esc(err.message)}).</p>
            <p class="muted">Click <strong>⚙ Setup</strong> to verify your GitHub repo, fine-grained PAT (shared automatically with Stable), and sandbox branch.</p>
            <button class="btn-primary" id="bootOpenSetupBtn">⚙ Open Setup</button>
          </div>
        `;
        const b = document.getElementById("bootOpenSetupBtn");
        if (b) b.onclick = () => this.openSetup();
      }
    }

    // ---------- Navigation Helpers ----------
    goTab(tab, opts = {}) {
      this.ui.tab = tab;
      if (opts.slug) {
        const resolved = this.store.resolveSlug(opts.slug) || opts.slug;
        this.ui.selectedSlug = resolved;
        this.ui.expOpenSlug = null;
      }
      if (typeof opts.collection === "string") {
        this.ui.catCollection = opts.collection;
        if (opts.collection) {
          const col = this.store.idx.collectionsById.get(opts.collection);
          if (col && col.entries.length && !opts.slug) {
            this.ui.selectedSlug = col.entries[0];
          }
        }
      }
      if (opts.libSearch !== undefined) this.ui.libSearch = opts.libSearch;
      if (opts.libKind !== undefined) this.ui.libKind = opts.libKind;
      if (opts.cohSubtab) this.ui.cohSubtab = opts.cohSubtab;
      if (opts.curSubtab) this.ui.curSubtab = opts.curSubtab;
      if (opts.catType) this.ui.catType = opts.catType;
      this.updateTopbar();
      this.render();
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    // ---------- Topbar & Modals ----------
    updateTopbar() {
      document.querySelectorAll(".nav-tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === this.ui.tab);
      });
      const dirty = this.store.getDirtyCount();
      const saveBtn = document.getElementById("saveSandboxBtn");
      if (saveBtn) {
        saveBtn.disabled = dirty === 0 || this.store.mode !== "github";
        saveBtn.textContent = dirty > 0 ? `Save Sandbox (${dirty})` : "Save Sandbox";
        saveBtn.className = dirty > 0 ? "btn-amber" : "btn-primary";
      }
      const strip = document.getElementById("sandboxStripText");
      if (strip && this.store.manifest) {
        const snap = this.store.manifest.snapshot_source || {};
        strip.innerHTML = `<strong>SANDBOX SNAPSHOT</strong> · Reading/writing disposable branch <code>${esc(this.store.sandboxBranch)}</code> (from <code>main@${esc(snap.commit_sha || "?")}</code>) · Stable (<code>/</code>) &amp; <code>main</code> are 100% untouched`;
      }
      // Update nav counts
      const setCnt = (id, val) => {
        const el = document.getElementById(id);
        if (el && val !== undefined) el.textContent = String(val);
      };
      if (this.store.catalog) setCnt("cntCatalog", this.store.catalog.stats.total_entries);
      if (this.store.curriculum) setCnt("cntCurriculum", this.store.curriculum.stats.collections_count);
      if (this.store.library) setCnt("cntLibrary", this.store.library.stats.total_items);
      if (this.store.overlay) {
        setCnt("cntCoherence", this.store.overlay.tensions.length + this.store.overlay.audits.length);
      }
      if (this.store.state) {
        setCnt("cntQueues", (this.store.state.reading_queue || []).length);
      }
    }

    openSetup() {
      document.getElementById("cfgRepo").value = this.store.repo;
      document.getElementById("cfgToken").value = this.store.token;
      document.getElementById("cfgBranch").value = this.store.sandboxBranch;
      this.applyTheme(this.store.getTheme(), false);
      document.getElementById("setupModal").classList.add("open");
    }

    closeSetup() {
      document.getElementById("setupModal").classList.remove("open");
    }

    bindGlobalEvents() {
      document.getElementById("brandBtn").onclick = () => this.goTab("overview");
      document.querySelectorAll(".nav-tab").forEach((btn) => {
        btn.onclick = () => this.goTab(btn.dataset.tab);
      });
      document.getElementById("setupBtn").onclick = () => this.openSetup();
      document.getElementById("closeSetupBtn").onclick = () => this.closeSetup();
      document.getElementById("setupModal").onclick = (ev) => {
        if (ev.target.id === "setupModal") this.closeSetup();
      };
      document.getElementById("themeLightBtn").onclick = () => this.applyTheme("light", true);
      document.getElementById("themeDarkBtn").onclick = () => this.applyTheme("dark", true);

      document.getElementById("connectSaveBtn").onclick = async () => {
        this.store.saveConfig(
          document.getElementById("cfgRepo").value,
          document.getElementById("cfgToken").value,
          document.getElementById("cfgBranch").value
        );
        this.closeSetup();
        await this.bootLoad();
      };

      document.getElementById("clearTokenBtn").onclick = () => {
        this.store.clearToken();
        document.getElementById("cfgToken").value = "";
        this.toast("Token removed from browser storage.");
      };

      document.getElementById("reloadSnapshotBtn").onclick = async () => {
        this.closeSetup();
        await this.bootLoad();
      };

      document.getElementById("discardDraftsBtn").onclick = () => {
        this.store.discardLocalDrafts();
        this.closeSetup();
        this.toast("Discarded unsaved local sandbox drafts.");
      };

      document.getElementById("exportStateBtn").onclick = () => {
        const blob = new Blob([JSON.stringify(this.store.state, null, 2) + "\n"], {
          type: "application/json",
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "learner_state.v2.sandbox.json";
        a.click();
        URL.revokeObjectURL(a.href);
      };

      document.getElementById("saveSandboxBtn").onclick = async () => {
        const btn = document.getElementById("saveSandboxBtn");
        btn.disabled = true;
        btn.textContent = "Saving…";
        try {
          const res = await this.store.saveToSandbox();
          this.toast(res.saved ? `Saved ${res.count} change(s) to sandbox branch.` : res.message);
        } catch (err) {
          this.toast(`Save failed: ${err.message}`, 5000);
          this.updateTopbar();
        }
      };

      // Global delegated click navigation for internal cross-links
      document.getElementById("appMain").addEventListener("click", (ev) => {
        const navSlugEl = ev.target.closest("[data-nav-slug]");
        if (navSlugEl) {
          ev.preventDefault();
          this.goTab("catalog", { slug: navSlugEl.dataset.navSlug });
          return;
        }
        const navColEl = ev.target.closest("[data-nav-collection]");
        if (navColEl) {
          ev.preventDefault();
          this.goTab("catalog", { collection: navColEl.dataset.navCollection });
          return;
        }
        const navLibEl = ev.target.closest("[data-nav-lib-search]");
        if (navLibEl) {
          ev.preventDefault();
          this.goTab("library", { libSearch: navLibEl.dataset.navLibSearch, libKind: navLibEl.dataset.navLibKind || "all" });
          return;
        }
        const navTenEl = ev.target.closest("[data-nav-tension]");
        if (navTenEl) {
          ev.preventDefault();
          this.ui.cohSubtab = "tensions";
          this.ui.cohSearch = navTenEl.dataset.navTension;
          this.goTab("coherence");
          return;
        }
        const navAudEl = ev.target.closest("[data-nav-audit]");
        if (navAudEl) {
          ev.preventDefault();
          this.ui.cohSubtab = "audits";
          this.ui.cohSearch = navAudEl.dataset.navAudit;
          this.goTab("coherence");
          return;
        }
      });

      // Keyboard shortcuts
      window.addEventListener("keydown", (ev) => {
        if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "s") {
          ev.preventDefault();
          const btn = document.getElementById("saveSandboxBtn");
          if (btn && !btn.disabled) btn.click();
        } else if (ev.key === "Escape") {
          this.closeSetup();
        }
      });
    }

    // ---------- Main Render Dispatcher ----------
    render() {
      if (!this.store.catalog) return;
      const mainEl = document.getElementById("appMain");
      switch (this.ui.tab) {
        case "overview":
          this.renderOverview(mainEl);
          break;
        case "catalog":
          this.renderCatalog(mainEl);
          break;
        case "curriculum":
          this.renderCurriculum(mainEl);
          break;
        case "library":
          this.renderLibrary(mainEl);
          break;
        case "coherence":
          this.renderCoherence(mainEl);
          break;
        case "queues":
          this.renderQueues(mainEl);
          break;
      }
    }

    // ---------- 1. OVERVIEW ----------
    renderOverview(container) {
      const m = this.store.overlay.mastery;
      const o = m.overall;
      const catStats = this.store.catalog.stats;
      const libStats = this.store.library.stats;
      const curStats = this.store.curriculum.stats;
      const revEntries = Object.values(this.store.state.entries || {});
      const reviewedCount = revEntries.filter((r) => r.status && r.status !== "unread").length;
      const libTrackedCount = Object.keys(this.store.state.library_progress || {}).length;
      const slices = this.store.manifest?.slices || {};

      container.innerHTML = `
        <div class="section-head">
          <div>
            <h1>Studio v2 — Unified Knowledge &amp; Learning Model</h1>
            <div class="muted">Clean normalized graph over all GitHub registries · <code>schema_version: 2</code> · Zero impact on Stable</div>
          </div>
        </div>

        <div class="grid-4" style="margin-bottom:16px;">
          <div class="metric-card">
            <div class="metric-label">1. Unit Scope</div>
            <div class="metric-value">${o.unit_scope}<span class="subtle"> / 100</span></div>
            <div class="metric-sub">${o.units_done} done · ${o.units_in_progress} active / ${o.units_total} spine units</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">2. Concept Scope</div>
            <div class="metric-value">${o.concept_scope}<span class="subtle"> / 100</span></div>
            <div class="metric-sub">${o.mapped_entries} mapped / ${o.total_entries} wiki entries (${o.weighted_knowledge} weighted)</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">3. Rigor Depth</div>
            <div class="metric-value">${o.rigor_depth}<span class="subtle"> / 100</span></div>
            <div class="metric-sub">Mean ${o.mean_rigor.toFixed(2)} / 5.00 across mapped concepts</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">Logged Effort &amp; Reviews</div>
            <div class="metric-value">${(o.chat_hours + o.offline_hours).toFixed(1)}h</div>
            <div class="metric-sub">${o.chat_hours}h chat + ${o.offline_hours}h offline · ${reviewedCount} reviewed</div>
          </div>
        </div>

        <div class="grid-3" style="margin-bottom:18px;">
          <button type="button" class="entity-tile" id="tileCatalog">
            <div class="entity-tile-num">${catStats.total_entries}</div>
            <div class="entity-tile-name">Knowledge Catalog (Entries &amp; Thinkers)</div>
            <div class="entity-tile-desc">${catStats.concepts_count} concepts/arguments/science across 10 branches &amp; ${this.store.catalog.taxonomy.subbranches.length} subbranches · ${catStats.total_graph_edges} graph edges · ${catStats.explanations_count} explanations.</div>
          </button>
          <button type="button" class="entity-tile" id="tileThinkers">
            <div class="entity-tile-num">${catStats.thinkers_count}</div>
            <div class="entity-tile-name">Enriched Thinker Profiles</div>
            <div class="entity-tile-desc">Separated from discipline branches with structured lifespan, historical era, inferred philosophical branches, and linked Landmark Works.</div>
          </button>
          <button type="button" class="entity-tile" id="tileLibrary">
            <div class="entity-tile-num">${libStats.total_items}</div>
            <div class="entity-tile-name">Library (Works &amp; Curated Readings)</div>
            <div class="entity-tile-desc">${libStats.works_count} primary Landmark Works + ${libStats.readings_count} multi-tier Readings · Interactive sandbox status &amp; notes (${libTrackedCount} updated in sandbox).</div>
          </button>
          <button type="button" class="entity-tile" id="tileCurriculum">
            <div class="entity-tile-num">${curStats.collections_count} <span class="subtle">/ ${curStats.inquiries_count} inq</span></div>
            <div class="entity-tile-name">Collections, Domains &amp; Inquiries</div>
            <div class="entity-tile-desc">${curStats.domains_count} Domains, ${curStats.units_count} Units, ${curStats.inquiries_count} Inquiries, ${curStats.collections_count} Collections (with ${curStats.curated_maps_count} curated maps &amp; decoupled progress).</div>
          </button>
          <button type="button" class="entity-tile" id="tileTensions">
            <div class="entity-tile-num">${m.tension_counts.total} <span class="subtle">TEN</span> · ${m.audit_counts.total} <span class="subtle">AUD</span></div>
            <div class="entity-tile-name">Tensions &amp; Mentor Audits</div>
            <div class="entity-tile-desc">${m.tension_counts.open} open &amp; ${m.tension_counts.under_inquiry} under-inquiry tensions · ${m.audit_counts.open} open &amp; ${m.audit_counts.deferred} deferred audits indexed across primary + related concepts.</div>
          </button>
          <button type="button" class="entity-tile" id="tileQueues">
            <div class="entity-tile-num">${(this.store.state.reading_queue || []).length} <span class="subtle">queued</span></div>
            <div class="entity-tile-name">Normalized Queues</div>
            <div class="entity-tile-desc">Snake-case UTC Reading Queue (${(this.store.state.reading_queue || []).length} items) + active Term Queue (${(this.store.state.term_queue?.pending || []).length} pending, ${this.store.state.term_queue?.resolved_archive_count || 0} archived).</div>
          </button>
        </div>

        <div class="grid-2">
          <div class="card">
            <h3>Per-Domain Scope &amp; Depth Matrix</h3>
            <div style="overflow-x:auto;">
              <table class="data-table">
                <thead>
                  <tr><th>Domain</th><th>Units</th><th>Concept Scope</th><th>Mapped / Wiki</th><th>Rigor</th></tr>
                </thead>
                <tbody>
                  ${m.domains
                    .map(
                      (d) => `
                    <tr>
                      <td><strong>${esc(d.id)}</strong> <span class="muted">${esc(d.name.replace(/^Domain \d+:\s*/, ""))}</span></td>
                      <td>${d.units_total ? `${d.units_done}/${d.units_total}` : "—"}</td>
                      <td>${d.concept_scope !== null ? `${d.concept_scope}/100` : "—"}</td>
                      <td>${d.mapped_count}/${d.wiki_count}</td>
                      <td>${d.mean_rigor !== null ? `${d.mean_rigor.toFixed(2)}/5` : "—"}</td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <h3>Data Model v2 Slices &amp; Snapshot Manifest</h3>
            <p class="muted" style="margin-top:0;">Compiled cleanly from canonical Markdown/YAML sources with hash-based IndexedDB caching.</p>
            <table class="data-table">
              <thead><tr><th>Slice</th><th>Records</th><th>Size</th><th>SHA-256</th></tr></thead>
              <tbody>
                ${Object.entries(slices)
                  .map(
                    ([k, s]) => `
                  <tr>
                    <td><code>${esc(k)}</code></td>
                    <td>${s.count}</td>
                    <td>${(s.bytes / 1024).toFixed(1)} KB</td>
                    <td><code>${esc((s.sha256 || "").slice(0, 10))}</code></td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
            <p class="subtle" style="margin-top:10px;">
              Mutable target: <code>${esc(this.store.sandboxBranch)}:core/studio/learner_state.json</code> ·
              Snapshot captured from <code>main@${esc(this.store.manifest?.snapshot_source?.commit_sha || "?")}</code>
            </p>
          </div>
        </div>
      `;

      document.getElementById("tileCatalog").onclick = () => this.goTab("catalog", { catType: "all", collection: "" });
      document.getElementById("tileThinkers").onclick = () => this.goTab("catalog", { catType: "Thinker", collection: "" });
      document.getElementById("tileLibrary").onclick = () => this.goTab("library");
      document.getElementById("tileCurriculum").onclick = () => this.goTab("curriculum");
      document.getElementById("tileTensions").onclick = () => this.goTab("coherence");
      document.getElementById("tileQueues").onclick = () => this.goTab("queues");
    }

    // ---------- 2. KNOWLEDGE CATALOG ----------
    _getFilteredEntries() {
      const u = this.ui;
      let list = this.store.catalog.entries || [];
      let colSet = null;
      let colOrder = null;
      if (u.catCollection) {
        const col = this.store.idx.collectionsById.get(u.catCollection);
        if (col) {
          colSet = new Set(col.entries);
          colOrder = new Map(col.entries.map((s, i) => [s, i]));
          list = list.filter((e) => colSet.has(e.slug));
        }
      }
      if (u.catType !== "all") list = list.filter((e) => e.entry_type === u.catType);
      if (u.catBranch !== "all") {
        list = list.filter((e) => {
          if (e.entry_type === "Thinker") {
            return u.catIncludeThinkersInBranch && (e.branches || []).includes(u.catBranch);
          }
          return e.branch === u.catBranch;
        });
      }
      if (u.catSubbranch !== "all") {
        list = list.filter((e) => e.subbranch === u.catSubbranch);
      }
      if (u.catEra !== "all") {
        list = list.filter((e) => e.thinker && e.thinker.era === u.catEra);
      }
      if (u.catReview !== "all") {
        list = list.filter((e) => this.store.getReview(e.slug).status === u.catReview);
      }
      if (u.catStance !== "all") {
        list = list.filter((e) => {
          const st = this.store.getStance(e.slug);
          if (u.catStance === "mapped") return Boolean(st && st._mapped);
          if (u.catStance === "unmapped") return !st || !st._mapped;
          return st && st.position === u.catStance;
        });
      }
      const q = u.catSearch.trim().toLowerCase();
      if (q) {
        // Also resolve exact redirect titles
        const redirTargets = new Set();
        for (const r of this.store.catalog.redirects || []) {
          if (r.title.toLowerCase().includes(q)) redirTargets.add(r.target_slug);
        }
        list = list.filter(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            e.slug.includes(q) ||
            (e.also_known_as || []).some((a) => a.toLowerCase().includes(q)) ||
            (e.thinker && e.thinker.display_name.toLowerCase().includes(q)) ||
            redirTargets.has(e.slug)
        );
      }

      const sorted = list.slice();
      if (colOrder && u.catSort === "title") {
        sorted.sort((a, b) => (colOrder.get(a.slug) ?? 9999) - (colOrder.get(b.slug) ?? 9999));
      } else if (u.catSort === "links") {
        sorted.sort(
          (a, b) =>
            b.outgoing_links.length + b.backlinks.length - (a.outgoing_links.length + a.backlinks.length)
        );
      } else if (u.catSort === "rigor") {
        sorted.sort((a, b) => (this.store.getStance(b.slug)?.rigor || 0) - (this.store.getStance(a.slug)?.rigor || 0));
      } else {
        sorted.sort((a, b) => a.title.localeCompare(b.title));
      }
      return sorted;
    }

    renderCatalog(container) {
      const u = this.ui;
      const tax = this.store.catalog.taxonomy;
      const filtered = this._getFilteredEntries();
      if (!u.selectedSlug || !this.store.getEntry(u.selectedSlug)) {
        u.selectedSlug = filtered[0]?.slug || this.store.catalog.entries[0]?.slug || null;
      }
      const subOptions = tax.subbranches.filter((s) => u.catBranch === "all" || s.branch === u.catBranch);
      const activeCol = u.catCollection ? this.store.idx.collectionsById.get(u.catCollection) : null;
      const maxShown = u.catShowAll ? filtered.length : Math.min(filtered.length, 150);

      container.innerHTML = `
        <div class="catalog-layout">
          <aside class="catalog-sidebar">
            <div class="filter-box">
              ${
                activeCol
                  ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                      <span class="badge badge-accent">Collection: ${esc(activeCol.name)}</span>
                      <button type="button" class="btn-sm btn-ghost" id="clearColFilterBtn">✕ Clear</button>
                    </div>`
                  : ""
              }
              <input type="search" id="catSearchInput" placeholder="Search 799 entries, thinkers, aliases…" value="${esc(u.catSearch)}">
              <div class="filter-row">
                <select id="catTypeSel" aria-label="Entry Type">
                  <option value="all">All Types (${this.store.catalog.stats.total_entries})</option>
                  ${tax.entry_types.map((t) => `<option value="${esc(t.id)}"${u.catType === t.id ? " selected" : ""}>${esc(t.label)} (${t.count})</option>`).join("")}
                </select>
                <select id="catBranchSel" aria-label="Branch">
                  <option value="all">All 10 Branches</option>
                  ${tax.branches.map((b) => `<option value="${esc(b.id)}"${u.catBranch === b.id ? " selected" : ""}>${esc(b.label)} (${b.count})</option>`).join("")}
                </select>
              </div>
              <div class="filter-row">
                <select id="catSubbranchSel" aria-label="Subbranch">
                  <option value="all">All Subbranches (${subOptions.length})</option>
                  ${subOptions.map((s) => `<option value="${esc(s.label)}"${u.catSubbranch === s.label ? " selected" : ""}>${esc(s.label)} (${s.count})</option>`).join("")}
                </select>
                <select id="catEraSel" aria-label="Thinker Era">
                  <option value="all">All Thinker Eras</option>
                  ${tax.thinker_eras.map((er) => `<option value="${esc(er.id)}"${u.catEra === er.id ? " selected" : ""}>${esc(er.label)} (${er.count})</option>`).join("")}
                </select>
              </div>
              <div class="filter-row">
                <select id="catReviewSel" aria-label="Review Status">
                  <option value="all">All Review Statuses</option>
                  ${REVIEW_STATUSES.map((rs) => `<option value="${rs.id}"${u.catReview === rs.id ? " selected" : ""}>${rs.label}</option>`).join("")}
                </select>
                <select id="catStanceSel" aria-label="Stance">
                  <option value="all">All Stances</option>
                  <option value="mapped"${u.catStance === "mapped" ? " selected" : ""}>Mapped (461)</option>
                  <option value="unmapped"${u.catStance === "unmapped" ? " selected" : ""}>Unmapped (338)</option>
                  ${POSITIONS.filter(Boolean).map((p) => `<option value="${p}"${u.catStance === p ? " selected" : ""}>${p}</option>`).join("")}
                </select>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <label class="checkbox-inline" title="Include Thinkers whose inferred branches match the selected philosophical branch">
                  <input type="checkbox" id="catIncThinkersChk"${u.catIncludeThinkersInBranch ? " checked" : ""}>
                  Include Thinkers in Branch
                </label>
                <select id="catSortSel" style="width:auto;padding:3px 7px;font-size:12px;">
                  <option value="title"${u.catSort === "title" ? " selected" : ""}>Sort: ${activeCol ? "Collection Order" : "A–Z"}</option>
                  <option value="links"${u.catSort === "links" ? " selected" : ""}>Sort: Most Connected</option>
                  <option value="rigor"${u.catSort === "rigor" ? " selected" : ""}>Sort: Highest Rigor</option>
                </select>
              </div>
              <div class="subtle">${filtered.length} matching entries</div>
            </div>

            <div class="entry-list" id="catalogEntryList">
              ${
                filtered.length === 0
                  ? `<div style="padding:18px;" class="muted">No entries match current filters.</div>`
                  : filtered
                      .slice(0, maxShown)
                      .map((e) => {
                        const rev = this.store.getReview(e.slug);
                        const st = this.store.getStance(e.slug);
                        const active = e.slug === u.selectedSlug;
                        const colDone = activeCol && this.store.getCollectionDoneSet(activeCol.id).has(e.slug);
                        const subLabel = e.thinker
                          ? `${e.thinker.era}${e.branches.length ? ` · ${e.branches[0]}` : ""}`
                          : `${e.branch}${e.subbranch ? ` › ${e.subbranch}` : ""}`;
                        return `
                          <button type="button" class="entry-list-item${active ? " active" : ""}" data-select-slug="${esc(e.slug)}">
                            <div class="entry-list-title">${colDone ? "✓ " : ""}${esc(e.title)}${esc(reviewTick(rev.status))}</div>
                            <div class="entry-list-meta">
                              <span>${esc(e.entry_type)}</span>
                              <span>· ${esc(subLabel)}</span>
                              ${st && st.position ? `<span>· ${esc(st.position)}</span>` : ""}
                            </div>
                          </button>`;
                      })
                      .join("") +
                    (filtered.length > maxShown
                      ? `<button type="button" class="entry-list-item" id="showAllEntriesBtn" style="align-items:center;color:var(--accent);font-weight:600;">Show all ${filtered.length} entries…</button>`
                      : "")
              }
            </div>
          </aside>

          <section class="entry-detail" id="catalogDetailPane"></section>
        </div>
      `;

      // Bind sidebar filter controls
      const bindInput = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.onchange = fn;
      };
      const searchEl = document.getElementById("catSearchInput");
      searchEl.oninput = (ev) => {
        this.ui.catSearch = ev.target.value;
        this.ui.catShowAll = false;
        this.renderCatalog(container);
        const refocus = document.getElementById("catSearchInput");
        if (refocus) {
          refocus.focus();
          refocus.setSelectionRange(refocus.value.length, refocus.value.length);
        }
      };
      bindInput("catTypeSel", (ev) => { this.ui.catType = ev.target.value; this.ui.catShowAll = false; this.renderCatalog(container); });
      bindInput("catBranchSel", (ev) => { this.ui.catBranch = ev.target.value; this.ui.catSubbranch = "all"; this.ui.catShowAll = false; this.renderCatalog(container); });
      bindInput("catSubbranchSel", (ev) => { this.ui.catSubbranch = ev.target.value; this.ui.catShowAll = false; this.renderCatalog(container); });
      bindInput("catEraSel", (ev) => { this.ui.catEra = ev.target.value; this.ui.catShowAll = false; this.renderCatalog(container); });
      bindInput("catReviewSel", (ev) => { this.ui.catReview = ev.target.value; this.ui.catShowAll = false; this.renderCatalog(container); });
      bindInput("catStanceSel", (ev) => { this.ui.catStance = ev.target.value; this.ui.catShowAll = false; this.renderCatalog(container); });
      bindInput("catIncThinkersChk", (ev) => { this.ui.catIncludeThinkersInBranch = ev.target.checked; this.renderCatalog(container); });
      bindInput("catSortSel", (ev) => { this.ui.catSort = ev.target.value; this.renderCatalog(container); });
      const clrBtn = document.getElementById("clearColFilterBtn");
      if (clrBtn) clrBtn.onclick = () => { this.ui.catCollection = ""; this.renderCatalog(container); };
      const showAllBtn = document.getElementById("showAllEntriesBtn");
      if (showAllBtn) showAllBtn.onclick = () => { this.ui.catShowAll = true; this.renderCatalog(container); };

      document.getElementById("catalogEntryList").onclick = (ev) => {
        const item = ev.target.closest("[data-select-slug]");
        if (!item) return;
        this.ui.selectedSlug = item.dataset.selectSlug;
        this.ui.expOpenSlug = null;
        this.renderCatalog(container);
      };

      this.renderEntryDetail(document.getElementById("catalogDetailPane"), filtered);
    }

    renderEntryDetail(pane, filteredList) {
      const slug = this.ui.selectedSlug;
      const e = this.store.getEntry(slug);
      if (!e) {
        pane.innerHTML = `<div class="card"><p class="muted">Select an entry from the list to inspect its clean v2 record and relations.</p></div>`;
        return;
      }

      const rev = this.store.getReview(slug);
      const st = this.store.getStance(slug);
      const idx = this.store.idx;
      const authoredWorks = idx.worksByAuthor.get(slug) || [];
      const refWorks = idx.worksByConcept.get(slug) || [];
      const relReadings = idx.readingsByConcept.get(slug) || [];
      const relTensions = idx.tensionsBySlug.get(slug) || [];
      const relAudits = idx.auditsBySlug.get(slug) || [];
      const relCollections = idx.collectionsBySlug.get(slug) || [];
      const inQueue = this.store.isInReadingQueue(slug);
      const activeCol = this.ui.catCollection ? idx.collectionsById.get(this.ui.catCollection) : null;
      const colDone = activeCol ? this.store.getCollectionDoneSet(activeCol.id).has(slug) : false;
      const curPos = filteredList.findIndex((x) => x.slug === slug);

      pane.innerHTML = `
        ${
          activeCol
            ? `<div class="collection-bar">
                <div>
                  <strong>${esc(activeCol.name)}</strong>
                  <span class="muted"> · Item ${curPos + 1} of ${filteredList.length}</span>
                </div>
                <div style="display:flex;gap:6px;align-items:center;">
                  <button type="button" class="btn-sm" id="colPrevBtn"${curPos <= 0 ? " disabled" : ""}>← Prev</button>
                  <button type="button" class="btn-sm ${colDone ? "btn-primary" : ""}" id="colToggleDoneBtn">${colDone ? "✓ Done in Collection" : "○ Mark Done"}</button>
                  <button type="button" class="btn-sm" id="colNextBtn"${curPos < 0 || curPos >= filteredList.length - 1 ? " disabled" : ""}>Next →</button>
                </div>
              </div>`
            : ""
        }

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
            <div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
                <span class="badge badge-accent">${esc(e.entry_type)}</span>
                ${
                  e.thinker
                    ? `<span class="badge badge-violet">${esc(e.thinker.era)}</span>
                       ${e.thinker.lifespan_raw ? `<span class="badge">${esc(e.thinker.lifespan_raw)}</span>` : ""}
                       ${e.branches.map((b) => `<span class="badge badge-teal">${esc(b)}</span>`).join("")}`
                    : `<span class="badge badge-teal">${esc(e.branch)}${e.subbranch ? ` › ${esc(e.subbranch)}` : ""}</span>
                       ${e.domain_id ? `<span class="badge">${esc(e.domain_id)}</span>` : ""}`
                }
                ${rev.time_spent_sec ? `<span class="badge">⏱ ${formatDurationSec(rev.time_spent_sec)}</span>` : ""}
              </div>
              <h2 class="entry-title">${esc(e.thinker ? e.thinker.display_name : e.title)}</h2>
              ${e.also_known_as && e.also_known_as.length ? `<div class="subtle" style="margin-top:4px;">Also known as: ${esc(e.also_known_as.join(" · "))}</div>` : ""}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn-sm ${inQueue ? "btn-primary" : ""}" id="toggleQueueBtn">${inQueue ? "✓ In Reading Queue" : "+ Reading Queue"}</button>
              <a class="badge" href="${esc(this.store.ghBlobUrl(`wiki/${e.provenance.file}#${e.slug}`))}" target="_blank" rel="noopener noreferrer">GitHub Source ↗</a>
            </div>
          </div>

          <div class="prose-block" style="margin-top:12px;">
            <h4>Definition</h4>
            ${renderProseParagraphs(e.definition_md, this.store)}
          </div>

          ${
            e.has_explanation
              ? `<div style="margin-top:12px;">
                  <button type="button" class="btn-sm" id="toggleExpBtn">
                    ${this.ui.expOpenSlug === slug ? "▾ Hide" : "▸ Show"} Full Explanation (${e.explanation_words} words)
                  </button>
                  <div id="expBodyBox" style="margin-top:10px;${this.ui.expOpenSlug === slug ? "" : "display:none;"}"></div>
                </div>`
              : ""
          }

          ${
            e.context_md
              ? `<div class="prose-block" style="margin-top:14px;"><h4>Context</h4>${renderProseParagraphs(e.context_md, this.store)}</div>`
              : ""
          }

          ${
            e.contrast_md
              ? `<div class="prose-block" style="margin-top:14px;"><h4>Key Contrasts &amp; Significance</h4>${renderProseParagraphs(e.contrast_md, this.store)}</div>`
              : ""
          }

          <div style="margin-top:14px;">
            <h4 style="margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">External References (${e.references.length})</h4>
            <div style="display:flex;flex-direction:column;gap:5px;">
              ${e.references
                .map((r) => {
                  const checked = (rev.refs_checked || []).includes(r.url);
                  return `
                    <label class="checkbox-inline" style="color:var(--text);">
                      <input type="checkbox" data-ref-url="${esc(r.url)}"${checked ? " checked" : ""}>
                      <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)} ↗</a>
                      <span class="subtle">(${esc(r.host)})</span>
                    </label>`;
                })
                .join("")}
            </div>
          </div>
        </div>

        <!-- Unified Relational Panels -->
        ${
          authoredWorks.length || refWorks.length
            ? `<div class="relation-box">
                <h4>${authoredWorks.length ? `Authored Landmark Works (${authoredWorks.length})` : `Referenced Landmark Works (${refWorks.length})`}</h4>
                ${(authoredWorks.length ? authoredWorks : refWorks)
                  .map((w) => {
                    const lp = this.store.getLibraryProgress(w.id);
                    return `
                      <div class="inline-card">
                        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                          <strong>${esc(w.title)}</strong>
                          <div style="display:flex;gap:6px;align-items:center;">
                            <span class="badge ${statusBadgeClass(lp.status)}">${esc(lp.status)}</span>
                            <button type="button" class="btn-sm" data-nav-lib-search="${esc(w.short_title)}" data-nav-lib-kind="work">Open in Library →</button>
                          </div>
                        </div>
                        <div class="muted" style="font-size:12.5px;margin-top:4px;">${renderInlineMd(w.core_idea, this.store)}</div>
                      </div>`;
                  })
                  .join("")}
              </div>`
            : ""
        }

        ${
          relReadings.length
            ? `<div class="relation-box">
                <h4>Related Curated Readings (${relReadings.length})</h4>
                ${relReadings
                  .map((r) => {
                    const lp = this.store.getLibraryProgress(r.id);
                    return `
                      <div class="inline-card">
                        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                          <div>
                            <strong>${esc(r.title)}</strong>
                            <div class="subtle">${esc(r.tier.toUpperCase())} · ${esc(r.format)}${r.duration ? ` · ${esc(r.duration)}` : ""}</div>
                          </div>
                          <div style="display:flex;gap:6px;align-items:center;">
                            <span class="badge ${statusBadgeClass(lp.status)}">${esc(lp.status)}</span>
                            <button type="button" class="btn-sm" data-nav-lib-search="${esc(r.title.slice(0, 32))}" data-nav-lib-kind="reading">Library →</button>
                          </div>
                        </div>
                        ${r.why_read ? `<div class="muted" style="font-size:12.5px;margin-top:4px;">${esc(r.why_read)}</div>` : ""}
                      </div>`;
                  })
                  .join("")}
              </div>`
            : ""
        }

        ${
          relTensions.length
            ? `<div class="relation-box">
                <h4>Related Philosophical Tensions (${relTensions.length})</h4>
                ${relTensions
                  .map(
                    (t) => `
                  <div class="inline-card">
                    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                      <div>
                        <span class="badge badge-violet">${esc(t.id)}</span>
                        <strong style="margin-left:4px;">${esc(t.title)}</strong>
                      </div>
                      <span class="badge ${statusBadgeClass(t.status)}">${esc(t.status)}</span>
                    </div>
                    <div class="muted" style="font-size:12.5px;line-height:1.5;">${esc(t.summary)}</div>
                    <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:5px;">
                      ${t.concept_slugs
                        .filter((cs) => cs !== slug)
                        .slice(0, 8)
                        .map((cs) => {
                          const ce = this.store.getEntry(cs);
                          return ce ? `<button type="button" class="pill-link" data-nav-slug="${esc(cs)}">${esc(ce.title)}</button>` : "";
                        })
                        .join("")}
                    </div>
                  </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }

        ${
          relAudits.length
            ? `<div class="relation-box">
                <h4>Mentor Audits (${relAudits.length})</h4>
                ${relAudits
                  .map((a) => {
                    const role = a.slug === slug ? "Primary" : "Related";
                    return `
                      <div class="inline-card">
                        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                          <div>
                            <span class="badge badge-amber">${esc(a.id)}</span>
                            <span class="badge">${role}</span>
                            <span class="badge">${esc(a.kind)}</span>
                            ${a.defer_to ? `<span class="badge">Defer → ${esc(a.defer_to)}</span>` : ""}
                          </div>
                          <span class="badge ${statusBadgeClass(a.status)}">${esc(a.status)}</span>
                        </div>
                        <div style="font-size:12.5px;">${esc(a.summary)}</div>
                        ${a.question ? `<div class="muted" style="font-size:12.5px;margin-top:4px;"><strong>Question:</strong> ${esc(a.question)}</div>` : ""}
                      </div>`;
                  })
                  .join("")}
              </div>`
            : ""
        }

        <div class="grid-2">
          <div class="relation-box">
            <h4>Collections (${relCollections.length}) &amp; Discussed In (${e.discussed_in.length})</h4>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
              ${
                relCollections.length
                  ? relCollections.map((c) => `<button type="button" class="pill-link" data-nav-collection="${esc(c.id)}">📚 ${esc(c.name)}</button>`).join("")
                  : `<span class="subtle">Not in any collection yet.</span>`
              }
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${e.discussed_in
                .map((d) =>
                  d.exists && d.repo_path
                    ? `<a class="pill-link" href="${esc(this.store.ghBlobUrl(d.repo_path))}" target="_blank" rel="noopener noreferrer">${esc(d.label)} ↗</a>`
                    : `<span class="badge badge-amber" title="Forward link to active inquiry branch (${esc(d.repo_path)})">${esc(d.label)} · pending branch merge</span>`
                )
                .join("")}
            </div>
          </div>

          <div class="relation-box">
            <h4>Graph Connections (${e.outgoing_links.length} out · ${e.backlinks.length} in)</h4>
            <div style="display:flex;flex-wrap:wrap;gap:5px;max-height:130px;overflow-y:auto;">
              ${e.outgoing_links
                .map((l) => {
                  const te = this.store.getEntry(l.slug);
                  const tr = this.store.getReview(l.slug);
                  return te ? `<button type="button" class="pill-link" data-nav-slug="${esc(l.slug)}">→ ${esc(te.title)}${esc(reviewTick(tr.status))}</button>` : "";
                })
                .join("")}
              ${e.backlinks
                .slice(0, 20)
                .map((l) => {
                  const te = this.store.getEntry(l.slug);
                  const tr = this.store.getReview(l.slug);
                  return te ? `<button type="button" class="pill-link" data-nav-slug="${esc(l.slug)}">← ${esc(te.title)}${esc(reviewTick(tr.status))}</button>` : "";
                })
                .join("")}
            </div>
          </div>
        </div>

        <!-- Sandbox Review & Stance Card -->
        <div class="card">
          <h3>Review State &amp; Personal Stance <span class="subtle">(Sandbox Editable)</span></h3>
          <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:12px;">
            <label style="display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:12.5px;">
              Review:
              <select id="entryRevStatusSel">
                ${REVIEW_STATUSES.map((rs) => `<option value="${rs.id}"${rev.status === rs.id ? " selected" : ""}>${rs.label}</option>`).join("")}
              </select>
            </label>
            <label class="checkbox-inline"><input type="checkbox" id="flagNeedsRev"${rev.flags?.needs_review ? " checked" : ""}> Needs Review</label>
            <label class="checkbox-inline"><input type="checkbox" id="flagDebateMe"${rev.flags?.debate_me ? " checked" : ""}> Debate Me</label>
            <label class="checkbox-inline"><input type="checkbox" id="flagPinned"${rev.flags?.pinned ? " checked" : ""}> Pinned</label>
          </div>

          <div class="grid-3" style="margin-bottom:10px;">
            <div class="field-group">
              <label>Position ${st && st._has_override ? "(provisional override)" : ""}</label>
              <select id="stPosSel">
                ${POSITIONS.map((p) => `<option value="${p}"${(st?.position || "") === p ? " selected" : ""}>${p || "(unmapped)"}</option>`).join("")}
              </select>
            </div>
            <div class="field-group">
              <label>Knowledge</label>
              <select id="stKnowSel">
                ${KNOWLEDGES.map((k) => `<option value="${k}"${(st?.knowledge || "") === k ? " selected" : ""}>${k || "(unmapped)"}</option>`).join("")}
              </select>
            </div>
            <div class="field-group">
              <label>Confidence · Rigor ${st ? `${st.rigor}/5` : "0/5"}</label>
              <select id="stConfSel">
                ${CONFIDENCES.map((c) => `<option value="${c}"${(st?.confidence || "N/A") === c ? " selected" : ""}>${c}</option>`).join("")}
              </select>
            </div>
          </div>

          ${st && st.take ? `<p style="margin:6px 0;font-size:13px;"><strong>My Take:</strong> ${esc(st.take)}</p>` : ""}
          ${st && st.open_question ? `<p class="muted" style="margin:4px 0 10px;font-size:12.5px;"><strong>Open Question:</strong> ${esc(st.open_question)}</p>` : ""}

          <div class="field-group" style="margin-top:10px;">
            <label>Personal Notes (${(rev.comments || []).length})</label>
            ${(rev.comments || [])
              .map(
                (c) => `
              <div class="inline-card" style="display:flex;justify-content:space-between;gap:8px;">
                <div>${esc(c.text)} <span class="subtle">· ${esc((c.created_at || "").slice(0, 10))}</span></div>
              </div>`
              )
              .join("")}
            <div style="display:flex;gap:8px;margin-top:4px;">
              <input type="text" id="newEntryCommentInp" placeholder="Add a sandbox note on this concept…" style="flex:1;">
              <button type="button" class="btn-sm btn-primary" id="addEntryCommentBtn">+ Add Note</button>
            </div>
          </div>
        </div>
      `;

      // Bind Detail interactions
      if (activeCol) {
        const prevBtn = document.getElementById("colPrevBtn");
        const nextBtn = document.getElementById("colNextBtn");
        if (prevBtn) prevBtn.onclick = () => { this.ui.selectedSlug = filteredList[curPos - 1].slug; this.render(); };
        if (nextBtn) nextBtn.onclick = () => { this.ui.selectedSlug = filteredList[curPos + 1].slug; this.render(); };
        document.getElementById("colToggleDoneBtn").onclick = () => {
          this.store.toggleCollectionDone(activeCol.id, slug);
        };
      }

      document.getElementById("toggleQueueBtn").onclick = () => {
        const added = this.store.toggleReadingQueue(slug);
        this.toast(added ? "Added to Reading Queue (sandbox)" : "Removed from Reading Queue");
      };

      const expBtn = document.getElementById("toggleExpBtn");
      if (expBtn) {
        const loadAndShowExp = async () => {
          const box = document.getElementById("expBodyBox");
          if (!box) return;
          box.style.display = "block";
          box.innerHTML = `<p class="muted">Loading explanation…</p>`;
          const md = await this.store.getExplanation(slug);
          box.innerHTML = md
            ? `<div class="relation-box prose-block">${renderProseParagraphs(md, this.store)}</div>`
            : `<p class="muted">Explanation unavailable offline.</p>`;
        };
        if (this.ui.expOpenSlug === slug) loadAndShowExp();
        expBtn.onclick = async () => {
          if (this.ui.expOpenSlug === slug) {
            this.ui.expOpenSlug = null;
            this.renderEntryDetail(pane, filteredList);
          } else {
            this.ui.expOpenSlug = slug;
            expBtn.textContent = `▾ Hide Full Explanation (${e.explanation_words} words)`;
            await loadAndShowExp();
          }
        };
      }

      pane.querySelectorAll("[data-ref-url]").forEach((chk) => {
        chk.onchange = () => {
          const url = chk.dataset.refUrl;
          this.store.updateEntryReview(slug, (rec) => {
            const set = new Set(rec.refs_checked || []);
            if (chk.checked) set.add(url);
            else set.delete(url);
            rec.refs_checked = Array.from(set);
          });
        };
      });

      document.getElementById("entryRevStatusSel").onchange = (ev) => {
        this.store.updateEntryReview(slug, (rec) => { rec.status = ev.target.value; });
      };
      document.getElementById("flagNeedsRev").onchange = (ev) => {
        this.store.updateEntryReview(slug, (rec) => { rec.flags.needs_review = ev.target.checked; });
      };
      document.getElementById("flagDebateMe").onchange = (ev) => {
        this.store.updateEntryReview(slug, (rec) => { rec.flags.debate_me = ev.target.checked; });
      };
      document.getElementById("flagPinned").onchange = (ev) => {
        this.store.updateEntryReview(slug, (rec) => { rec.flags.pinned = ev.target.checked; });
      };
      const bindStanceOverride = (id, field) => {
        document.getElementById(id).onchange = (ev) => {
          this.store.updateEntryReview(slug, (rec) => {
            rec.stance_override = rec.stance_override || {};
            rec.stance_override[field] = ev.target.value;
            rec.pending_sync = true;
            if (!rec.dirty_fields.includes(field)) rec.dirty_fields.push(field);
          });
        };
      };
      bindStanceOverride("stPosSel", "position");
      bindStanceOverride("stKnowSel", "knowledge");
      bindStanceOverride("stConfSel", "confidence");

      document.getElementById("addEntryCommentBtn").onclick = () => {
        const inp = document.getElementById("newEntryCommentInp");
        if (!inp || !inp.value.trim()) return;
        const text = inp.value.trim();
        this.store.updateEntryReview(slug, (rec) => {
          rec.comments = rec.comments || [];
          rec.comments.push({
            id: `c_${Date.now()}`,
            text,
            created_at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
            flag_for_mentor: false,
          });
        });
      };
    }

    // ---------- 3. CURRICULUM & COLLECTIONS ----------
    renderCurriculum(container) {
      const cur = this.store.curriculum;
      const sub = this.ui.curSubtab;
      container.innerHTML = `
        <div class="section-head">
          <div>
            <h1>Collections, Curriculum &amp; Inquiries</h1>
            <div class="muted">Unified hierarchy separating curated study scopes from personal <code>collection_progress</code></div>
          </div>
          <div class="subtabs">
            <button type="button" class="subtab-btn${sub === "collections" ? " active" : ""}" data-cur-sub="collections">Collections (${cur.collections.length})</button>
            <button type="button" class="subtab-btn${sub === "domains" ? " active" : ""}" data-cur-sub="domains">Domains &amp; Units (${cur.domains.length} / ${cur.units.length})</button>
            <button type="button" class="subtab-btn${sub === "inquiries" ? " active" : ""}" data-cur-sub="inquiries">Inquiries (${cur.inquiries.length})</button>
          </div>
        </div>
        <div id="curBody"></div>
      `;

      container.querySelectorAll("[data-cur-sub]").forEach((b) => {
        b.onclick = () => { this.ui.curSubtab = b.dataset.curSub; this.renderCurriculum(container); };
      });

      const body = document.getElementById("curBody");
      if (sub === "collections") {
        body.innerHTML = `<div class="grid-2">${cur.collections
          .map((c) => {
            const doneCount = this.store.getCollectionDoneSet(c.id).size;
            const pct = c.entry_count ? Math.round((doneCount / c.entry_count) * 100) : 0;
            const mapInfo = c.map_summary;
            return `
              <div class="card">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;flex-wrap:wrap;">
                  <div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
                      <span class="badge badge-accent">${esc(c.kind)}</span>
                      ${c.unit_id ? `<span class="badge badge-teal">Unit ${esc(c.unit_id)}</span>` : ""}
                      ${c.inquiry_ids.map((iid) => `<span class="badge">${esc(iid)}</span>`).join("")}
                    </div>
                    <h3 style="margin:0;">${esc(c.name)}</h3>
                  </div>
                  <button type="button" class="btn-sm btn-primary" data-nav-collection="${esc(c.id)}">Open in Catalog →</button>
                </div>
                <p class="muted" style="font-size:12.5px;margin:8px 0;">${esc(c.scope)}</p>
                <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px;">
                  <span>Collection Progress: <strong>${doneCount} / ${c.entry_count}</strong> done (${pct}%)</span>
                  ${
                    mapInfo
                      ? `<span class="badge badge-violet">🗺 Map: ${mapInfo.placed_count}/${mapInfo.total_count} placed · ${mapInfo.edge_count} edges</span>`
                      : `<span class="subtle">No curated map yet</span>`
                  }
                </div>
                <div class="prog-bar"><span style="width:${pct}%;"></span></div>
                ${
                  mapInfo && mapInfo.guide_doc
                    ? `<div style="margin-top:8px;font-size:12px;"><a href="${esc(this.store.ghBlobUrl(mapInfo.guide_doc))}" target="_blank" rel="noopener noreferrer">Read Map Companion Guide ↗</a></div>`
                    : ""
                }
              </div>`;
          })
          .join("")}</div>`;
      } else if (sub === "domains") {
        body.innerHTML = `<div class="grid-2">${cur.domains
          .map((d) => {
            const units = d.unit_ids.map((uid) => this.store.idx.unitsById.get(uid)).filter(Boolean);
            return `
              <div class="card">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px;">
                  <h3 style="margin:0;">${esc(d.id)}: ${esc(d.name.replace(/^Domain \d+:\s*/, ""))}</h3>
                  <span class="badge">${esc(d.tier)}</span>
                </div>
                ${units
                  .map(
                    (u) => `
                  <div class="inline-card" style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap;">
                    <div>
                      <code>${esc(u.id)}</code> <strong>${esc(u.title)}</strong>
                    </div>
                    <div style="display:flex;gap:6px;align-items:center;">
                      <span class="badge ${statusBadgeClass(u.status)}">${esc(u.status)}</span>
                      ${u.collection_ids.map((cid) => `<button type="button" class="btn-sm" data-nav-collection="${esc(cid)}">Batch →</button>`).join("")}
                    </div>
                  </div>`
                  )
                  .join("")}
              </div>`;
          })
          .join("")}</div>`;
      } else {
        const statuses = ["all", "in-progress", "queued", "idea", "closed"];
        const list = cur.inquiries.filter((i) => this.ui.inqStatusFilter === "all" || i.status === this.ui.inqStatusFilter);
        body.innerHTML = `
          <div style="margin-bottom:12px;display:flex;gap:6px;flex-wrap:wrap;">
            ${statuses
              .map(
                (st) =>
                  `<button type="button" class="btn-sm ${this.ui.inqStatusFilter === st ? "btn-primary" : ""}" data-inq-st="${st}">${st} (${
                    st === "all" ? cur.inquiries.length : cur.inquiries.filter((x) => x.status === st).length
                  })</button>`
              )
              .join("")}
          </div>
          <div class="card" style="padding:0;overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Inquiry</th><th>Group</th><th>Status</th><th>Preparedness</th><th>Links</th></tr></thead>
              <tbody>
                ${list
                  .map(
                    (inq) => `
                  <tr>
                    <td>
                      <strong>${esc(inq.title)}</strong>
                      <div class="subtle"><code>${esc(inq.id)}</code>${inq.notes ? ` · ${esc(inq.notes.slice(0, 120))}` : ""}</div>
                    </td>
                    <td><span class="badge">${esc(inq.group)}</span></td>
                    <td><span class="badge ${statusBadgeClass(inq.status)}">${esc(inq.status)}</span></td>
                    <td>${esc(inq.preparedness)}</td>
                    <td style="white-space:nowrap;">
                      ${inq.collection_ids.map((cid) => `<button type="button" class="btn-sm" data-nav-collection="${esc(cid)}">Collection →</button>`).join(" ")}
                      ${inq.kit_path ? `<a class="badge" href="${esc(this.store.ghBlobUrl(inq.kit_path))}" target="_blank" rel="noopener noreferrer">Kit ↗</a>` : ""}
                      ${inq.transcript ? `<a class="badge" href="${esc(this.store.ghBlobUrl(inq.transcript))}" target="_blank" rel="noopener noreferrer">Transcript ↗</a>` : ""}
                    </td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>`;
        body.querySelectorAll("[data-inq-st]").forEach((b) => {
          b.onclick = () => { this.ui.inqStatusFilter = b.dataset.inqSt; this.renderCurriculum(container); };
        });
      }
    }

    // ---------- 4. LIBRARY (WORKS & READINGS) ----------
    renderLibrary(container) {
      const u = this.ui;
      const lib = this.store.library;
      const combined = [
        ...lib.works.map((w) => ({ kind: "work", id: w.id, item: w })),
        ...lib.readings.map((r) => ({ kind: "reading", id: r.id, item: r })),
      ];

      let list = combined;
      if (u.libKind !== "all") list = list.filter((x) => x.kind === u.libKind);
      if (u.libTier !== "all") list = list.filter((x) => x.kind === "reading" && x.item.tier === u.libTier);
      if (u.libBranch !== "all") list = list.filter((x) => x.kind === "work" && x.item.branch === u.libBranch);
      if (u.libStatus !== "all") {
        list = list.filter((x) => this.store.getLibraryProgress(x.id).status === u.libStatus);
      }
      const q = u.libSearch.trim().toLowerCase();
      if (q) {
        list = list.filter(({ kind, item }) => {
          const hay = [
            item.title,
            item.author_name || "",
            item.core_idea || item.why_read || "",
            item.format || item.work_type || "",
            ...(item.concept_slugs || []),
            ...(item.tension_ids || []),
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(q);
        });
      }

      container.innerHTML = `
        <div class="section-head">
          <div>
            <h1>Library — Landmark Works &amp; Curated Readings</h1>
            <div class="muted">${lib.stats.works_count} primary books/papers + ${lib.stats.readings_count} multi-tier curated resources · Interactive checkoffs &amp; notes save to sandbox <code>library_progress</code></div>
          </div>
        </div>

        <div class="lib-toolbar">
          <input type="search" id="libSearchInp" placeholder="Search title, author, concept, tension…" value="${esc(u.libSearch)}" style="min-width:260px;flex:1;">
          <select id="libKindSel">
            <option value="all">All (${combined.length})</option>
            <option value="work"${u.libKind === "work" ? " selected" : ""}>Landmark Works (${lib.stats.works_count})</option>
            <option value="reading"${u.libKind === "reading" ? " selected" : ""}>Curated Readings (${lib.stats.readings_count})</option>
          </select>
          <select id="libTierSel">
            <option value="all">All Tiers</option>
            <option value="tier-1"${u.libTier === "tier-1" ? " selected" : ""}>Tier 1 — Light (${lib.stats.tiers["tier-1"]})</option>
            <option value="tier-2"${u.libTier === "tier-2" ? " selected" : ""}>Tier 2 — Deeper (${lib.stats.tiers["tier-2"]})</option>
            <option value="tier-3"${u.libTier === "tier-3" ? " selected" : ""}>Tier 3 — Authoritative (${lib.stats.tiers["tier-3"]})</option>
            <option value="oob"${u.libTier === "oob" ? " selected" : ""}>OOB Streams (${lib.stats.tiers.oob})</option>
          </select>
          <select id="libStatusSel">
            <option value="all">All Statuses</option>
            ${LIB_STATUSES.map((s) => `<option value="${s}"${u.libStatus === s ? " selected" : ""}>${s}</option>`).join("")}
          </select>
        </div>

        <div class="subtle" style="margin-bottom:10px;">Showing ${list.length} of ${combined.length} library items</div>

        <div>
          ${list
            .slice(0, 120)
            .map(({ kind, id, item }) => {
              const prog = this.store.getLibraryProgress(id);
              const notesOpen = u.libNoteOpenId === id || prog.notes.length > 0;
              return `
                <div class="lib-item" data-lib-id="${esc(id)}">
                  <div class="lib-item-head">
                    <div style="flex:1;min-width:240px;">
                      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                        <span class="badge ${kind === "work" ? "badge-violet" : "badge-teal"}">${kind === "work" ? "Landmark Work" : esc(item.tier.toUpperCase())}</span>
                        <span class="badge">${esc(kind === "work" ? item.work_type : item.format)}</span>
                        ${item.year ? `<span class="badge">${esc(item.year)}</span>` : ""}
                        ${item.duration ? `<span class="badge">${esc(item.duration)}</span>` : ""}
                        ${item.branch ? `<span class="badge">${esc(item.branch)}</span>` : ""}
                        ${item.scope_label ? `<span class="badge">${esc(item.scope_label)}</span>` : ""}
                      </div>
                      <div class="lib-item-title">${esc(item.title)}</div>
                      ${
                        item.author_name
                          ? `<div class="subtle" style="margin-top:2px;">Author: ${
                              item.author_slug
                                ? `<button type="button" class="pill-link" style="padding:1px 7px;" data-nav-slug="${esc(item.author_slug)}">${esc(item.author_name)}</button>`
                                : esc(item.author_name)
                            }</div>`
                          : ""
                      }
                    </div>
                    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                      <select class="lib-status-sel" data-lib-status-id="${esc(id)}" aria-label="Reading status">
                        ${LIB_STATUSES.map((s) => `<option value="${s}"${prog.status === s ? " selected" : ""}>${s}</option>`).join("")}
                      </select>
                      <button type="button" class="btn-sm" data-lib-toggle-note="${esc(id)}">✎ Note${prog.notes.length ? ` (${prog.notes.length})` : ""}</button>
                      ${(item.links || [])
                        .map((l) => `<a class="badge" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`)
                        .join("")}
                    </div>
                  </div>
                  <p class="muted" style="margin:8px 0 8px;font-size:13px;">${renderInlineMd(kind === "work" ? item.core_idea : item.why_read, this.store)}</p>
                  <div style="display:flex;flex-wrap:wrap;gap:5px;">
                    ${(item.concept_slugs || [])
                      .map((cs) => {
                        const ce = this.store.getEntry(cs);
                        return ce ? `<button type="button" class="pill-link" data-nav-slug="${esc(cs)}">${esc(ce.title)}</button>` : "";
                      })
                      .join("")}
                    ${(item.tension_ids || [])
                      .map((tid) => `<button type="button" class="pill-link badge-violet" data-nav-tension="${esc(tid)}">${esc(tid)}</button>`)
                      .join("")}
                  </div>
                  ${
                    notesOpen
                      ? `<div class="lib-notes-box">
                          ${prog.notes
                            .map(
                              (n) => `
                            <div class="inline-card" style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                              <div>${esc(n.text)} <span class="subtle">· ${esc((n.created_at || "").slice(0, 10))}</span></div>
                              <button type="button" class="btn-sm btn-ghost" data-del-lib-note="${esc(id)}|${esc(n.id)}">✕</button>
                            </div>`
                            )
                            .join("")}
                          ${
                            u.libNoteOpenId === id
                              ? `<div style="display:flex;gap:8px;margin-top:6px;">
                                  <input type="text" class="lib-note-inp" data-lib-note-inp="${esc(id)}" placeholder="Add personal note or takeaway…" style="flex:1;">
                                  <button type="button" class="btn-sm btn-primary" data-save-lib-note="${esc(id)}">Save Note</button>
                                </div>`
                              : ""
                          }
                        </div>`
                      : ""
                  }
                </div>`;
            })
            .join("")}
          ${list.length > 120 ? `<p class="muted" style="text-align:center;">Refine search/filters to view remaining ${list.length - 120} items.</p>` : ""}
        </div>
      `;

      const searchEl = document.getElementById("libSearchInp");
      searchEl.oninput = (ev) => {
        this.ui.libSearch = ev.target.value;
        this.renderLibrary(container);
        const r = document.getElementById("libSearchInp");
        if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
      };
      document.getElementById("libKindSel").onchange = (ev) => { this.ui.libKind = ev.target.value; this.renderLibrary(container); };
      document.getElementById("libTierSel").onchange = (ev) => { this.ui.libTier = ev.target.value; this.renderLibrary(container); };
      document.getElementById("libStatusSel").onchange = (ev) => { this.ui.libStatus = ev.target.value; this.renderLibrary(container); };

      container.querySelectorAll("[data-lib-status-id]").forEach((sel) => {
        sel.onchange = () => {
          this.store.updateLibraryProgress(sel.dataset.libStatusId, { status: sel.value });
          this.toast(`Updated status to "${sel.value}" (staged for Sandbox Save)`);
        };
      });
      container.querySelectorAll("[data-lib-toggle-note]").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.libToggleNote;
          this.ui.libNoteOpenId = this.ui.libNoteOpenId === id ? null : id;
          this.renderLibrary(container);
        };
      });
      container.querySelectorAll("[data-save-lib-note]").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.saveLibNote;
          const inp = container.querySelector(`[data-lib-note-inp="${CSS.escape(id)}"]`);
          if (inp && inp.value.trim()) {
            this.store.updateLibraryProgress(id, { addNote: inp.value.trim() });
            this.ui.libNoteOpenId = null;
          }
        };
      });
      container.querySelectorAll("[data-del-lib-note]").forEach((btn) => {
        btn.onclick = () => {
          const [id, noteId] = btn.dataset.delLibNote.split("|");
          this.store.updateLibraryProgress(id, { deleteNoteId: noteId });
        };
      });
    }

    // ---------- 5. TENSIONS & AUDITS ----------
    renderCoherence(container) {
      const ovl = this.store.overlay;
      const sub = this.ui.cohSubtab;
      const q = this.ui.cohSearch.trim().toLowerCase();

      container.innerHTML = `
        <div class="section-head">
          <div>
            <h1>Epistemic Coherence — Tensions &amp; Mentor Audits</h1>
            <div class="muted">First-class records from <code>stance_data.yaml</code> &amp; <code>audit_queue.json</code> indexed bidirectionally to concepts &amp; readings</div>
          </div>
          <div class="subtabs">
            <button type="button" class="subtab-btn${sub === "tensions" ? " active" : ""}" data-coh-sub="tensions">Tensions (${ovl.tensions.length})</button>
            <button type="button" class="subtab-btn${sub === "audits" ? " active" : ""}" data-coh-sub="audits">Audits (${ovl.audits.length})</button>
          </div>
        </div>

        <div class="lib-toolbar">
          <input type="search" id="cohSearchInp" placeholder="Filter by ID, title, concept, summary…" value="${esc(this.ui.cohSearch)}" style="min-width:260px;flex:1;">
          <select id="cohStatusSel">
            <option value="all">All Statuses</option>
            ${(sub === "tensions" ? ["open", "under-inquiry", "resolved", "accepted-tradeoff"] : ["open", "deferred", "resolved"])
              .map((s) => `<option value="${s}"${this.ui.cohStatus === s ? " selected" : ""}>${s}</option>`)
              .join("")}
          </select>
        </div>

        <div id="cohBody"></div>
      `;

      container.querySelectorAll("[data-coh-sub]").forEach((b) => {
        b.onclick = () => { this.ui.cohSubtab = b.dataset.cohSub; this.ui.cohStatus = "all"; this.renderCoherence(container); };
      });
      const sInp = document.getElementById("cohSearchInp");
      sInp.oninput = (ev) => {
        this.ui.cohSearch = ev.target.value;
        this.renderCoherence(container);
        const r = document.getElementById("cohSearchInp");
        if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); }
      };
      document.getElementById("cohStatusSel").onchange = (ev) => {
        this.ui.cohStatus = ev.target.value;
        this.renderCoherence(container);
      };

      const body = document.getElementById("cohBody");
      if (sub === "tensions") {
        const list = ovl.tensions.filter((t) => {
          if (this.ui.cohStatus !== "all" && t.status !== this.ui.cohStatus) return false;
          if (!q) return true;
          return `${t.id} ${t.title} ${t.summary} ${t.domains_raw} ${t.concept_slugs.join(" ")}`.toLowerCase().includes(q);
        });
        body.innerHTML = list
          .map((t) => {
            const linkedReadings = this.store.idx.readingsByTension.get(t.id) || [];
            return `
              <div class="card" style="margin-bottom:12px;">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <div>
                    <span class="badge badge-violet">${esc(t.id)}</span>
                    <span class="badge">${esc(t.domains_raw)}</span>
                    <strong style="font-family:var(--font-serif);font-size:16px;margin-left:6px;">${esc(t.title)}</strong>
                  </div>
                  <span class="badge ${statusBadgeClass(t.status)}">${esc(t.status)}</span>
                </div>
                <div class="subtle" style="margin-bottom:6px;">Surfaced in: ${esc(t.surfaced_in)}</div>
                <p style="margin:0 0 10px;line-height:1.6;">${esc(t.summary)}</p>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">
                  ${t.concept_slugs
                    .map((cs) => {
                      const ce = this.store.getEntry(cs);
                      return ce ? `<button type="button" class="pill-link" data-nav-slug="${esc(cs)}">${esc(ce.title)}</button>` : "";
                    })
                    .join("")}
                  ${linkedReadings
                    .map((r) => `<button type="button" class="pill-link badge-teal" data-nav-lib-search="${esc(r.title.slice(0, 28))}" data-nav-lib-kind="reading">📖 ${esc(r.title.slice(0, 42))}</button>`)
                    .join("")}
                </div>
              </div>`;
          })
          .join("");
      } else {
        const list = ovl.audits.filter((a) => {
          if (this.ui.cohStatus !== "all" && a.status !== this.ui.cohStatus) return false;
          if (!q) return true;
          return `${a.id} ${a.slug} ${a.summary} ${a.question} ${a.all_slugs.join(" ")}`.toLowerCase().includes(q);
        });
        body.innerHTML = list
          .map((a) => {
            const pe = this.store.getEntry(a.slug);
            return `
              <div class="card" style="margin-bottom:12px;">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <div>
                    <span class="badge badge-amber">${esc(a.id)}</span>
                    <span class="badge">${esc(a.kind)}</span>
                    ${a.defer_to ? `<span class="badge">Defer → ${esc(a.defer_to)}</span>` : ""}
                    ${pe ? `<button type="button" class="pill-link" style="margin-left:4px;" data-nav-slug="${esc(pe.slug)}">Primary: ${esc(pe.title)}</button>` : ""}
                  </div>
                  <span class="badge ${statusBadgeClass(a.status)}">${esc(a.status)}</span>
                </div>
                <p style="margin:6px 0;">${esc(a.summary)}</p>
                ${a.question ? `<p class="muted" style="margin:4px 0;"><strong>Question:</strong> ${esc(a.question)}</p>` : ""}
                ${a.resolution ? `<p class="muted" style="margin:4px 0;"><strong>Resolution:</strong> ${esc(a.resolution)}</p>` : ""}
                <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;">
                  ${a.related_slugs
                    .map((cs) => {
                      const ce = this.store.getEntry(cs);
                      return ce ? `<button type="button" class="pill-link" data-nav-slug="${esc(cs)}">${esc(ce.title)}</button>` : "";
                    })
                    .join("")}
                </div>
              </div>`;
          })
          .join("");
      }
    }

    // ---------- 6. QUEUES ----------
    renderQueues(container) {
      const rq = this.store.state.reading_queue || [];
      const tq = this.store.state.term_queue || { pending: [], resolved_archive_count: 0 };
      container.innerHTML = `
        <div class="section-head">
          <div>
            <h1>Queues — Reading Queue &amp; Term Queue</h1>
            <div class="muted">Clean <code>snake_case</code> UTC queues · Resolved historical terms archived separately out of hot learner state</div>
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <h3>Reading Queue (${rq.length})</h3>
            ${
              rq.length === 0
                ? `<p class="muted">Reading queue is empty.</p>`
                : rq
                    .map((item) => {
                      const e = this.store.getEntry(item.slug);
                      const fromE = item.from_slug ? this.store.getEntry(item.from_slug) : null;
                      return `
                        <div class="inline-card" style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
                          <div>
                            <button type="button" class="pill-link" data-nav-slug="${esc(item.slug)}">${esc(e ? e.title : item.slug)}</button>
                            <div class="subtle" style="margin-top:3px;">
                              ${fromE ? `from ${esc(fromE.title)} · ` : ""}${esc((item.added_at || "").slice(0, 10))}
                            </div>
                          </div>
                          <button type="button" class="btn-sm btn-ghost" data-rm-rq="${esc(item.slug)}">✕</button>
                        </div>`;
                    })
                    .join("")
            }
          </div>

          <div class="card">
            <h3>Term Queue (${(tq.pending || []).length} pending · ${tq.resolved_archive_count || 0} archived)</h3>
            ${
              (tq.pending || []).length === 0
                ? `<p class="muted">Zero pending terms awaiting Mentor Sync.</p>`
                : tq.pending.map((it) => `<div class="inline-card"><strong>${esc(it.term)}</strong> · ${esc(it.kind)}</div>`).join("")
            }
            <div style="margin-top:12px;">
              <button type="button" class="btn-sm" id="toggleArchiveBtn">
                ${this.ui.showTermArchive ? "▾ Hide" : "▸ Inspect"} Resolved Term Archive (${tq.resolved_archive_count || 0})
              </button>
              <div id="termArchiveBox" style="margin-top:10px;"></div>
            </div>
          </div>
        </div>
      `;

      container.querySelectorAll("[data-rm-rq]").forEach((btn) => {
        btn.onclick = () => this.store.toggleReadingQueue(btn.dataset.rmRq);
      });

      const archBtn = document.getElementById("toggleArchiveBtn");
      const renderArch = async () => {
        const box = document.getElementById("termArchiveBox");
        if (!this.ui.showTermArchive || !box) return;
        box.innerHTML = `<p class="muted">Loading archive…</p>`;
        try {
          const data = await this.store.loadTermArchive();
          box.innerHTML = (data.items || [])
            .map(
              (it) => `
            <div class="inline-card" style="font-size:12.5px;">
              <strong>${esc(it.term)}</strong> →
              ${it.resolved_slug ? `<button type="button" class="pill-link" style="padding:1px 7px;" data-nav-slug="${esc(it.resolved_slug)}">${esc(it.resolved_slug)}</button>` : esc(it.status)}
              <span class="subtle"> · ${esc((it.resolved_at || "").slice(0, 10))}</span>
            </div>`
            )
            .join("");
        } catch (err) {
          box.innerHTML = `<p class="muted">Could not load archive: ${esc(err.message)}</p>`;
        }
      };
      if (this.ui.showTermArchive) renderArch();
      archBtn.onclick = async () => {
        this.ui.showTermArchive = !this.ui.showTermArchive;
        this.renderQueues(container);
      };
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const vEl = document.getElementById("versionLabel");
    if (vEl) vEl.textContent = `v${APP_VERSION}`;
    const app = new StudioV2App();
    window.__STUDIO_V2_APP__ = app;
    app.init();
  });
})();
