/* =========================================================================
 * Wiki Studio — Native Group Explorer Module (DIR-041 / v1.17.0)
 *
 * Mounts natively inside #explorerShell via window.WikiExplorer.mount(el, bridge).
 * - Layer 1 (Live): reads live in-memory wiki_bundle, batches, reviews & reading queue
 *   from StudioBridge — zero redundant fetches, 0ms reflection of unsaved edits.
 * - Layer 2 (Curated Overlays): reads core/group_maps/maps.json (fetched live on
 *   load / Pull), falling back to auto-synthesized 5-view layouts so EVERY batch
 *   (curated or uncurated, including new custom batches) works uniformly across
 *   all 5 views with zero disabled tabs.
 * - Curated batches that gain new entries display them in an automatic
 *   "Unplaced in Map (+N)" section with full hover/pin arrows & drift pill.
 * ========================================================================= */
(() => {
  "use strict";

  const STANCE_META = {
    "endorse":      { label: "Endorse",      short: "Endorse",  color: "var(--exp-st-endorse)",      polarity: "for",     score: 0.90 },
    "lean-for":     { label: "Lean For",     short: "Lean +",   color: "var(--exp-st-lean-for)",     polarity: "for",     score: 0.72 },
    "nuanced":      { label: "Nuanced",      short: "Nuanced",  color: "var(--exp-st-nuanced)",      polarity: "mid",     score: 0.52 },
    "questioning":  { label: "Questioning",  short: "Question", color: "var(--exp-st-questioning)",  polarity: "mid",     score: 0.45 },
    "suspended":    { label: "Suspended",    short: "Susp.",    color: "var(--exp-st-suspended)",    polarity: "mid",     score: 0.50 },
    "lean-against": { label: "Lean Against", short: "Lean −",   color: "var(--exp-st-lean-against)", polarity: "against", score: 0.28 },
    "reject":       { label: "Reject",       short: "Reject",   color: "var(--exp-st-reject)",       polarity: "against", score: 0.10 },
  };

  const LANE_COLORS = [
    "var(--exp-chart-1)",
    "var(--exp-chart-2)",
    "var(--exp-chart-3)",
    "var(--exp-chart-4)",
  ];

  const REVIEW_OPTIONS = [
    ["unread", "Unread"],
    ["skimmed", "Skimmed"],
    ["read", "Read"],
    ["understood", "Understood"],
    ["deeply-reviewed", "Deeply Reviewed"],
    ["deferred", "Deferred"],
  ];

  const LARGE_BATCH_CAP = 52;

  let rootEl = null;
  let bridge = null;
  let mounted = false;
  let arrowRafId = null;
  let hoverLeaveTimer = null;

  const state = {
    activeBatchId: null,
    tab: "dialectic",
    entries: [],
    bySlug: {},
    effectiveMap: null,
    isCurated: false,
    unplacedSlugs: [],
    totalBatchConcepts: 0,
    showAllLarge: false,
    pinnedSlug: null,
    hoverSlug: null,
    selectedEdgeId: null,
    selectedCell: null,
    inspector: { kind: "map" },
    inspectorCollapsed: false,
    showStance: true,
    showContrasts: true,
    spotlightGaps: false,
    showPressures: true,
    matrixMode: "scorecard",
    graphEdgeLayer: "contrast",
    collapsedTree: new Set(),
    visibleEdges: [],
  };

  function q(id) { return rootEl ? rootEl.querySelector("#" + id) : null; }
  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function cleanMd(md) {
    return String(md || "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*+([^*]+)\*+/g, "$1").trim();
  }
  function extractMdLinks(md, slugSet) {
    const re = /\[[^\]]+\]\([^)#]*#([a-z0-9-]+)\)/g;
    const out = new Set();
    let m;
    while ((m = re.exec(md || "")) !== null) { if (slugSet.has(m[1])) out.add(m[1]); }
    return [...out];
  }
  function typeFull(ty) {
    return ({ C: "Concept", A: "Argument", T: "Thinker", D: "Distinction", S: "Science" }[ty] || ty || "Concept");
  }
  function labelOf(slug) {
    return state.effectiveMap?.short?.[slug] || state.bySlug[slug]?.t || slug;
  }
  function studioTabUrl(slug) {
    return `./?entry=${encodeURIComponent(slug)}`;
  }
  function getActiveSubgraphSlug() {
    return state.pinnedSlug || state.hoverSlug;
  }
  function normalizeStatus(st) {
    if (!st || st === "unreviewed") return "unread";
    return st;
  }
  function parseBranchSub(cat) {
    const raw = String(cat || "General").trim();
    const parts = raw.split(/\s+[—–-]\s+/);
    return {
      branch: (parts[0] || "General").trim(),
      sub: (parts[1] || "Core Concepts").trim(),
    };
  }
  function hashFloat(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 1000) / 1000;
  }

  // =========================================================================
  // AUTO-SYNTHESIZER FOR UNCURATED BATCHES (Uniform 5-View Engine)
  // =========================================================================
  function synthesizeAutoMap(batch, list) {
    const bySub = new Map();
    const argSlugs = [];
    const branchSet = new Set();

    list.forEach(item => {
      const { branch, sub } = parseBranchSub(item.category);
      branchSet.add(branch);
      if (item.ty === "A" || item.ty === "D") {
        argSlugs.push(item.s);
      } else {
        const key = `${branch} — ${sub}`;
        if (!bySub.has(key)) bySub.set(key, { branch, sub, slugs: [] });
        bySub.get(key).slugs.push(item.s);
      }
    });

    // Sort groups by size descending; if one subbranch dominates (10+ items) split into Core Hubs & Extended so columns balance cleanly
    let rawSubGroups = [...bySub.values()].sort((a, b) => b.slugs.length - a.slugs.length || a.sub.localeCompare(b.sub));
    const subGroups = [];
    rawSubGroups.forEach(sg => {
      const sorted = [...sg.slugs].sort((a, b) => (state.bySlug[b]?.inD || 0) - (state.bySlug[a]?.inD || 0));
      if (sorted.length >= 10) {
        const half = Math.ceil(sorted.length / 2);
        subGroups.push({ branch: sg.branch, sub: `${sg.sub} — Core Hubs`, slugs: sorted.slice(0, half) });
        subGroups.push({ branch: sg.branch, sub: `${sg.sub} — Extended`, slugs: sorted.slice(half) });
      } else {
        subGroups.push({ branch: sg.branch, sub: sg.sub, slugs: sorted });
      }
    });

    const targetCols = list.length <= 12 ? 2 : list.length <= 24 ? 3 : 4;
    const hasArgCol = argSlugs.length >= 3 && targetCols >= 3;
    const conceptColCount = Math.max(1, Math.min(subGroups.length, hasArgCol ? targetCols - 1 : targetCols));

    const buckets = Array.from({ length: conceptColCount }, (_, idx) => ({
      id: `auto-col-${idx + 1}`,
      color: LANE_COLORS[idx % LANE_COLORS.length],
      groups: [],
      branches: new Map(),
      count: 0,
    }));

    // Greedy balance by smallest count (tie-break by branch affinity) so no column sits at 1 while another has 16
    subGroups.forEach((sg, idx) => {
      let best = buckets[0];
      for (const b of buckets) {
        if (b.count < best.count) best = b;
        else if (b.count === best.count && (b.branches.get(sg.branch) || 0) > (best.branches.get(sg.branch) || 0)) best = b;
      }
      const secId = `auto-sec-${idx + 1}`;
      best.groups.push({
        id: secId,
        label: sg.sub,
        description: `Auto-grouped concepts under ${sg.branch} — ${sg.sub} (${sg.slugs.length} entries). Hover or pin any card to trace live wiki contrasts and definitional cross-links.`,
        slugs: sg.slugs,
      });
      best.branches.set(sg.branch, (best.branches.get(sg.branch) || 0) + sg.slugs.length);
      best.count += sg.slugs.length;
    });

    const nonEmptyBuckets = buckets.filter(b => b.groups.length > 0);
    const branchFreq = {};
    nonEmptyBuckets.forEach(b => {
      const tb = [...b.branches.entries()].sort((a, c) => c[1] - a[1])[0]?.[0] || "Cluster";
      branchFreq[tb] = (branchFreq[tb] || 0) + 1;
    });
    const branchSeen = {};
    const lanes = nonEmptyBuckets.map((b, idx) => {
      const topBranch = [...b.branches.entries()].sort((a, c) => c[1] - a[1])[0]?.[0] || `Cluster ${idx + 1}`;
      const subNames = b.groups.map(g => g.label);
      let title;
      if (b.groups.length === 1) {
        title = subNames[0];
      } else if (branchFreq[topBranch] > 1) {
        branchSeen[topBranch] = (branchSeen[topBranch] || 0) + 1;
        title = `${topBranch} (${branchSeen[topBranch]})`;
      } else if (b.branches.size > 1) {
        title = `${topBranch} & Adjacent`;
      } else {
        title = topBranch;
      }
      return {
        id: b.id,
        title,
        subtitle: subNames.slice(0, 2).join(" · ") + (subNames.length > 2 ? ` +${subNames.length - 2}` : ""),
        color: LANE_COLORS[idx % LANE_COLORS.length],
        coreQuestion: `How do these ${b.count} ${topBranch} concepts relate to the rest of "${batch.name}"?`,
        description: `Auto-synthesized column grouping ${b.groups.length} subbranch section(s) from live wiki metadata (${subNames.join(", ")}). Hover or pin any concept to trace its live contrasts and cross-links across columns.`,
        groups: b.groups,
      };
    });

    if (argSlugs.length > 0) {
      if (argSlugs.length >= 3 || lanes.length === 0) {
        const argsOnly = argSlugs.filter(s => state.bySlug[s]?.ty === "A");
        const distOnly = argSlugs.filter(s => state.bySlug[s]?.ty === "D");
        const groups = [];
        if (argsOnly.length) {
          groups.push({
            id: "auto-sec-args",
            label: "Arguments & Challenges",
            description: "Named philosophical arguments and stress-tests in this batch (auto-grouped by Entry Type).",
            slugs: argsOnly.sort((a, b) => (state.bySlug[b]?.inD || 0) - (state.bySlug[a]?.inD || 0)),
          });
        }
        if (distOnly.length) {
          groups.push({
            id: "auto-sec-dist",
            label: "Key Distinctions",
            description: "Conceptual distinctions and contrasts structuring the debate (auto-grouped by Entry Type).",
            slugs: distOnly.sort((a, b) => (state.bySlug[b]?.inD || 0) - (state.bySlug[a]?.inD || 0)),
          });
        }
        lanes.push({
          id: "auto-col-args",
          title: "Arguments & Distinctions",
          subtitle: `${argsOnly.length} arguments · ${distOnly.length} distinctions`,
          color: "var(--exp-error)",
          coreQuestion: "Which arguments and conceptual distinctions put pressure on the positions in this batch?",
          description: "Auto-synthesized column isolating all Argument and Distinction entries so you can hover/pin them to inspect what they challenge or split.",
          groups,
        });
      } else {
        // Tuck 1-2 args into the lightest column
        const lightest = [...lanes].sort((a, b) =>
          a.groups.reduce((n, g) => n + g.slugs.length, 0) - b.groups.reduce((n, g) => n + g.slugs.length, 0)
        )[0];
        if (lightest) {
          lightest.groups.push({
            id: "auto-sec-args",
            label: "Arguments & Distinctions",
            description: "Arguments and key distinctions in this batch.",
            slugs: argSlugs,
          });
        }
      }
    }

    // Auto 2D Compass: X = Personal Stance Spectrum, Y = Hub Connectivity
    const maxDeg = Math.max(1, ...list.map(e => e.inD + e.o.length));
    const compassNodes = list.map((e, i) => {
      const sm = STANCE_META[e.stance.position];
      const baseX = sm ? sm.score * 100 : 50;
      const jitterX = (hashFloat(e.s + ":x") - 0.5) * (sm ? 14 : 24);
      const degNorm = (e.inD + e.o.length) / maxDeg;
      const baseY = 12 + degNorm * 78;
      const jitterY = (hashFloat(e.s + ":y") - 0.5) * 9;
      const col = e.ty === "A" || e.ty === "D" ? "var(--exp-error)" : LANE_COLORS[i % LANE_COLORS.length];
      return {
        slug: e.s,
        x: Math.max(6, Math.min(94, baseX + jitterX)),
        y: Math.max(8, Math.min(92, baseY + jitterY)),
        col,
      };
    });
    const nodePos = Object.fromEntries(compassNodes.map(n => [n.slug, n]));
    const pressures = [];
    const seenPair = new Set();
    list.forEach(e => {
      e.contrastTargets.forEach(t => {
        const key = [e.s, t].sort().join("|");
        if (!seenPair.has(key) && nodePos[t] && pressures.length < 10) {
          seenPair.add(key);
          pressures.push({ slug: e.s, x1: nodePos[e.s].x, y1: nodePos[e.s].y, x2: nodePos[t].x, y2: nodePos[t].y });
        }
      });
    });

    // Auto Taxonomy Tree: Branch -> Subbranch -> Concepts
    const byBranch = new Map();
    list.forEach(e => {
      const { branch, sub } = parseBranchSub(e.category);
      if (!byBranch.has(branch)) byBranch.set(branch, new Map());
      const subMap = byBranch.get(branch);
      if (!subMap.has(sub)) subMap.set(sub, []);
      subMap.get(sub).push(e.s);
    });
    const treeChildren = [...byBranch.entries()]
      .sort((a, b) => [...b[1].values()].reduce((n, s) => n + s.length, 0) - [...a[1].values()].reduce((n, s) => n + s.length, 0))
      .map(([branch, subMap], bi) => ({
        branchLabel: `${branch} (${[...subMap.values()].reduce((n, s) => n + s.length, 0)})`,
        color: LANE_COLORS[bi % LANE_COLORS.length],
        children: [...subMap.entries()]
          .sort((a, b) => b[1].length - a[1].length)
          .map(([sub, slugs]) => ({
            branchLabel: sub,
            color: LANE_COLORS[bi % LANE_COLORS.length],
            nodes: slugs,
          })),
      }));

    const topHubs = [...list].sort((a, b) => (b.inD + b.o.length) - (a.inD + a.o.length)).slice(0, 4).map(x => x.t);

    return {
      auto: true,
      short: {},
      guideDoc: "Auto-synthesized live from wiki_bundle.json (ask mentor to curate in core/group_maps/maps.json)",
      guide: {
        title: batch.name,
        question: batch.scope || `Live structural overview of ${list.length} concepts across ${branchSet.size} branch(es).`,
        summary: `Auto-synthesized directly from live wiki categories, Key Contrasts, and definitional links (${list.length} concepts shown across ${lanes.length} columns). Top network hubs: ${topHubs.join(", ") || "—"}.`,
        flow: [
          "Hover any concept card to preview its live wiki contrasts (⇄), definitional dependencies (↑), and cross-links (↩).",
          "Click 📌 to lock a concept's subgraph while clicking cards or arrows to inspect definitions, stances, and quick-review controls.",
          "Whenever you want a handcrafted Dialectical Map for this batch, ask any mentor chat to add it to core/group_maps/maps.json (zero app deploy required!).",
        ],
      },
      lanes,
      edges: [],
      compass: {
        subtitle: "Auto-layout: X = Personal Stance spectrum · Y = Concept Network Centrality (hub score)",
        quadrants: ["Core Rejected / Skeptical Hubs", "Core Endorsed Hubs", "Peripheral Critics / Rejected", "Peripheral Endorsements"],
        xLeft: "← Reject / Lean Against",
        xMid: "Nuanced / Unstanced",
        xRight: "Lean For / Endorse →",
        yTop: "↑ High Connectivity (Central Hubs)",
        yLabel: "Network Hub Centrality",
        tip: "Auto-computed live from your current stances & wiki links — spot high-centrality hubs in the middle that are still unstanced!",
        nodes: compassNodes,
        pressures,
      },
      tree: {
        rootSlug: null,
        question: batch.scope || `Live philosophical taxonomy of "${batch.name}" grouped by Branch → Subbranch.`,
        children: treeChildren,
      },
      scorecard: null,
    };
  }

  // =========================================================================
  // MODEL BUILDER (100% Live from StudioBridge)
  // =========================================================================
  function buildBatchModel({ preserveSelection = false } = {}) {
    const s = bridge.getState();
    const batches = s.batches || [];
    const bundleEntries = s.bundle?.entries || [];
    const reviews = s.reviews || {};
    const curatedMaps = s.curatedMaps || {};

    if (!batches.length) {
      state.entries = [];
      state.bySlug = {};
      state.effectiveMap = null;
      state.isCurated = false;
      state.unplacedSlugs = [];
      return;
    }

    if (!state.activeBatchId || !batches.some(b => b.id === state.activeBatchId)) {
      state.activeBatchId = batches[0].id;
    }
    const batch = batches.find(b => b.id === state.activeBatchId) || batches[0];
    const bundleMap = Object.fromEntries(bundleEntries.map(e => [e.slug, e]));
    const doneSet = new Set(batch.done_entries || []);
    const curated = curatedMaps[batch.id] || null;
    state.isCurated = !!curated;

    // Collect non-Thinker entries (fall back to all entries if a batch contains ONLY Thinkers)
    const laneSlugs = curated ? curated.lanes.flatMap(l => l.groups.flatMap(g => g.slugs)) : [];
    const rawBatchSlugs = (batch.entries || []).filter(slug => !!bundleMap[slug]);
    let batchConcepts = rawBatchSlugs.filter(slug => bundleMap[slug].entry_type !== "Thinker");
    if (!batchConcepts.length && rawBatchSlugs.length) batchConcepts = rawBatchSlugs;

    let allSlugs = [...new Set([...laneSlugs, ...batchConcepts])].filter(slug => !!bundleMap[slug] && (curated ? bundleMap[slug].entry_type !== "Thinker" : true));
    state.totalBatchConcepts = allSlugs.length;

    // For very large uncurated batches (e.g. 354-entry catalog), cap to Top Hubs unless Show All is enabled
    if (!curated && !state.showAllLarge && allSlugs.length > LARGE_BATCH_CAP) {
      const slugSetFull = new Set(allSlugs);
      const deg = {};
      allSlugs.forEach(sl => { deg[sl] = 0; });
      allSlugs.forEach(sl => {
        const e = bundleMap[sl];
        (e.outgoing_links || []).forEach(x => {
          const t = typeof x === "string" ? x : x.slug;
          if (slugSetFull.has(t) && t !== sl) { deg[sl]++; deg[t]++; }
        });
        if (reviews[sl]?.stance_override?.position || e.stance?.position) deg[sl] += 2;
      });
      allSlugs = [...allSlugs].sort((a, b) => (deg[b] || 0) - (deg[a] || 0)).slice(0, LARGE_BATCH_CAP);
    }

    const slugSet = new Set(allSlugs);
    const list = [];
    const idxMap = {};

    allSlugs.forEach(sl => {
      const e = bundleMap[sl];
      const rev = reviews[sl] || {};
      const mergedStance = { ...(e.stance || {}) };
      const so = rev.stance_override || {};
      Object.keys(so).forEach(k => { if (so[k] !== null && so[k] !== undefined && so[k] !== "") mergedStance[k] = so[k]; });
      idxMap[sl] = list.length;
      list.push({
        s: sl,
        idx: list.length,
        t: e.title,
        ty: (e.entry_type || "Concept")[0],
        category: e.category || e.domain || "General",
        st: normalizeStatus(rev.status),
        dn: doneSet.has(sl) ? 1 : 0,
        inD: 0,
        df: cleanMd(e.definition_md),
        ct: cleanMd(e.contrast_md),
        rawOut: (e.outgoing_links || []).map(x => typeof x === "string" ? x : x.slug).filter(t => slugSet.has(t) && t !== sl),
        contrastTargets: extractMdLinks(e.contrast_md, slugSet).filter(t => t !== sl),
        defTargets: extractMdLinks(e.definition_md, slugSet).filter(t => t !== sl),
        o: [], c: [], d: [],
        stance: {
          position: mergedStance.position || "",
          confidence: mergedStance.confidence || "",
          knowledge: mergedStance.knowledge || "",
          take: mergedStance.take || "",
          open_question: mergedStance.open_question || "",
        },
      });
    });

    list.forEach(item => {
      item.o = [...new Set(item.rawOut.map(t => idxMap[t]).filter(i => i !== undefined))];
      item.c = [...new Set(item.contrastTargets.map(t => idxMap[t]).filter(i => i !== undefined))];
      item.d = [...new Set(item.defTargets.map(t => idxMap[t]).filter(i => i !== undefined))];
      item.o.forEach(ti => { list[ti].inD++; });
    });

    state.entries = list;
    state.bySlug = Object.fromEntries(list.map(x => [x.s, x]));

    if (curated) {
      state.effectiveMap = curated;
      const placedSet = new Set(laneSlugs.filter(sl => !!state.bySlug[sl]));
      state.unplacedSlugs = allSlugs.filter(sl => !placedSet.has(sl));
    } else {
      state.effectiveMap = synthesizeAutoMap(batch, list);
      state.unplacedSlugs = [];
    }

    if (!preserveSelection) {
      state.pinnedSlug = null;
      state.hoverSlug = null;
      state.selectedEdgeId = null;
      state.selectedCell = null;
      state.collapsedTree.clear();
      state.inspector = { kind: "map" };
      state.matrixMode = state.effectiveMap?.scorecard ? "scorecard" : "auto";
    } else {
      // Validate preserved pointers still exist
      if (state.pinnedSlug && !state.bySlug[state.pinnedSlug]) state.pinnedSlug = null;
      if (state.inspector?.kind === "entry" && !state.bySlug[state.inspector.slug]) {
        state.inspector = { kind: "map" };
      }
      if (!state.effectiveMap?.scorecard && state.matrixMode === "scorecard") {
        state.matrixMode = "auto";
      }
    }

    syncToolbarMeta();
  }

  function syncToolbarMeta() {
    const s = bridge.getState();
    const sel = q("expBatchSelect");
    const curatedMaps = s.curatedMaps || {};
    if (sel) {
      sel.innerHTML = (s.batches || []).map(b => {
        const isCur = !!curatedMaps[b.id];
        const count = (b.entries || []).length;
        return `<option value="${escapeHtml(b.id)}" ${b.id === state.activeBatchId ? "selected" : ""}>${isCur ? "★ " : "⚡ "}${escapeHtml(b.name)} (${count})</option>`;
      }).join("");
    }

    const modeBadge = q("expModeBadge");
    if (modeBadge) {
      if (state.isCurated) {
        modeBadge.className = "exp-badge";
        modeBadge.textContent = "★ Curated Map";
        modeBadge.title = "Using curated overlay from core/group_maps/maps.json";
      } else {
        modeBadge.className = "exp-badge exp-badge-auto";
        modeBadge.textContent = "⚡ Auto-Layout";
        modeBadge.title = "Auto-synthesized live from wiki categories, contrasts & links";
      }
    }

    const driftBadge = q("expDriftBadge");
    if (driftBadge) {
      if (state.isCurated && state.unplacedSlugs.length > 0) {
        driftBadge.classList.remove("exp-hidden");
        driftBadge.textContent = `+${state.unplacedSlugs.length} new since curated`;
        driftBadge.title = `${state.unplacedSlugs.length} batch concept(s) added after this curated map was authored — shown in the Unplaced in Map tray below`;
      } else if (!state.isCurated && state.totalBatchConcepts > LARGE_BATCH_CAP) {
        driftBadge.classList.remove("exp-hidden");
        driftBadge.textContent = state.showAllLarge
          ? `Showing all ${state.totalBatchConcepts}`
          : `Top ${LARGE_BATCH_CAP} of ${state.totalBatchConcepts} hubs`;
        driftBadge.title = "Click to toggle between Top Hubs and All concepts";
      } else {
        driftBadge.classList.add("exp-hidden");
      }
    }

    const doneCnt = state.entries.filter(x => x.dn).length;
    const stancedCnt = state.entries.filter(x => x.stance.position).length;
    const metaChip = q("expMetaChip");
    if (metaChip) {
      metaChip.textContent = `${state.entries.length} concepts · ${stancedCnt} stanced · ${doneCnt}/${state.entries.length} ✓`;
    }
    const todoCnt = q("expTodoCount");
    if (todoCnt) todoCnt.textContent = `(${state.entries.length - doneCnt})`;
  }

  // =========================================================================
  // STANCE & EDGE HELPERS
  // =========================================================================
  function stanceCounts(slugs) {
    const c = { for: 0, mid: 0, against: 0, none: 0 };
    slugs.forEach(s => {
      const pos = state.bySlug[s]?.stance?.position;
      const m = STANCE_META[pos];
      if (!m) c.none++; else c[m.polarity]++;
    });
    return c;
  }
  function stanceBadgeHtml(pos, compact = false) {
    const m = STANCE_META[pos];
    if (!m) return compact ? "" : `<span class="exp-chip-soft">No stance yet</span>`;
    return `<span class="${compact ? "exp-stance-mini" : "exp-stance-pill"}" style="background:color-mix(in srgb, ${m.color} 17%, transparent);color:${m.color};border:1px solid color-mix(in srgb, ${m.color} 40%, transparent);">${compact ? m.short : m.label}</span>`;
  }
  function nodeFillColor(entry) {
    if (state.showStance && entry.stance.position && STANCE_META[entry.stance.position]) {
      return STANCE_META[entry.stance.position].color;
    }
    return entry.st === "understood" ? "var(--exp-success)"
      : entry.st === "deeply-reviewed" ? "var(--exp-chart-4)"
      : entry.st === "deferred" ? "var(--exp-warning)"
      : entry.st === "read" ? "var(--exp-chart-1)"
      : entry.st === "skimmed" ? "var(--exp-chart-2)" : "var(--exp-card)";
  }

  function evaluatePairCoherence(slugA, slugB, kind) {
    const sA = state.bySlug[slugA]?.stance?.position;
    const sB = state.bySlug[slugB]?.stance?.position;
    const pA = STANCE_META[sA]?.polarity;
    const pB = STANCE_META[sB]?.polarity;
    if (!pA && !pB) return { tone: "muted", text: "No stance recorded on either concept yet — strong pair to evaluate together." };
    if (!pA || !pB) {
      const known = pA ? `${labelOf(slugA)} (${STANCE_META[sA].label})` : `${labelOf(slugB)} (${STANCE_META[sB].label})`;
      const unknown = pA ? labelOf(slugB) : labelOf(slugA);
      return { tone: "info", text: `You have a stance on ${known} while ${unknown} is still unstanced — exploring this tie is a natural next step.` };
    }
    if (kind === "challenge") {
      if ((pA === "against" && pB === "for") || (pA === "for" && pB === "against")) return { tone: "aligned", text: "Aligned: your stances on this challenge and its target point in consistent directions." };
      if (pA === "for" && pB === "for") return { tone: "tension", text: "Productive tension: you favor BOTH this challenge and the position it attacks — worth clarifying how you reconcile them!" };
      if (pA === "against" && pB === "against") return { tone: "info", text: "Both leaned against: you reject both the challenge and its target (perhaps via a third framework)." };
    }
    if (kind === "support") {
      if (pA === pB && (pA === "for" || pA === "against")) return { tone: "aligned", text: "Aligned: your stances on both ends of this supporting link match." };
      if (pA === "for" && pB === "against") return { tone: "tension", text: "Interesting seam: you favor the motivation, yet reject what it typically supports." };
      if (pA === "against" && pB === "for") return { tone: "info", text: "Independent support: you reject this motivation yet still favor the target for other reasons." };
    }
    if (kind === "refine") {
      if (pA === "for" && pB === "against") return { tone: "aligned", text: "Aligned: you favor this reply/refinement against a target you reject." };
      if (pA === "for" && pB === "for") return { tone: "info", text: "Nuanced pairing: you favor both the refinement and the puzzle/framework it adapts." };
    }
    if (kind === "contrast") {
      if ((pA === "for" && pB === "against") || (pA === "against" && pB === "for")) return { tone: "aligned", text: "Clear side chosen across this contrast pair." };
      if (pA === "for" && pB === "for") return { tone: "tension", text: "Synthesis/tension: you lean favorably toward BOTH sides of a classic contrast — worth sharpening how you blend them." };
    }
    return { tone: "info", text: "Nuanced or suspended stance on at least one end of this link." };
  }

  function computeEdgesForSlug(slug) {
    if (!slug || !state.bySlug[slug]) return [];
    const m = state.effectiveMap;
    const edges = [];
    const pairSet = new Set();

    if (m && m.edges && m.edges.length) {
      m.edges.forEach(ed => {
        if ((ed.from === slug || ed.to === slug) && state.bySlug[ed.from] && state.bySlug[ed.to]) {
          edges.push({ ...ed, curated: true });
          pairSet.add([ed.from, ed.to].sort().join("|"));
        }
      });
    }

    const e = state.bySlug[slug];
    // Live Wiki Contrasts (always active when toggle enabled)
    if (state.showContrasts) {
      let added = 0;
      e.contrastTargets.forEach(t => {
        const key = [slug, t].sort().join("|");
        if (!pairSet.has(key) && state.bySlug[t] && added < 6) {
          pairSet.add(key); added++;
          edges.push({
            id: `wc:${slug}->${t}`, from: slug, to: t, kind: "contrast", curated: false,
            title: `Wiki contrast: ${labelOf(slug)} ↔ ${labelOf(t)}`,
            detail: e.ct || `Directly contrasted in ${e.t}'s wiki Key Contrasts.`,
          });
        }
      });
      state.entries.forEach(other => {
        if (other.s !== slug && other.contrastTargets.includes(slug)) {
          const key = [other.s, slug].sort().join("|");
          if (!pairSet.has(key) && added < 8) {
            pairSet.add(key); added++;
            edges.push({
              id: `wc:${other.s}->${slug}`, from: other.s, to: slug, kind: "contrast", curated: false,
              title: `Wiki contrast: ${labelOf(other.s)} ↔ ${labelOf(slug)}`,
              detail: other.ct || `Directly contrasted in ${other.t}'s wiki Key Contrasts.`,
            });
          }
        }
      });
    }

    // For uncurated batches (or unplaced concepts inside a curated batch), also surface live definitional & wiki cross-links!
    if (!state.isCurated || state.unplacedSlugs.includes(slug)) {
      e.defTargets.forEach(t => {
        const key = [slug, t].sort().join("|");
        if (!pairSet.has(key) && state.bySlug[t] && edges.length < 10) {
          pairSet.add(key);
          edges.push({
            id: `wd:${slug}->${t}`, from: slug, to: t, kind: "support", curated: false,
            title: `Definitional link: ${labelOf(slug)} relies on ${labelOf(t)}`,
            detail: `${e.t}'s definition directly invokes ${state.bySlug[t].t}.`,
          });
        }
      });
      e.rawOut.forEach(t => {
        const key = [slug, t].sort().join("|");
        if (!pairSet.has(key) && state.bySlug[t] && edges.length < 10) {
          pairSet.add(key);
          edges.push({
            id: `wl:${slug}->${t}`, from: slug, to: t, kind: "refine", curated: false,
            title: `Wiki link: ${labelOf(slug)} → ${labelOf(t)}`,
            detail: `${e.t} cross-references ${state.bySlug[t].t} in its wiki context.`,
          });
        }
      });
      state.entries.forEach(other => {
        if (other.s !== slug && other.rawOut.includes(slug) && edges.length < 10) {
          const key = [other.s, slug].sort().join("|");
          if (!pairSet.has(key)) {
            pairSet.add(key);
            edges.push({
              id: `wl:${other.s}->${slug}`, from: other.s, to: slug, kind: "refine", curated: false,
              title: `Wiki link: ${labelOf(other.s)} → ${labelOf(slug)}`,
              detail: `${other.t} references ${e.t} in its wiki entry.`,
            });
          }
        }
      });
    }

    return edges;
  }

  function syncInspectorToggleLabel() {
    const ws = q("expWorkspace");
    const btn = q("expInspectorToggleBtn");
    if (!ws || !btn) return;
    ws.classList.toggle("inspector-collapsed", state.inspectorCollapsed);
    btn.classList.toggle("is-collapsed", state.inspectorCollapsed);
    if (state.inspectorCollapsed) {
      let summary = "Map Guide";
      const insp = state.inspector;
      const m = state.effectiveMap;
      if (insp.kind === "entry" && state.bySlug[insp.slug]) summary = labelOf(insp.slug);
      else if (insp.kind === "col") summary = m?.lanes.find(l => l.id === insp.id)?.title || "Column";
      else if (insp.kind === "sec") summary = m?.lanes.find(l => l.id === insp.colId)?.groups.find(g => g.id === insp.secId)?.label || "Section";
      else if (insp.kind === "unplaced") summary = "Unplaced in Map";
      else if (insp.kind === "edge") summary = "Arrow";
      else if (insp.kind === "cell") summary = "Matrix Cell";
      const shortS = summary.length > 20 ? summary.slice(0, 18) + "…" : summary;
      btn.textContent = `⇤ Inspector: ${shortS}`;
    } else {
      btn.textContent = "⇥ Hide Inspector";
    }
  }

  function toggleInspectorCollapsed() {
    state.inspectorCollapsed = !state.inspectorCollapsed;
    syncInspectorToggleLabel();
    if (state.tab === "dialectic") requestAnimationFrame(drawInteractiveArrows);
  }

  function renderPillRowHtml(slug, pinned) {
    const e = state.bySlug[slug];
    if (!e) return "";
    const sm = STANCE_META[e.stance.position];
    const isSel = state.inspector.kind === "entry" && state.inspector.slug === slug;
    const isPin = slug === pinned;
    const stripStyle = (state.showStance && sm) ? `background:${sm.color};` : "";
    const tintStyle = (state.showStance && sm) ? `background:color-mix(in srgb, ${sm.color} 7%, var(--exp-card));` : "";
    return `
      <div class="exp-pill-row${state.spotlightGaps && e.dn ? " gap-dim" : ""}" id="exp-dial-node-${slug}" data-pill-row="${slug}" style="${tintStyle}">
        <div class="exp-pill-stance-strip" style="${stripStyle}"></div>
        <button class="exp-pill-main-btn" data-entry-slug="${slug}" title="${escapeHtml(e.t)}${sm ? ` — My Stance: ${sm.label}` : ""} (Click to select in Inspector)">
          <span class="exp-pill-left">
            ${isSel ? `<span class="exp-sel-caret" title="Selected in Inspector">▸</span>` : `<span class="exp-status-dot exp-st-${e.st}"></span>`}
            <span class="exp-pill-name">${escapeHtml(labelOf(slug))}</span>
          </span>
          <span class="exp-pill-right">
            ${state.showStance && sm ? stanceBadgeHtml(e.stance.position, true) : ""}
            ${e.dn ? `<span class="exp-mono" style="color:var(--exp-success);font-size:11px;">✓</span>` : ""}
          </span>
        </button>
        <button class="exp-pin-btn${isPin ? " active" : ""}" data-pin-slug="${slug}" title="${isPin ? "Unpin subgraph (does not change Inspector)" : "Pin subgraph (does not change Inspector)"}">📌</button>
      </div>`;
  }

  // =========================================================================
  // VIEW 1: CONCEPT / DIALECTICAL MAP (Curated OR Auto-Synthesized)
  // =========================================================================
  function renderDialectic() {
    const host = q("expCanvasHost");
    const m = state.effectiveMap;
    if (!m || !state.entries.length) {
      host.innerHTML = `<div class="exp-box exp-muted" style="padding:24px;text-align:center;">No entries found in this batch yet.</div>`;
      return;
    }

    const pinned = state.pinnedSlug;
    const activeSubgraph = getActiveSubgraphSlug();
    state.visibleEdges = computeEdgesForSlug(activeSubgraph);
    const colCount = Math.max(1, Math.min(4, m.lanes.length));

    host.innerHTML = `
      <div class="exp-map-head-bar">
        <button id="expMapHeaderBtn" class="exp-map-title-btn${state.inspector.kind === "map" ? " is-selected" : ""}" title="Click to select Map Overview in Inspector (does not change pin)">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:14px;font-weight:700;">${escapeHtml(m.guide.title)} <span class="exp-muted" style="font-weight:450;">(${state.isCurated ? "Dialectical Flow" : "Auto Concept Map"})</span></span>
            <span class="exp-info-cue">ⓘ Map Overview</span>
          </div>
          <div class="exp-map-flow-crumbs">
            ${m.lanes.map((l, idx) => `${idx > 0 ? "<span>→</span>" : ""}<span style="color:${l.color};font-weight:600;">${escapeHtml(l.title)}</span>`).join("")}
          </div>
        </button>

        <div id="expPinStatusBox" class="exp-pin-status-box${pinned ? " is-pinned" : ""}"></div>
      </div>

      <div class="exp-legend-strip">
        <div class="exp-legend-group">
          <span style="display:inline-flex;align-items:center;gap:5px;font-weight:600;"><span class="exp-cue-sel-swatch"></span>Selected</span>
          <span style="display:inline-flex;align-items:center;gap:5px;font-weight:600;color:var(--exp-pin);"><span class="exp-cue-pin-swatch"></span>📌 Pinned</span>
          <span class="exp-muted">|</span>
          <span style="display:inline-flex;align-items:center;gap:3px;"><span class="exp-stance-swatch" style="background:var(--exp-st-endorse)"></span>Endorse</span>
          <span style="display:inline-flex;align-items:center;gap:3px;"><span class="exp-stance-swatch" style="background:var(--exp-st-lean-for)"></span>Lean+</span>
          <span style="display:inline-flex;align-items:center;gap:3px;"><span class="exp-stance-swatch" style="background:var(--exp-st-nuanced)"></span>Nuanced</span>
          <span style="display:inline-flex;align-items:center;gap:3px;"><span class="exp-stance-swatch" style="background:var(--exp-st-lean-against)"></span>Lean−</span>
          <span style="display:inline-flex;align-items:center;gap:3px;"><span class="exp-stance-swatch" style="background:var(--exp-st-reject)"></span>Reject</span>
        </div>
        <div class="exp-legend-group">
          <strong class="exp-muted">Arrows:</strong>
          ${state.isCurated ? `<span style="color:var(--exp-error);font-weight:600;">⚡ Challenges</span>` : ""}
          <span style="color:var(--exp-success);font-weight:600;">↑ ${state.isCurated ? "Supports" : "Definitional"}</span>
          <span style="color:var(--exp-chart-1);font-weight:600;">↩ ${state.isCurated ? "Replies" : "Wiki Link"}</span>
          <span style="color:var(--exp-warning);font-weight:600;">⇄ Contrasts</span>
        </div>
      </div>

      <div id="expDialecticStage" class="exp-dial-stage">
        <svg id="expDialecticSvg" class="exp-dial-svg"></svg>
        <div class="exp-lanes-grid" style="--exp-cols:${colCount};">
          ${m.lanes.map(lane => {
            const colSlugs = lane.groups.flatMap(g => g.slugs).filter(s => state.bySlug[s]);
            const doneCnt = colSlugs.filter(s => state.bySlug[s].dn).length;
            const sc = stanceCounts(colSlugs);
            const tot = colSlugs.length || 1;
            const colSel = state.inspector.kind === "col" && state.inspector.id === lane.id;
            return `
              <div class="exp-lane-card">
                <button class="exp-col-head-btn${colSel ? " is-selected" : ""}" data-col-id="${escapeHtml(lane.id)}" title="Select Column Guide in Inspector">
                  <div class="exp-col-title-row">
                    <h3 class="exp-col-title" style="color:${lane.color};">${escapeHtml(lane.title)}</h3>
                    <span class="exp-info-cue">ⓘ</span>
                  </div>
                  <div class="exp-col-sub">${escapeHtml(lane.subtitle)}</div>
                  ${state.showStance ? `
                    <div class="exp-stance-bar-track" title="Stance breakdown: ${sc.for} For · ${sc.mid} Nuanced/Susp · ${sc.against} Against · ${sc.none} Unstanced">
                      <div class="exp-stance-bar-seg" style="width:${(sc.for / tot) * 100}%;background:var(--exp-st-endorse);"></div>
                      <div class="exp-stance-bar-seg" style="width:${(sc.mid / tot) * 100}%;background:var(--exp-st-nuanced);"></div>
                      <div class="exp-stance-bar-seg" style="width:${(sc.against / tot) * 100}%;background:var(--exp-st-reject);"></div>
                    </div>
                    <div class="exp-col-stats-row exp-mono">
                      <span>${sc.for ? `<span style="color:var(--exp-st-endorse)">${sc.for}+</span>` : ""}${sc.mid ? ` <span style="color:var(--exp-st-nuanced)">${sc.mid}~</span>` : ""}${sc.against ? ` <span style="color:var(--exp-st-reject)">${sc.against}−</span>` : ""}${!sc.for && !sc.mid && !sc.against ? "unstanced" : ""}</span>
                      <span>${doneCnt}/${colSlugs.length} ✓</span>
                    </div>
                  ` : `
                    <div class="exp-stance-bar-track"><div class="exp-stance-bar-seg" style="width:${(doneCnt / tot) * 100}%;background:${lane.color};"></div></div>
                    <div class="exp-col-stats-row exp-mono"><span>Progress</span><span>${doneCnt}/${colSlugs.length} ✓</span></div>
                  `}
                </button>

                ${lane.groups.map(sec => {
                  const secSlugs = sec.slugs.filter(s => state.bySlug[s]);
                  if (!secSlugs.length) return "";
                  const secSel = state.inspector.kind === "sec" && state.inspector.secId === sec.id;
                  return `
                    <div class="exp-sec-nest${secSel ? " is-selected" : ""}" style="--sec-accent:${lane.color};">
                      <button class="exp-sec-head-btn" data-col-id="${escapeHtml(lane.id)}" data-sec-id="${escapeHtml(sec.id)}" title="Select Section Guide in Inspector">
                        <span class="exp-sec-head-left">
                          <span style="color:${lane.color};font-size:10px;">▾</span>
                          <span>${escapeHtml(sec.label)}</span>
                          <span class="exp-sec-count">(${secSlugs.length})</span>
                        </span>
                        <span style="font-weight:450;opacity:0.75;">ⓘ</span>
                      </button>
                      <div class="exp-pill-stack">
                        ${secSlugs.map(slug => renderPillRowHtml(slug, pinned)).join("")}
                      </div>
                    </div>`;
                }).join("")}
              </div>`;
          }).join("")}
        </div>

        ${state.isCurated && state.unplacedSlugs.length > 0 ? `
          <div class="exp-unplaced-tray${state.inspector.kind === "unplaced" ? " is-selected" : ""}">
            <button id="expUnplacedHeadBtn" class="exp-sec-head-btn" style="margin-bottom:2px;border-bottom-color:color-mix(in srgb, var(--exp-warning) 35%, transparent);" title="Inspect unplaced batch additions">
              <span class="exp-sec-head-left">
                <span style="color:var(--exp-warning);">✦</span>
                <span>Unplaced in Curated Map — Added Later to Batch</span>
                <span class="exp-sec-count">(${state.unplacedSlugs.length})</span>
              </span>
              <span class="exp-muted" style="font-size:11px;font-weight:500;">Live links active · refresh core/group_maps/maps.json on demand ⓘ</span>
            </button>
            <div class="exp-unplaced-grid">
              ${state.unplacedSlugs.map(slug => renderPillRowHtml(slug, pinned)).join("")}
            </div>
          </div>` : ""}
      </div>

      <div class="exp-foot-note">
        <span><strong>Hybrid controls:</strong> Hover cards to preview links when unpinned · Click <strong>📌</strong> to lock subgraph (orthogonal to Inspector) · Click any card/section/column/arrow to inspect · <kbd class="exp-mono">I</kbd> toggle Inspector · <kbd class="exp-mono">Esc</kbd> unpin.</span>
        <span class="exp-mono">${escapeHtml(m.guideDoc || "")}</span>
      </div>`;

    const hdrBtn = q("expMapHeaderBtn");
    if (hdrBtn) hdrBtn.onclick = () => { state.selectedEdgeId = null; state.inspector = { kind: "map" }; renderAll(); };
    const unpBtn = q("expUnplacedHeadBtn");
    if (unpBtn) unpBtn.onclick = () => { state.selectedEdgeId = null; state.inspector = { kind: "unplaced" }; renderAll(); };

    host.querySelectorAll(".exp-col-head-btn").forEach(b => {
      b.onclick = () => { state.selectedEdgeId = null; state.inspector = { kind: "col", id: b.dataset.colId }; renderAll(); };
    });
    host.querySelectorAll(".exp-sec-head-btn[data-sec-id]").forEach(b => {
      b.onclick = () => { state.selectedEdgeId = null; state.inspector = { kind: "sec", colId: b.dataset.colId, secId: b.dataset.secId }; renderAll(); };
    });
    host.querySelectorAll("[data-entry-slug]").forEach(b => {
      b.onclick = () => { state.selectedEdgeId = null; state.inspector = { kind: "entry", slug: b.dataset.entrySlug }; renderAll(); };
    });
    host.querySelectorAll("[data-pin-slug]").forEach(b => {
      b.onclick = (ev) => {
        ev.stopPropagation();
        const slug = b.dataset.pinSlug;
        state.hoverSlug = null;
        state.pinnedSlug = (state.pinnedSlug === slug) ? null : slug;
        updateDialecticDynamicState();
        syncInspectorPinButtonOnly();
      };
    });

    if (hoverLeaveTimer) { clearTimeout(hoverLeaveTimer); hoverLeaveTimer = null; }
    host.querySelectorAll("[data-pill-row]").forEach(row => {
      row.onmouseenter = () => {
        if (state.pinnedSlug) return;
        if (hoverLeaveTimer) { clearTimeout(hoverLeaveTimer); hoverLeaveTimer = null; }
        const slug = row.dataset.pillRow;
        if (state.hoverSlug !== slug) {
          state.hoverSlug = slug;
          updateDialecticDynamicState();
        }
      };
      row.onmouseleave = () => {
        if (state.pinnedSlug) return;
        const leavingSlug = row.dataset.pillRow;
        if (hoverLeaveTimer) clearTimeout(hoverLeaveTimer);
        hoverLeaveTimer = setTimeout(() => {
          hoverLeaveTimer = null;
          if (!state.pinnedSlug && state.hoverSlug === leavingSlug) {
            state.hoverSlug = null;
            updateDialecticDynamicState();
          }
        }, 75);
      };
    });

    updateDialecticDynamicState();
  }

  function updatePinStatusBox() {
    const box = q("expPinStatusBox");
    if (!box) return;
    const pinned = state.pinnedSlug;
    const hovered = !pinned ? state.hoverSlug : null;
    box.classList.toggle("is-pinned", !!pinned);
    if (pinned && state.bySlug[pinned]) {
      box.innerHTML = `
        <span style="font-size:13px;flex-shrink:0;">📌</span>
        <div style="flex:1;min-width:0;">
          <div class="exp-pin-line1" style="color:var(--exp-pin);">Pinned: ${escapeHtml(labelOf(pinned))}</div>
          <div class="exp-pin-line2">${state.visibleEdges.length} arrows locked · hover paused</div>
        </div>
        <button id="expUnpinTopBtn" class="exp-btn-outline" style="padding:3px 8px;font-size:11.5px;border-color:var(--exp-pin);color:var(--exp-pin);flex-shrink:0;">Unpin ×</button>`;
      const u = q("expUnpinTopBtn");
      if (u) u.onclick = unpinOnly;
    } else if (hovered && state.bySlug[hovered]) {
      box.innerHTML = `
        <span style="font-size:13px;opacity:0.75;flex-shrink:0;">👀</span>
        <div style="flex:1;min-width:0;">
          <div class="exp-pin-line1">Previewing: ${escapeHtml(labelOf(hovered))}</div>
          <div class="exp-pin-line2">${state.visibleEdges.length} arrows · click 📌 to lock</div>
        </div>`;
    } else {
      box.innerHTML = `
        <span style="font-size:13px;opacity:0.65;flex-shrink:0;">📌</span>
        <div style="flex:1;min-width:0;">
          <div class="exp-pin-line1">Dynamic hover active</div>
          <div class="exp-pin-line2">Hover cards to preview · 📌 to lock</div>
        </div>`;
    }
  }

  function updateDialecticDynamicState() {
    const pinned = state.pinnedSlug;
    const activeSubgraph = getActiveSubgraphSlug();
    state.visibleEdges = computeEdgesForSlug(activeSubgraph);

    const relMap = new Map();
    if (activeSubgraph) {
      state.visibleEdges.forEach(ed => {
        const other = ed.from === activeSubgraph ? ed.to : ed.from;
        if (!relMap.has(other) || ed.curated) relMap.set(other, ed.kind);
      });
    }
    const activeEdge = state.visibleEdges.find(ed => ed.id === state.selectedEdgeId) || null;
    const selectedEntrySlug = state.inspector.kind === "entry" ? state.inspector.slug : null;

    const stage = q("expDialecticStage");
    if (stage) {
      stage.querySelectorAll("[data-pill-row]").forEach(row => {
        const slug = row.dataset.pillRow;
        row.classList.remove("is-selected", "is-pinned-root", "is-hover-root", "is-edge-endpoint", "is-challenge", "is-support", "is-refine", "is-contrast", "is-dim");

        if (slug === selectedEntrySlug) row.classList.add("is-selected");
        if (slug === pinned) row.classList.add("is-pinned-root");
        else if (!pinned && slug === state.hoverSlug) row.classList.add("is-hover-root");

        if (activeEdge && (activeEdge.from === slug || activeEdge.to === slug)) {
          row.classList.add("is-edge-endpoint");
        } else if (activeSubgraph && slug !== activeSubgraph) {
          const rel = relMap.get(slug);
          if (rel) row.classList.add(`is-${rel}`);
          else if (slug !== selectedEntrySlug) row.classList.add("is-dim");
        }

        const pinBtn = row.querySelector("[data-pin-slug]");
        if (pinBtn) {
          pinBtn.classList.toggle("active", slug === pinned);
          pinBtn.title = slug === pinned ? "Unpin subgraph (does not change Inspector)" : "Pin subgraph (does not change Inspector)";
        }
      });
    }

    updatePinStatusBox();
    if (arrowRafId) cancelAnimationFrame(arrowRafId);
    arrowRafId = requestAnimationFrame(() => {
      arrowRafId = null;
      drawInteractiveArrows();
    });
  }

  function syncInspectorPinButtonOnly() {
    const btn = q("expTogglePinFromInsp");
    if (!btn || state.inspector.kind !== "entry") return;
    const isPinned = state.pinnedSlug === state.inspector.slug;
    btn.className = isPinned ? "exp-btn-outline" : "exp-btn-pin";
    btn.style.flex = "1";
    btn.textContent = isPinned ? "📌 Unpin Subgraph" : "📌 Pin Subgraph";
  }

  function unpinOnly() {
    state.pinnedSlug = null;
    state.hoverSlug = null;
    if (state.tab === "dialectic") {
      updateDialecticDynamicState();
      syncInspectorPinButtonOnly();
    } else {
      renderActiveView();
    }
  }

  function drawInteractiveArrows() {
    const svg = q("expDialecticSvg");
    const stage = q("expDialecticStage");
    if (!svg || !stage) return;
    const edges = state.visibleEdges;
    if (!edges.length) { svg.innerHTML = ""; return; }

    const stageRect = stage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;
    svg.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);
    const metaByKind = {
      challenge: { col: "var(--exp-error)",   glyph: "⚡", dash: "" },
      support:   { col: "var(--exp-success)", glyph: "↑",  dash: "" },
      refine:    { col: "var(--exp-chart-1)", glyph: "↩",  dash: "" },
      contrast:  { col: "var(--exp-warning)", glyph: "⇄",  dash: 'stroke-dasharray="6 4"' },
    };

    const defs = `<defs>${Object.entries(metaByKind).map(([k, m]) => `
      <marker id="exp-arr-${k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 0 1.2 L 9.5 5 L 0 8.8 z" fill="${m.col}" />
      </marker>`).join("")}</defs>`;

    const usedBadges = [];
    const hasSelected = !!state.selectedEdgeId;
    const isInteractive = !!state.pinnedSlug;

    const sideGroups = new Map();
    edges.forEach((ed, idx) => {
      const elA = q(`exp-dial-node-${ed.from}`);
      const elB = q(`exp-dial-node-${ed.to}`);
      if (!elA || !elB) return;
      const rA = elA.getBoundingClientRect(), rB = elB.getBoundingClientRect();
      const dir = Math.abs(rA.left - rB.left) <= 130 ? "same" : (rA.left < rB.left ? "R" : "L");
      const key = `${ed.from}:${dir}`;
      if (!sideGroups.has(key)) sideGroups.set(key, []);
      sideGroups.get(key).push(idx);
    });

    const parts = edges.map((ed, idx) => {
      const elA = q(`exp-dial-node-${ed.from}`);
      const elB = q(`exp-dial-node-${ed.to}`);
      if (!elA || !elB) return "";
      const rA = elA.getBoundingClientRect(), rB = elB.getBoundingClientRect();
      const ax = rA.left - stageRect.left + rA.width / 2, ay = rA.top - stageRect.top + rA.height / 2;
      const bx = rB.left - stageRect.left + rB.width / 2, by = rB.top - stageRect.top + rB.height / 2;
      const sameCol = Math.abs(ax - bx) <= 130;
      const dir = sameCol ? "same" : (ax < bx ? "R" : "L");
      const siblings = sideGroups.get(`${ed.from}:${dir}`) || [idx];
      const sibPos = siblings.indexOf(idx);
      const fanShift = siblings.length > 1 ? (sibPos - (siblings.length - 1) / 2) : 0;

      let x1, y1, x2, y2, pathD, mx, my;
      if (sameCol) {
        x1 = rA.right - stageRect.left; y1 = ay + fanShift * 5; x2 = rB.right - stageRect.left; y2 = by;
        const cx = Math.max(x1, x2) + 34 + sibPos * 16, cy = (y1 + y2) / 2;
        pathD = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
        mx = 0.25 * x1 + 0.5 * cx + 0.25 * x2; my = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
      } else {
        x1 = ax < bx ? (rA.right - stageRect.left) : (rA.left - stageRect.left);
        y1 = ay + fanShift * 6;
        x2 = ax < bx ? (rB.left - stageRect.left) : (rB.right - stageRect.left);
        y2 = by;
        const dx = (x2 - x1) * 0.45;
        const c1x = x1 + dx + fanShift * 14, c2x = x2 - dx - fanShift * 10;
        pathD = `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`;
        mx = 0.125 * x1 + 0.375 * c1x + 0.375 * c2x + 0.125 * x2;
        my = 0.125 * y1 + 0.375 * y1 + 0.375 * y2 + 0.125 * y2;
      }
      for (let tries = 0; tries < 8; tries++) {
        if (!usedBadges.some(b => Math.hypot(b.x - mx, b.y - my) < 25)) break;
        my += (tries % 2 === 0 ? 1 : -1) * 20;
        mx += (tries % 3 === 0 ? 1 : -1) * 8;
      }
      usedBadges.push({ x: mx, y: my });
      const m = metaByKind[ed.kind] || metaByKind.contrast;
      const isSel = ed.id === state.selectedEdgeId;
      const strokeW = isSel ? 3.5 : (ed.curated ? 2.2 : 1.6);
      const op = hasSelected ? (isSel ? 1 : 0.28) : (ed.curated ? 0.88 : 0.65);
      const badgeR = isSel ? 12 : 9.5;
      return `<g data-edge-id="${escapeHtml(ed.id)}">
        ${isInteractive ? `<path class="exp-edge-hit" d="${pathD}" fill="none" stroke="transparent" stroke-width="16"><title>${escapeHtml(labelOf(ed.from))} → ${escapeHtml(labelOf(ed.to))}: ${escapeHtml(ed.title)}</title></path>` : ""}
        ${isSel ? `<path class="exp-edge-vis" d="${pathD}" fill="none" stroke="${m.col}" stroke-width="7" stroke-opacity="0.22" />` : ""}
        <path class="exp-edge-vis" d="${pathD}" fill="none" stroke="${m.col}" stroke-width="${strokeW}" stroke-opacity="${op}" ${m.dash} marker-end="url(#exp-arr-${ed.kind})" />
        <g class="${isInteractive ? "exp-edge-badge" : ""}" style="${isInteractive ? "" : "pointer-events:none;"}" opacity="${hasSelected ? (isSel ? 1 : 0.4) : 0.96}">
          <title>${escapeHtml(labelOf(ed.from))} → ${escapeHtml(labelOf(ed.to))}: ${escapeHtml(ed.title)}</title>
          <circle cx="${mx}" cy="${my}" r="${badgeR}" fill="${isSel ? m.col : "var(--exp-card)"}" stroke="${m.col}" stroke-width="${isSel ? 2.4 : 1.7}" />
          <text x="${mx}" y="${my + 3.8}" text-anchor="middle" font-size="${isSel ? 12 : 10.5}" font-weight="700" fill="${isSel ? "var(--exp-bg)" : m.col}">${m.glyph}</text>
        </g>
      </g>`;
    }).join("");

    svg.innerHTML = defs + parts;
    if (isInteractive) {
      svg.querySelectorAll("[data-edge-id]").forEach(g => {
        g.onclick = (ev) => {
          ev.stopPropagation();
          const edge = state.visibleEdges.find(x => x.id === g.getAttribute("data-edge-id"));
          if (!edge) return;
          state.selectedEdgeId = edge.id;
          state.inspector = { kind: "edge", edge };
          if (state.inspectorCollapsed) { state.inspectorCollapsed = false; syncInspectorToggleLabel(); }
          renderAll();
        };
      });
    }
  }

  // =========================================================================
  // VIEW 2: 2D POSITION COMPASS (Curated OR Live Stance × Centrality)
  // =========================================================================
  function renderCompass() {
    const host = q("expCanvasHost");
    const c = state.effectiveMap?.compass;
    if (!c) {
      host.innerHTML = `<div class="exp-box exp-muted" style="padding:24px;text-align:center;">No concepts to plot.</div>`;
      return;
    }
    const W = 980, H = 610, padL = 68, padR = 46, padT = 48, padB = 56;
    const px = x => padL + (x / 100) * (W - padL - padR);
    const py = y => H - padB - (y / 100) * (H - padT - padB);
    const midX = px(50), midY = py(50);
    const selSlug = state.inspector.kind === "entry" ? state.inspector.slug : null;

    host.innerHTML = `
      <div class="exp-sub-banner">
        <div><strong>2D Position Compass:</strong> <span class="exp-muted">${escapeHtml(c.subtitle)}</span></div>
        <label class="exp-ctrl-toggle"><input id="expChkP" type="checkbox" ${state.showPressures ? "checked" : ""} style="accent-color:var(--exp-primary);" /><span>Pressure Vectors</span></label>
      </div>
      <div style="overflow-x:auto;">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:740px;height:auto;border-radius:10px;border:1px solid var(--exp-border);background:var(--exp-bg);display:block;">
          <defs>
            <marker id="expArrowErrC" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--exp-error)" fill-opacity="0.75" />
            </marker>
          </defs>
          <rect x="${padL}" y="${padT}" width="${midX - padL}" height="${midY - padT}" fill="var(--exp-warning)" fill-opacity="0.045" />
          <rect x="${midX}" y="${padT}" width="${W - padR - midX}" height="${midY - padT}" fill="var(--exp-chart-2)" fill-opacity="0.05" />
          <rect x="${padL}" y="${midY}" width="${midX - padL}" height="${H - padB - midY}" fill="var(--exp-chart-4)" fill-opacity="0.045" />
          <rect x="${midX}" y="${midY}" width="${W - padR - midX}" height="${H - padB - midY}" fill="var(--exp-chart-1)" fill-opacity="0.035" />

          <text x="${padL + 12}" y="${padT + 20}" fill="var(--exp-muted)" font-size="11.5" font-weight="650">${escapeHtml(c.quadrants[0])}</text>
          <text x="${W - padR - 12}" y="${padT + 20}" text-anchor="end" fill="var(--exp-muted)" font-size="11.5" font-weight="650">${escapeHtml(c.quadrants[1])}</text>
          <text x="${padL + 12}" y="${H - padB - 12}" fill="var(--exp-muted)" font-size="11.5" font-weight="650">${escapeHtml(c.quadrants[2])}</text>
          <text x="${W - padR - 12}" y="${H - padB - 12}" text-anchor="end" fill="var(--exp-muted)" font-size="11.5" font-weight="650">${escapeHtml(c.quadrants[3])}</text>

          <line x1="${padL}" y1="${midY}" x2="${W - padR}" y2="${midY}" stroke="var(--exp-border)" stroke-width="1.5" stroke-dasharray="5 5" />
          <line x1="${midX}" y1="${padT}" x2="${midX}" y2="${H - padB}" stroke="var(--exp-border)" stroke-width="1.5" stroke-dasharray="5 5" />
          <rect x="${padL}" y="${padT}" width="${W - padL - padR}" height="${H - padT - padB}" fill="none" stroke="var(--exp-border)" />

          <text x="${padL}" y="${H - 18}" fill="var(--exp-chart-2)" font-size="12" font-weight="650">${escapeHtml(c.xLeft)}</text>
          <text x="${midX}" y="${H - 18}" text-anchor="middle" fill="var(--exp-muted)" font-size="12">${escapeHtml(c.xMid)}</text>
          <text x="${W - padR}" y="${H - 18}" text-anchor="end" fill="var(--exp-chart-4)" font-size="12" font-weight="650">${escapeHtml(c.xRight)}</text>
          <text x="${midX}" y="26" text-anchor="middle" fill="var(--exp-fg)" font-size="12" font-weight="650">${escapeHtml(c.yTop)}</text>
          <text x="18" y="${midY}" text-anchor="middle" fill="var(--exp-muted)" font-size="12" transform="rotate(-90 18 ${midY})">${escapeHtml(c.yLabel)}</text>

          ${state.showPressures ? (c.pressures || []).filter(p => state.bySlug[p.slug]).map(p => {
            const x1 = px(p.x1), y1 = py(p.y1), x2 = px(p.x2), y2 = py(p.y2);
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 12;
            const isSel = selSlug === p.slug;
            return `<g style="cursor:pointer;" data-cslug="${p.slug}">
              <path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="var(--exp-error)" stroke-width="${isSel ? 2.8 : 1.6}" stroke-opacity="${isSel ? 0.95 : 0.42}" stroke-dasharray="6 4" marker-end="url(#expArrowErrC)" />
              ${state.isCurated ? `
                <rect x="${mx - 64}" y="${my - 11}" width="128" height="20" rx="10" fill="var(--exp-card)" stroke="var(--exp-error)" stroke-opacity="${isSel ? 1 : 0.55}" stroke-width="${isSel ? 1.8 : 1}" />
                <text x="${mx}" y="${my + 3}" text-anchor="middle" fill="var(--exp-error)" font-size="11.5" font-weight="600">⚡ ${escapeHtml(labelOf(p.slug).slice(0, 17))}</text>` : ""}
            </g>`;
          }).join("") : ""}

          ${c.nodes.filter(n => state.bySlug[n.slug]).map(n => {
            const cx = px(n.x), cy = py(n.y), e = state.bySlug[n.slug];
            const isSel = selSlug === n.slug;
            const dim = state.spotlightGaps && e.dn ? 0.22 : 1;
            const fill = nodeFillColor(e);
            return `<g style="cursor:pointer;" data-cslug="${n.slug}" opacity="${dim}">
              ${isSel ? `<circle cx="${cx}" cy="${cy}" r="14" fill="var(--exp-primary)" fill-opacity="0.24" />` : ""}
              <circle cx="${cx}" cy="${cy}" r="${isSel ? 9 : 7.5}" fill="${fill}" stroke="${isSel ? "var(--exp-primary)" : n.col}" stroke-width="${isSel ? 2.8 : 2}" />
              ${e.dn ? `<text x="${cx}" y="${cy + 3.5}" text-anchor="middle" fill="var(--exp-bg)" font-size="9.5" font-weight="700">✓</text>` : ""}
              <text x="${cx}" y="${cy - 11}" text-anchor="middle" fill="var(--exp-fg)" font-size="11.5" font-weight="${isSel ? 700 : 550}">${escapeHtml(labelOf(n.slug).slice(0, 26))}</text>
            </g>`;
          }).join("")}
        </svg>
      </div>
      <div class="exp-foot-note">
        <span>${escapeHtml(c.tip)}</span>
        <span>Circle fill = ${state.showStance ? "My Stance" : "Review status"} · Ring = cluster · ⚡ = Pressure / contrast vector</span>
      </div>`;

    const chk = q("expChkP");
    if (chk) chk.onchange = (ev) => { state.showPressures = ev.target.checked; renderCompass(); };
    host.querySelectorAll("[data-cslug]").forEach(el => {
      el.onclick = () => { state.inspector = { kind: "entry", slug: el.dataset.cslug }; renderAll(); };
    });
  }

  // =========================================================================
  // VIEW 3: TAXONOMY & DECISION TREE (Curated OR Live Branch -> Subbranch)
  // =========================================================================
  function renderTree() {
    const host = q("expCanvasHost");
    const t = state.effectiveMap?.tree;
    if (!t) {
      host.innerHTML = `<div class="exp-box exp-muted" style="padding:24px;text-align:center;">No concepts to display.</div>`;
      return;
    }
    const selSlug = state.inspector.kind === "entry" ? state.inspector.slug : null;

    const chipHtml = (slug) => {
      const e = state.bySlug[slug];
      if (!e) return "";
      const sm = STANCE_META[e.stance.position];
      const borderL = (state.showStance && sm) ? `border-left:4px solid ${sm.color};` : "";
      return `<button data-tslug="${slug}" class="exp-tree-chip${selSlug === slug ? " is-selected" : ""}${state.spotlightGaps && e.dn ? " gap-dim" : ""}" style="${borderL}">
        <span class="exp-status-dot exp-st-${e.st}"></span>
        <span>${escapeHtml(labelOf(slug))}</span>
        ${state.showStance && sm ? stanceBadgeHtml(e.stance.position, true) : ""}
        ${e.dn ? `<span style="color:var(--exp-success);">✓</span>` : ""}
      </button>`;
    };

    const renderBranch = (node, id) => {
      const col = state.collapsedTree.has(id);
      const hasKids = !!(node.children && node.children.length);
      return `
        <div class="exp-tree-branch">
          <div class="exp-tree-card">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                ${hasKids ? `<button data-toggle="${id}" class="exp-btn-outline" style="padding:1px 7px;">${col ? "+" : "−"}</button>` : `<span style="width:9px;height:9px;border-radius:999px;background:${node.color};display:inline-block;"></span>`}
                <span style="font-size:12.5px;font-weight:650;color:${node.color};">${escapeHtml(node.branchLabel)}</span>
                ${node.slug ? chipHtml(node.slug) : ""}
              </div>
              ${node.pressure?.length ? `
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <span class="exp-muted" style="font-size:11.5px;">Fork pressure:</span>
                  ${node.pressure.filter(p => state.bySlug[p]).map(ps => `
                    <button data-tslug="${ps}" style="padding:2px 8px;border-radius:999px;font-size:11.5px;border:1px solid color-mix(in srgb, var(--exp-error) 45%, transparent);background:color-mix(in srgb, var(--exp-error) 10%, transparent);color:var(--exp-error);">⚡ ${escapeHtml(labelOf(ps))}</button>
                  `).join("")}
                </div>` : ""}
            </div>
            ${node.nodes ? `<div class="exp-tree-chips">${node.nodes.map(chipHtml).join("")}</div>` : ""}
            ${hasKids && !col ? node.children.map((c, idx) => renderBranch(c, `${id}.${idx}`)).join("") : ""}
          </div>
        </div>`;
    };

    host.innerHTML = `
      <div class="exp-sub-banner">
        <div><strong>${state.isCurated ? "Taxonomy & Decision Tree" : "Branch & Subbranch Taxonomy (Auto)"}:</strong> <span class="exp-muted">${state.isCurated ? 'Follow the "If you accept X…" branching forks with pressure points & live stance badges.' : "Live philosophical hierarchy derived from wiki categories & personal stances."}</span></div>
        <button id="expExpandAllBtn" class="exp-btn-outline">Expand All</button>
      </div>
      <div class="exp-box" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <span class="exp-muted" style="font-size:11.5px;font-weight:700;text-transform:uppercase;">${state.isCurated ? "Root Question" : "Batch Scope"}</span>
        ${t.rootSlug ? chipHtml(t.rootSlug) : ""}
        <span class="exp-muted" style="font-style:italic;font-size:12.5px;">"${escapeHtml(t.question)}"</span>
      </div>
      ${t.children.map((c, idx) => renderBranch(c, `${idx}`)).join("")}`;

    const expBtn = q("expExpandAllBtn");
    if (expBtn) expBtn.onclick = () => { state.collapsedTree.clear(); renderTree(); };
    host.querySelectorAll("[data-tslug]").forEach(b => { b.onclick = () => { state.inspector = { kind: "entry", slug: b.dataset.tslug }; renderAll(); }; });
    host.querySelectorAll("[data-toggle]").forEach(b => {
      b.onclick = () => {
        const id = b.dataset.toggle;
        state.collapsedTree.has(id) ? state.collapsedTree.delete(id) : state.collapsedTree.add(id);
        renderTree();
      };
    });
  }

  // =========================================================================
  // VIEW 4: CONTRAST & CHALLENGE MATRIX
  // =========================================================================
  function renderMatrix() {
    const host = q("expCanvasHost");
    const m = state.effectiveMap;
    const canScorecard = !!(m && m.scorecard);
    if (!canScorecard) state.matrixMode = "auto";

    const bannerHtml = `
      <div class="exp-sub-banner">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <strong>Matrix View:</strong>
          <div class="exp-seg">
            ${canScorecard ? `<button id="expMScore" class="${state.matrixMode === "scorecard" ? "active" : ""}">4A. Positions × Challenges Scorecard</button>` : ""}
            <button id="expMAuto" class="${state.matrixMode === "auto" ? "active" : ""}">4B. Live Auto Wiki-Link Matrix</button>
          </div>
        </div>
        <span class="exp-muted">${state.matrixMode === "scorecard" ? "Click any cell to inspect the dialectical move & your stance on both ends." : "Zero curation — live from wiki_bundle.json (Definitional / Contrast / Context)."}</span>
      </div>`;

    if (state.matrixMode === "scorecard" && canScorecard) {
      const sc = m.scorecard;
      const sm = { V: ["Vulnerable", "var(--exp-error)"], E: ["Explains Away", "var(--exp-chart-1)"], D: ["Dissolves", "var(--exp-warning)"], M: ["Embraces", "var(--exp-success)"], N: ["Indirect", "var(--exp-muted)"] };
      const cols = sc.cols.filter(a => state.bySlug[a]);
      host.innerHTML = bannerHtml + `
        <div style="overflow-x:auto;">
          <table class="exp-mtx">
            <thead>
              <tr>
                <th style="text-align:left;min-width:195px;" class="exp-muted">${escapeHtml(sc.rowHeader)}</th>
                ${cols.map(a => {
                  const ae = state.bySlug[a];
                  return `<th style="text-align:center;min-width:110px;">
                    <button data-mslug="${a}" style="display:inline-flex;flex-direction:column;align-items:center;gap:3px;font-weight:650;line-height:1.2;">
                      <span>${escapeHtml(labelOf(a))}</span>
                      ${state.showStance && ae.stance.position ? stanceBadgeHtml(ae.stance.position, true) : `<span class="exp-status-dot exp-st-${ae.st}"></span>`}
                    </button>
                  </th>`;
                }).join("")}
              </tr>
            </thead>
            <tbody>
              ${sc.rows.filter(r => state.bySlug[r.slug]).map(r => {
                const e = state.bySlug[r.slug];
                const stMeta = STANCE_META[e.stance.position];
                const isRowSel = state.inspector.kind === "entry" && state.inspector.slug === r.slug;
                return `<tr class="${state.spotlightGaps && e.dn ? "gap-dim" : ""}">
                  <td style="${state.showStance && stMeta ? `border-left:4px solid ${stMeta.color};` : ""}">
                    <button data-mslug="${r.slug}" style="display:inline-flex;align-items:center;gap:6px;font-weight:${isRowSel ? 700 : 550};color:${isRowSel ? "var(--exp-primary)" : "inherit"};">
                      <span class="exp-status-dot exp-st-${e.st}"></span>
                      <span>${escapeHtml(labelOf(r.slug))}</span>
                      ${state.showStance && stMeta ? stanceBadgeHtml(e.stance.position, true) : ""}
                      ${e.dn ? `<span style="color:var(--exp-success);">✓</span>` : ""}
                    </button>
                  </td>
                  ${cols.map(a => {
                    const cell = r.cells[a] || ["N", "No direct interaction recorded."];
                    const [code] = cell;
                    const [lbl, col] = sm[code];
                    const isSel = state.selectedCell && state.selectedCell.rowSlug === r.slug && state.selectedCell.colSlug === a;
                    return `<td style="padding:4px;"><button data-cell="${r.slug}|${a}" class="exp-matrix-cell"
                      style="background:color-mix(in srgb, ${col} ${code === "N" ? 7 : 16}%, transparent);color:${col};border:${isSel ? "2px solid var(--exp-primary)" : `1px solid color-mix(in srgb, ${col} 35%, transparent)`};">${lbl}</button></td>`;
                  }).join("")}
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>`;

      const ms = q("expMScore"); if (ms) ms.onclick = () => { state.matrixMode = "scorecard"; renderMatrix(); };
      const ma = q("expMAuto"); if (ma) ma.onclick = () => { state.matrixMode = "auto"; state.selectedCell = null; renderMatrix(); };
      host.querySelectorAll("[data-mslug]").forEach(b => { b.onclick = () => { state.selectedCell = null; state.inspector = { kind: "entry", slug: b.dataset.mslug }; renderAll(); }; });
      host.querySelectorAll("[data-cell]").forEach(b => {
        b.onclick = () => {
          const [rowSlug, colSlug] = b.dataset.cell.split("|");
          const row = sc.rows.find(x => x.slug === rowSlug);
          const [code, note] = row.cells[colSlug];
          state.selectedCell = { rowSlug, colSlug, code, note };
          state.inspector = { kind: "cell", cell: state.selectedCell };
          renderAll();
        };
      });
      return;
    }

    const topN = [...state.entries].sort((a, b) => (b.inD + b.o.length) - (a.inD + a.o.length)).slice(0, 22);
    if (m && m.lanes) {
      const laneOrd = {};
      m.lanes.forEach((l, li) => l.groups.forEach(g => g.slugs.forEach(s => { laneOrd[s] = li; })));
      topN.sort((a, b) => (laneOrd[a.s] ?? 9) - (laneOrd[b.s] ?? 9) || b.inD - a.inD);
    }
    const selSlug = state.inspector.kind === "entry" ? state.inspector.slug : null;
    host.innerHTML = bannerHtml + `
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:10px;font-size:12px;" class="exp-muted">
        <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:13px;height:13px;border-radius:3px;background:var(--exp-chart-1);display:inline-block;"></span>Definitional</span>
        <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:13px;height:13px;border-radius:3px;background:var(--exp-warning);display:inline-block;"></span>Contrast</span>
        <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:13px;height:13px;border-radius:3px;background:color-mix(in srgb, var(--exp-fg) 28%, transparent);display:inline-block;"></span>Context</span>
        <span>Row → Column</span>
      </div>
      <div style="overflow-x:auto;">
        <table class="exp-mtx" style="width:auto;">
          <thead>
            <tr>
              <th style="text-align:left;min-width:185px;" class="exp-muted">From \\ To</th>
              ${topN.map((c, i) => `<th style="padding:3px;text-align:center;" class="exp-mono exp-muted" title="${escapeHtml(c.t)}"><button data-mslug="${c.s}" style="width:24px;height:24px;">${i + 1}</button></th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${topN.map((r, ri) => `
              <tr>
                <td style="white-space:nowrap;padding:3px 8px 3px 3px;">
                  <button data-mslug="${r.s}" style="display:inline-flex;align-items:center;gap:6px;font-weight:${selSlug === r.s ? 700 : 450};color:${selSlug === r.s ? "var(--exp-primary)" : "inherit"};">
                    <span class="exp-mono exp-muted" style="width:16px;text-align:right;">${ri + 1}</span>
                    <span class="exp-status-dot exp-st-${r.st}"></span><span>${escapeHtml(labelOf(r.s))}</span>
                  </button>
                </td>
                ${topN.map(c => {
                  if (r.s === c.s) return `<td style="padding:2px;"><div style="width:24px;height:24px;border-radius:4px;background:color-mix(in srgb, var(--exp-fg) 6%, transparent);"></div></td>`;
                  const isDef = r.d.includes(c.idx), isCon = r.c.includes(c.idx), isOut = r.o.includes(c.idx);
                  const col = isDef ? "var(--exp-chart-1)" : isCon ? "var(--exp-warning)" : isOut ? "color-mix(in srgb, var(--exp-fg) 28%, transparent)" : "transparent";
                  return `<td style="padding:2px;" title="${escapeHtml(r.t)} → ${escapeHtml(c.t)}"><button data-mslug="${isOut ? c.s : r.s}" style="width:24px;height:24px;border-radius:4px;display:block;background:${col};border:1px solid ${isOut ? "transparent" : "color-mix(in srgb, var(--exp-border) 50%, transparent)"};"></button></td>`;
                }).join("")}
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
    const ms = q("expMScore"); if (ms) ms.onclick = () => { state.matrixMode = "scorecard"; renderMatrix(); };
    const ma = q("expMAuto"); if (ma) ma.onclick = () => { state.matrixMode = "auto"; renderMatrix(); };
    host.querySelectorAll("[data-mslug]").forEach(b => { b.onclick = () => { state.inspector = { kind: "entry", slug: b.dataset.mslug }; renderAll(); }; });
  }

  // =========================================================================
  // VIEW 5: EGO-CLUSTERED GRAPH (100% Auto)
  // =========================================================================
  function renderGraph() {
    const host = q("expCanvasHost");
    const defCnt = state.entries.reduce((a, e) => a + e.d.length, 0);
    const conCnt = state.entries.reduce((a, e) => a + e.c.length, 0);
    const allCnt = state.entries.reduce((a, e) => a + e.o.length, 0);

    const W = 980, H = 610;
    const concepts = state.entries.filter(e => e.ty !== "A" && e.ty !== "D").sort((a, b) => b.inD - a.inD);
    const args = state.entries.filter(e => e.ty === "A" || e.ty === "D").sort((a, b) => b.inD - a.inD);
    const pos = {};
    const cxCenter = args.length ? 560 : 490;
    const innerN = Math.min(10, concepts.length);
    concepts.slice(0, innerN).forEach((e, i) => {
      const a = (i / Math.max(1, innerN)) * Math.PI * 2 - Math.PI / 2;
      pos[e.s] = { x: cxCenter + Math.cos(a) * 145, y: 310 + Math.sin(a) * 125 };
    });
    const outer = concepts.slice(innerN);
    outer.forEach((e, i) => {
      const a = (i / Math.max(1, outer.length)) * Math.PI * 2 - Math.PI / 2 + 0.14;
      pos[e.s] = { x: cxCenter + Math.cos(a) * 285, y: 310 + Math.sin(a) * 225 };
    });
    args.forEach((e, i) => {
      const t = args.length > 1 ? i / (args.length - 1) : 0.5;
      pos[e.s] = { x: 135 + (i % 2 === 0 ? -28 : 28), y: 80 + t * (H - 160) };
    });

    const focus = state.pinnedSlug || (state.inspector.kind === "entry" ? state.inspector.slug : null);
    const focusIdx = focus && state.bySlug[focus] ? state.bySlug[focus].idx : -1;
    const edges = [], neighbors = new Set();
    state.entries.forEach(e => {
      const targets = state.graphEdgeLayer === "def" ? e.d : state.graphEdgeLayer === "contrast" ? e.c : e.o;
      targets.forEach(ti => {
        const target = state.entries[ti];
        const touches = focusIdx >= 0 && (e.idx === focusIdx || ti === focusIdx);
        if (touches) { neighbors.add(e.s); neighbors.add(target.s); }
        edges.push({ from: e.s, to: target.s, touches, isDef: e.d.includes(ti), isCon: e.c.includes(ti) });
      });
    });

    host.innerHTML = `
      <div class="exp-sub-banner">
        <div><strong>Ego-Clustered Graph (100% Auto):</strong> <span class="exp-muted">Sized by hub centrality, colored by ${state.showStance ? "My Stance" : "Review status"}, click any node to focus.</span></div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${focus ? `<button id="expClearGraphFocus" class="exp-btn-outline">Clear Focus ×</button>` : ""}
          <div class="exp-seg">
            <button data-layer="def" class="${state.graphEdgeLayer === "def" ? "active" : ""}">Definitional (${defCnt})</button>
            <button data-layer="contrast" class="${state.graphEdgeLayer === "contrast" ? "active" : ""}">Contrasts (${conCnt})</button>
            <button data-layer="all" class="${state.graphEdgeLayer === "all" ? "active" : ""}">All Links (${allCnt})</button>
          </div>
        </div>
      </div>
      <div style="overflow-x:auto;">
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:740px;height:auto;border-radius:10px;border:1px solid var(--exp-border);background:var(--exp-bg);display:block;">
          ${args.length ? `<text x="135" y="34" text-anchor="middle" fill="var(--exp-error)" font-size="12" font-weight="650">ARGUMENTS &amp; DISTINCTIONS (${args.length})</text>` : ""}
          <text x="${cxCenter}" y="34" text-anchor="middle" fill="var(--exp-chart-1)" font-size="12" font-weight="650">CONCEPTS — Hub Ring + Periphery (${concepts.length})</text>

          ${edges.filter(ed => !ed.touches).map(ed => {
            const p1 = pos[ed.from], p2 = pos[ed.to];
            return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="var(--exp-muted)" stroke-width="0.9" stroke-opacity="${focus ? 0.06 : 0.16}" />`;
          }).join("")}
          ${edges.filter(ed => ed.touches).map(ed => {
            const p1 = pos[ed.from], p2 = pos[ed.to];
            const col = ed.isDef ? "var(--exp-chart-1)" : ed.isCon ? "var(--exp-warning)" : "var(--exp-primary)";
            return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${col}" stroke-width="2.1" stroke-opacity="0.88" />`;
          }).join("")}

          ${state.entries.map(e => {
            const p = pos[e.s];
            const r = Math.max(6, Math.min(14.5, 5.5 + Math.sqrt(e.inD) * 2.1));
            const isSel = e.s === focus, isNbr = neighbors.has(e.s);
            let op = focus ? (isSel || isNbr ? 1 : 0.2) : 0.95;
            if (state.spotlightGaps && e.dn) op = Math.min(op, 0.22);
            const strokeCol = e.ty === "A" || e.ty === "D" ? "var(--exp-error)" : "var(--exp-chart-1)";
            const fillCol = nodeFillColor(e);
            const showLbl = isSel || isNbr || e.inD >= 4 || !focus;
            return `<g style="cursor:pointer;" data-gslug="${e.s}" opacity="${op}">
              ${isSel ? `<circle cx="${p.x}" cy="${p.y}" r="${r + 6}" fill="var(--exp-primary)" fill-opacity="0.24" />` : ""}
              <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fillCol}" stroke="${isSel ? "var(--exp-primary)" : strokeCol}" stroke-width="${isSel ? 2.8 : 1.8}" />
              ${showLbl ? `<text x="${p.x}" y="${p.y - r - 4}" text-anchor="middle" fill="var(--exp-fg)" font-size="${isSel ? 12.5 : 11.2}" font-weight="${isSel ? 700 : 500}">${escapeHtml(labelOf(e.s).slice(0, 26))}</text>` : ""}
            </g>`;
          }).join("")}
        </svg>
      </div>`;

    const clr = q("expClearGraphFocus");
    if (clr) clr.onclick = () => { state.pinnedSlug = null; state.inspector = { kind: "map" }; renderAll(); };
    host.querySelectorAll("[data-layer]").forEach(b => { b.onclick = () => { state.graphEdgeLayer = b.dataset.layer; renderGraph(); }; });
    host.querySelectorAll("[data-gslug]").forEach(el => {
      el.onclick = () => { state.inspector = { kind: "entry", slug: el.dataset.gslug }; renderAll(); };
    });
  }

  // =========================================================================
  // QUICK INSPECTOR (Strictly Selection-Driven + Lightweight Quick Actions)
  // =========================================================================
  function getReturnContext() {
    return {
      batchId: state.activeBatchId,
      tab: state.tab,
      pinnedSlug: state.pinnedSlug,
      inspector: state.inspector,
      inspectorCollapsed: state.inspectorCollapsed,
      batchName: (bridge.getState().batches || []).find(b => b.id === state.activeBatchId)?.name || state.activeBatchId,
    };
  }

  function renderInspector() {
    syncInspectorToggleLabel();
    const kicker = q("expInspKicker");
    const host = q("expInspectorBody");
    if (!kicker || !host) return;
    const insp = state.inspector;
    const m = state.effectiveMap;

    // 1. MAP OVERVIEW
    if (insp.kind === "map") {
      kicker.textContent = state.isCurated ? "Curated Map Overview" : "Auto-Layout Map Overview";
      if (!m) {
        host.innerHTML = `<div class="exp-box exp-muted">Select any concept to inspect its stance, definition, and quick-review controls.</div>`;
        return;
      }
      const colRows = m.lanes.map(l => {
        const slugs = l.groups.flatMap(g => g.slugs).filter(s => state.bySlug[s]);
        return { lane: l, count: slugs.length, sc: stanceCounts(slugs) };
      });
      const allFor = state.entries.filter(e => STANCE_META[e.stance.position]?.polarity === "for");
      const allMid = state.entries.filter(e => STANCE_META[e.stance.position]?.polarity === "mid");
      const allAgainst = state.entries.filter(e => STANCE_META[e.stance.position]?.polarity === "against");

      host.innerHTML = `
        <div>
          <h2 style="margin:0;font-size:15px;font-weight:700;">${escapeHtml(m.guide.title)}</h2>
          <p class="exp-muted" style="margin:4px 0 0;font-style:italic;">"${escapeHtml(m.guide.question)}"</p>
        </div>
        <div class="exp-box">
          <div class="exp-box-lbl">How to Read This Map</div>
          <p style="margin:0 0 8px;">${escapeHtml(m.guide.summary)}</p>
          <ul style="margin:0;padding-left:16px;display:flex;flex-direction:column;gap:5px;">
            ${m.guide.flow.map(line => `<li>${escapeHtml(line)}</li>`).join("")}
          </ul>
        </div>
        <div class="exp-stance-card">
          <div class="exp-box-lbl"><span>My Stance Snapshot Across This Map</span><span class="exp-mono">${allFor.length + allMid.length + allAgainst.length}/${state.entries.length}</span></div>
          <p style="margin:0 0 8px;">
            <strong style="color:var(--exp-st-endorse);">${allFor.length} For</strong> ·
            <strong style="color:var(--exp-st-nuanced);">${allMid.length} Nuanced/Susp</strong> ·
            <strong style="color:var(--exp-st-reject);">${allAgainst.length} Against</strong>
          </p>
          <div style="display:flex;flex-direction:column;gap:5px;">
            ${colRows.map(({ lane, count, sc }) => `
              <button data-jump-col="${escapeHtml(lane.id)}" class="exp-mini-btn" style="margin:0;">
                <span style="font-weight:600;color:${lane.color};">${escapeHtml(lane.title)}</span>
                <span class="exp-mono" style="font-size:11.5px;">
                  <span style="color:var(--exp-st-endorse);">${sc.for}+</span>
                  <span style="color:var(--exp-st-nuanced);margin-left:4px;">${sc.mid}~</span>
                  <span style="color:var(--exp-st-reject);margin-left:4px;">${sc.against}−</span>
                  <span class="exp-muted" style="margin-left:4px;">/${count}</span>
                </span>
              </button>`).join("")}
            ${state.unplacedSlugs.length > 0 ? `
              <button id="expJumpUnplaced" class="exp-mini-btn" style="margin:0;border-color:color-mix(in srgb, var(--exp-warning) 50%, var(--exp-border));">
                <span style="font-weight:600;color:var(--exp-warning);">✦ Unplaced in Curated Map</span>
                <span class="exp-mono exp-muted">${state.unplacedSlugs.length} new</span>
              </button>` : ""}
          </div>
        </div>`;
      host.querySelectorAll("[data-jump-col]").forEach(b => {
        b.onclick = () => { state.inspector = { kind: "col", id: b.dataset.jumpCol }; renderAll(); };
      });
      const ju = q("expJumpUnplaced");
      if (ju) ju.onclick = () => { state.inspector = { kind: "unplaced" }; renderAll(); };
      return;
    }

    // 1B. UNPLACED TRAY GUIDE
    if (insp.kind === "unplaced") {
      kicker.textContent = "Unplaced Batch Additions";
      const slugs = state.unplacedSlugs.filter(s => state.bySlug[s]);
      host.innerHTML = `
        <div>
          <h2 style="margin:0;font-size:15px;font-weight:700;color:var(--exp-warning);">✦ Added After Map Curated (${slugs.length})</h2>
        </div>
        <div class="exp-box">
          <div class="exp-box-lbl">Why These Appear Here</div>
          <p style="margin:0;">These concepts were added to this batch in <code class="exp-mono">core/wiki_batches.json</code> after the curated overlay in <code class="exp-mono">core/group_maps/maps.json</code> was authored. They stay 100% live here (with auto cross-link arrows and quick-review controls), and any mentor chat can fold them into curated lanes on demand via a pure-wiki fast-PR.</p>
        </div>
        <div class="exp-stance-card">
          <div class="exp-box-lbl"><span>Entries (${slugs.length})</span></div>
          ${slugs.map(s => {
            const e = state.bySlug[s];
            return `<button data-jump-entry="${s}" class="exp-edge-list-btn">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span class="exp-status-dot exp-st-${e.st}"></span><strong>${escapeHtml(labelOf(s))}</strong></span>
                ${stanceBadgeHtml(e.stance.position, true)}
              </div>
              <div class="exp-muted" style="font-size:11.5px;margin-top:3px;">${escapeHtml(e.df.slice(0, 110))}…</div>
            </button>`;
          }).join("")}
        </div>`;
      host.querySelectorAll("[data-jump-entry]").forEach(b => {
        b.onclick = () => { state.inspector = { kind: "entry", slug: b.dataset.jumpEntry }; renderAll(); };
      });
      return;
    }

    // 2. COLUMN GUIDE
    if (insp.kind === "col" && m) {
      const lane = m.lanes.find(l => l.id === insp.id);
      if (!lane) return;
      kicker.textContent = "Column Guide";
      const slugs = lane.groups.flatMap(g => g.slugs).filter(s => state.bySlug[s]);
      const sc = stanceCounts(slugs);
      const stancedEntries = slugs.map(s => state.bySlug[s]).filter(e => e.stance.position || e.stance.take);
      host.innerHTML = `
        <div>
          <h2 style="margin:0;font-size:15px;font-weight:700;color:${lane.color};">${escapeHtml(lane.title)}</h2>
          <div class="exp-muted" style="font-size:12px;margin-top:2px;">${escapeHtml(lane.subtitle)} · ${slugs.length} entries</div>
        </div>
        <div class="exp-box"><div class="exp-box-lbl">Core Question</div><p style="margin:0;font-style:italic;">"${escapeHtml(lane.coreQuestion)}"</p></div>
        <div class="exp-box"><div class="exp-box-lbl">Role in the Debate</div><p style="margin:0;">${escapeHtml(lane.description)}</p></div>
        <div class="exp-box">
          <div class="exp-box-lbl">Sections in This Column (${lane.groups.length})</div>
          ${lane.groups.map(sec => `
            <button data-jump-sec="${escapeHtml(lane.id)}|${escapeHtml(sec.id)}" class="exp-mini-btn">
              <span style="font-weight:600;">${escapeHtml(sec.label)}</span>
              <span class="exp-muted exp-mono">${sec.slugs.filter(s => state.bySlug[s]).length} items →</span>
            </button>`).join("")}
        </div>
        <div class="exp-stance-card">
          <div class="exp-box-lbl">
            <span>My Stance in This Column</span>
            <span class="exp-mono"><span style="color:var(--exp-st-endorse)">${sc.for}+</span> <span style="color:var(--exp-st-nuanced)">${sc.mid}~</span> <span style="color:var(--exp-st-reject)">${sc.against}−</span></span>
          </div>
          ${stancedEntries.length ? stancedEntries.map(e => `
            <button data-jump-entry="${e.s}" class="exp-edge-list-btn">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong>${escapeHtml(labelOf(e.s))}</strong>${stanceBadgeHtml(e.stance.position, true)}
              </div>
              ${e.stance.take ? `<div class="exp-muted" style="font-size:11.5px;margin-top:3px;">${escapeHtml(e.stance.take.slice(0, 125))}${e.stance.take.length > 125 ? "…" : ""}</div>` : ""}
            </button>`).join("") : `<div class="exp-muted">No personal stances recorded in this column yet.</div>`}
        </div>`;
      host.querySelectorAll("[data-jump-sec]").forEach(b => {
        b.onclick = () => { const [colId, secId] = b.dataset.jumpSec.split("|"); state.inspector = { kind: "sec", colId, secId }; renderAll(); };
      });
      host.querySelectorAll("[data-jump-entry]").forEach(b => {
        b.onclick = () => { state.inspector = { kind: "entry", slug: b.dataset.jumpEntry }; renderAll(); };
      });
      return;
    }

    // 3. SECTION GUIDE
    if (insp.kind === "sec" && m) {
      const lane = m.lanes.find(l => l.id === insp.colId);
      const sec = lane?.groups.find(g => g.id === insp.secId);
      if (!lane || !sec) return;
      kicker.textContent = "Section Guide";
      const slugs = sec.slugs.filter(s => state.bySlug[s]);
      const sc = stanceCounts(slugs);
      host.innerHTML = `
        <div>
          <button data-jump-col="${escapeHtml(lane.id)}" style="font-size:11.5px;color:${lane.color};font-weight:600;margin-bottom:4px;">← ${escapeHtml(lane.title)}</button>
          <h2 style="margin:0;font-size:15px;font-weight:700;">${escapeHtml(sec.label)}</h2>
        </div>
        <div class="exp-box"><div class="exp-box-lbl">What Unifies This Section</div><p style="margin:0;">${escapeHtml(sec.description)}</p></div>
        <div class="exp-stance-card">
          <div class="exp-box-lbl">
            <span>Entries &amp; My Stance (${slugs.length})</span>
            <span class="exp-mono"><span style="color:var(--exp-st-endorse)">${sc.for}+</span> <span style="color:var(--exp-st-nuanced)">${sc.mid}~</span> <span style="color:var(--exp-st-reject)">${sc.against}−</span></span>
          </div>
          ${slugs.map(s => {
            const e = state.bySlug[s];
            return `<button data-jump-entry="${s}" class="exp-edge-list-btn">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span class="exp-status-dot exp-st-${e.st}"></span><strong>${escapeHtml(labelOf(s))}</strong></span>
                ${stanceBadgeHtml(e.stance.position, true)}
              </div>
              ${e.stance.take ? `<div class="exp-muted" style="font-size:11.5px;margin-top:3px;">${escapeHtml(e.stance.take.slice(0, 120))}${e.stance.take.length > 120 ? "…" : ""}</div>` : `<div class="exp-muted" style="font-size:11.5px;margin-top:3px;">${escapeHtml(e.df.slice(0, 110))}…</div>`}
            </button>`;
          }).join("")}
        </div>`;
      host.querySelectorAll("[data-jump-col]").forEach(b => { b.onclick = () => { state.inspector = { kind: "col", id: b.dataset.jumpCol }; renderAll(); }; });
      host.querySelectorAll("[data-jump-entry]").forEach(b => { b.onclick = () => { state.inspector = { kind: "entry", slug: b.dataset.jumpEntry }; renderAll(); }; });
      return;
    }

    // 4. SELECTED ARROW / RELATIONSHIP
    if (insp.kind === "edge" && insp.edge) {
      const ed = insp.edge;
      kicker.textContent = "Relationship Inspector";
      const fromE = state.bySlug[ed.from], toE = state.bySlug[ed.to];
      if (!fromE || !toE) return;
      const kindMeta = {
        challenge: ["⚡ Challenges / Attacks", "var(--exp-error)"],
        support:   ["↑ Supports / Definitional", "var(--exp-success)"],
        refine:    ["↩ Replies / Cross-Link", "var(--exp-chart-1)"],
        contrast:  ["⇄ Contrasts / Pairs With", "var(--exp-warning)"],
      }[ed.kind] || ["Relation", "var(--exp-primary)"];
      const coh = evaluatePairCoherence(ed.from, ed.to, ed.kind);
      const cohCol = coh.tone === "aligned" ? "var(--exp-success)" : coh.tone === "tension" ? "var(--exp-warning)" : "var(--exp-muted)";

      host.innerHTML = `
        <div>
          <span class="exp-stance-pill" style="background:color-mix(in srgb, ${kindMeta[1]} 16%, transparent);color:${kindMeta[1]};border:1px solid color-mix(in srgb, ${kindMeta[1]} 40%, transparent);">${kindMeta[0]}</span>
          <h2 style="margin:8px 0 0;font-size:14.5px;font-weight:700;line-height:1.35;">${escapeHtml(ed.title)}</h2>
        </div>
        <div class="exp-box" style="display:flex;flex-direction:column;gap:6px;">
          <button data-jump-entry="${ed.from}" class="exp-mini-btn" style="margin:0;">
            <span><span class="exp-muted">From:</span> <strong>${escapeHtml(fromE.t)}</strong></span>${stanceBadgeHtml(fromE.stance.position, true)}
          </button>
          <div style="text-align:center;font-weight:700;color:${kindMeta[1]};font-size:12px;">↓ ${kindMeta[0]}</div>
          <button data-jump-entry="${ed.to}" class="exp-mini-btn" style="margin:0;">
            <span><span class="exp-muted">To:</span> <strong>${escapeHtml(toE.t)}</strong></span>${stanceBadgeHtml(toE.stance.position, true)}
          </button>
        </div>
        <div class="exp-box">
          <div class="exp-box-lbl"><span>Why This Arrow Exists</span><span class="exp-muted" style="font-weight:450;">${ed.curated ? "Curated dialectical link" : "Live wiki link"}</span></div>
          <p style="margin:0;line-height:1.55;">${escapeHtml(ed.detail)}</p>
        </div>
        <div class="exp-stance-card" style="border-left:3.5px solid ${cohCol};">
          <div class="exp-box-lbl"><span>My Stance on Both Ends</span></div>
          <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <span><strong>${escapeHtml(labelOf(ed.from))}:</strong> ${stanceBadgeHtml(fromE.stance.position, false)}</span>
            <span><strong>${escapeHtml(labelOf(ed.to))}:</strong> ${stanceBadgeHtml(toE.stance.position, false)}</span>
          </div>
          <p style="margin:0;color:${cohCol};font-weight:550;">${escapeHtml(coh.text)}</p>
        </div>
        <div style="display:flex;gap:7px;">
          <button data-open-native="${ed.from}" class="exp-btn-outline" style="flex:1;">Open Source →</button>
          <button data-open-native="${ed.to}" class="exp-btn-outline" style="flex:1;">Open Target →</button>
        </div>`;
      host.querySelectorAll("[data-jump-entry]").forEach(b => {
        b.onclick = () => { state.selectedEdgeId = null; state.inspector = { kind: "entry", slug: b.dataset.jumpEntry }; renderAll(); };
      });
      host.querySelectorAll("[data-open-native]").forEach(b => {
        b.onclick = () => bridge.openEntryInStudio(b.dataset.openNative, getReturnContext());
      });
      return;
    }

    // 5. MATRIX CELL INSPECTOR
    if (insp.kind === "cell" && insp.cell) {
      const { rowSlug, colSlug, code, note } = insp.cell;
      const rowE = state.bySlug[rowSlug], colE = state.bySlug[colSlug];
      if (!rowE || !colE) return;
      kicker.textContent = "Matrix Cell Inspector";
      const bm = {
        V: ["Vulnerable / Target", "var(--exp-error)", "challenge"],
        E: ["Explains Away / Deflects", "var(--exp-chart-1)", "refine"],
        D: ["Dissolves Premise", "var(--exp-warning)", "contrast"],
        M: ["Embraces / Motivated By", "var(--exp-success)", "support"],
        N: ["Neutral / Indirect", "var(--exp-muted)", "contrast"],
      }[code];
      const coh = evaluatePairCoherence(colSlug, rowSlug, bm[2]);
      const cohCol = coh.tone === "aligned" ? "var(--exp-success)" : coh.tone === "tension" ? "var(--exp-warning)" : "var(--exp-muted)";
      host.innerHTML = `
        <div>
          <span class="exp-stance-pill" style="background:color-mix(in srgb, ${bm[1]} 16%, transparent);color:${bm[1]};border:1px solid color-mix(in srgb, ${bm[1]} 40%, transparent);">${bm[0]}</span>
          <h2 style="margin:8px 0 0;font-size:14.5px;font-weight:700;">${escapeHtml(rowE.t)}</h2>
          <div class="exp-muted" style="margin-top:2px;">vs. <strong style="color:var(--exp-fg);">${escapeHtml(colE.t)}</strong></div>
        </div>
        <div class="exp-box"><div class="exp-box-lbl">Philosophical Move</div><p style="margin:0;line-height:1.55;">${escapeHtml(note)}</p></div>
        <div class="exp-stance-card" style="border-left:3.5px solid ${cohCol};">
          <div class="exp-box-lbl"><span>My Stance on Both Ends</span></div>
          <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <span><strong>${escapeHtml(labelOf(rowSlug))}:</strong> ${stanceBadgeHtml(rowE.stance.position, false)}</span>
            <span><strong>${escapeHtml(labelOf(colSlug))}:</strong> ${stanceBadgeHtml(colE.stance.position, false)}</span>
          </div>
          <p style="margin:0;color:${cohCol};font-weight:550;">${escapeHtml(coh.text)}</p>
        </div>
        <div style="display:flex;gap:7px;">
          <button data-open-native="${rowSlug}" class="exp-btn-primary" style="flex:1;">Open Position →</button>
          <button data-open-native="${colSlug}" class="exp-btn-outline" style="flex:1;">Open Challenge →</button>
        </div>`;
      host.querySelectorAll("[data-open-native]").forEach(b => {
        b.onclick = () => bridge.openEntryInStudio(b.dataset.openNative, getReturnContext());
      });
      return;
    }

    // 6. ENTRY INSPECTOR (With Lightweight Quick-Review Controls!)
    if (insp.kind === "entry" && state.bySlug[insp.slug]) {
      const e = state.bySlug[insp.slug];
      const isPinned = state.pinnedSlug === e.s;
      const sm = STANCE_META[e.stance.position];
      const entryEdges = computeEdgesForSlug(e.s);
      const readingQueue = bridge.getState().readingQueue || [];
      const inQueue = readingQueue.includes(e.s);
      kicker.textContent = `${typeFull(e.ty)} Inspector`;

      host.innerHTML = `
        <div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <h2 style="margin:0;font-size:15px;font-weight:700;line-height:1.3;">${escapeHtml(e.t)}</h2>
            <span class="exp-chip-soft" style="flex-shrink:0;">${typeFull(e.ty)}</span>
          </div>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">
            ${state.tab === "dialectic" ? `<button id="expTogglePinFromInsp" class="${isPinned ? "exp-btn-outline" : "exp-btn-pin"}" style="flex:1;">${isPinned ? "📌 Unpin Subgraph" : "📌 Pin Subgraph"}</button>` : ""}
            <button id="expOpenNativeBtn" class="exp-btn-primary" style="flex:1;" title="Open full entry inside Wiki Studio (with Back to Explorer return bar)">Open Full Entry →</button>
            <a href="${studioTabUrl(e.s)}" target="_blank" rel="noopener" class="exp-btn-outline" style="padding:6px 9px;" title="Open in a separate browser tab">↗</a>
          </div>
        </div>

        <!-- Lightweight Quick-Review Controls (live into Save to GitHub) -->
        <div class="exp-quick-bar">
          <select id="expQuickStatus" class="exp-quick-select" title="Update review status (flows directly into Save to GitHub)">
            ${REVIEW_OPTIONS.map(([val, lbl]) => `<option value="${val}" ${e.st === val ? "selected" : ""}>Status: ${lbl}</option>`).join("")}
          </select>
          <button id="expQuickBatchDone" class="exp-btn-outline${e.dn ? " is-done" : ""}" title="Toggle manual completion checkoff for this batch">
            ${e.dn ? "✓ Batch Done" : "○ Batch Done"}
          </button>
          <button id="expQuickQueue" class="exp-btn-outline${inQueue ? " is-queued" : ""}" title="Add or remove from Reading Queue">
            ${inQueue ? "✓ Queued" : "+ Queue"}
          </button>
        </div>

        <div class="exp-stance-card" style="${sm ? `border-left:4px solid ${sm.color};` : ""}">
          <div class="exp-box-lbl">
            <span>My Stance</span>
            <span style="display:inline-flex;gap:5px;align-items:center;flex-wrap:wrap;">
              ${stanceBadgeHtml(e.stance.position, false)}
              ${e.stance.confidence ? `<span class="exp-chip-soft">${escapeHtml(e.stance.confidence)} conf</span>` : ""}
              ${e.stance.knowledge ? `<span class="exp-chip-soft">${escapeHtml(e.stance.knowledge)}</span>` : ""}
            </span>
          </div>
          ${e.stance.take
            ? `<div class="exp-take-prose">${escapeHtml(e.stance.take)}</div>`
            : `<div class="exp-muted" style="margin-top:4px;">No personal take recorded yet. <button id="expAddTakeLink" style="color:var(--exp-primary);text-decoration:underline;">Open full entry to add →</button></div>`}
          ${e.stance.open_question ? `
            <div style="margin-top:8px;padding-top:7px;border-top:1px dashed var(--exp-border);">
              <div class="exp-box-lbl" style="margin-bottom:2px;color:var(--exp-warning);">Open Questions</div>
              <div class="exp-take-prose exp-muted" style="margin-top:2px;">${escapeHtml(e.stance.open_question)}</div>
            </div>` : ""}
        </div>

        <div class="exp-box"><div class="exp-box-lbl">Definition</div><div>${escapeHtml(e.df)}</div></div>
        ${e.ct ? `<div class="exp-box"><div class="exp-box-lbl">Contrast &amp; Positioning</div><div class="exp-muted">${escapeHtml(e.ct)}</div></div>` : ""}

        <div style="padding-top:6px;border-top:1px solid var(--exp-border);">
          <div class="exp-box-lbl"><span>Relationships (${entryEdges.length})</span><span class="exp-muted" style="font-weight:450;">Click any to inspect</span></div>
          ${entryEdges.map(ed => {
            const other = ed.from === e.s ? ed.to : ed.from;
            const dir = ed.from === e.s ? "→" : "←";
            const col = { challenge: "var(--exp-error)", support: "var(--exp-success)", refine: "var(--exp-chart-1)", contrast: "var(--exp-warning)" }[ed.kind];
            const glyph = { challenge: "⚡", support: "↑", refine: "↩", contrast: "⇄" }[ed.kind];
            return `<button data-insp-edge="${escapeHtml(ed.id)}" class="exp-edge-list-btn${state.selectedEdgeId === ed.id ? " is-active" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${dir} ${escapeHtml(labelOf(other))}</strong>
                <span style="color:${col};font-weight:700;flex-shrink:0;">${glyph} ${ed.kind}</span>
              </div>
              <div class="exp-muted" style="font-size:11.5px;margin-top:2px;">${escapeHtml(ed.title)}</div>
            </button>`;
          }).join("") || `<div class="exp-muted">No edges in current view.</div>`}
        </div>`;

      const pinBtn = q("expTogglePinFromInsp");
      if (pinBtn) {
        pinBtn.onclick = () => {
          state.hoverSlug = null;
          state.pinnedSlug = (state.pinnedSlug === e.s) ? null : e.s;
          updateDialecticDynamicState();
          syncInspectorPinButtonOnly();
        };
      }
      const openBtn = q("expOpenNativeBtn");
      if (openBtn) openBtn.onclick = () => bridge.openEntryInStudio(e.s, getReturnContext());
      const addTake = q("expAddTakeLink");
      if (addTake) addTake.onclick = () => bridge.openEntryInStudio(e.s, getReturnContext());

      const quickSt = q("expQuickStatus");
      if (quickSt) {
        quickSt.onchange = (ev) => {
          bridge.setReviewStatus(e.s, ev.target.value);
          buildBatchModel({ preserveSelection: true });
          renderAll();
        };
      }
      const quickDone = q("expQuickBatchDone");
      if (quickDone) {
        quickDone.onclick = () => {
          bridge.toggleBatchDone(state.activeBatchId, e.s);
          buildBatchModel({ preserveSelection: true });
          renderAll();
        };
      }
      const quickQ = q("expQuickQueue");
      if (quickQ) {
        quickQ.onclick = () => {
          bridge.toggleReadingQueue(e.s);
          renderInspector();
        };
      }
      host.querySelectorAll("[data-insp-edge]").forEach(btn => {
        btn.onclick = () => {
          const edge = entryEdges.find(x => x.id === btn.dataset.inspEdge);
          if (!edge) return;
          state.selectedEdgeId = edge.id;
          state.inspector = { kind: "edge", edge };
          if (state.tab !== "dialectic") switchTab("dialectic");
          else renderAll();
        };
      });
    }
  }

  // =========================================================================
  // ROUTING, SHELL & PUBLIC API
  // =========================================================================
  function syncTabButtons() {
    if (!rootEl) return;
    rootEl.querySelectorAll(".exp-tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === state.tab));
  }
  function switchTab(tab) {
    state.tab = tab;
    state.hoverSlug = null;
    if (tab !== "matrix") state.selectedCell = null;
    if (tab !== "dialectic") state.selectedEdgeId = null;
    syncTabButtons();
    if (bridge?.onUrlChange) bridge.onUrlChange(state.activeBatchId, state.tab);
    renderAll();
  }
  function switchBatch(batchId) {
    state.activeBatchId = batchId;
    state.showAllLarge = false;
    buildBatchModel({ preserveSelection: false });
    if (bridge?.onUrlChange) bridge.onUrlChange(state.activeBatchId, state.tab);
    renderAll();
  }
  function renderActiveView() {
    if (state.tab === "dialectic") renderDialectic();
    else if (state.tab === "compass") renderCompass();
    else if (state.tab === "tree") renderTree();
    else if (state.tab === "matrix") renderMatrix();
    else if (state.tab === "graph") renderGraph();
  }
  function renderAll() {
    if (!mounted) return;
    renderActiveView();
    renderInspector();
  }

  function renderShell() {
    rootEl.innerHTML = `
      <div class="exp-root">
        <div class="exp-panel exp-toolbar">
          <div class="exp-brand-row">
            <h2 class="exp-title">🗺 Group Explorer</h2>
            <select id="expBatchSelect" class="exp-select" title="Switch study batch"></select>
            <span id="expModeBadge" class="exp-badge">★ Curated Map</span>
            <button id="expDriftBadge" class="exp-badge exp-badge-amber exp-hidden" type="button"></button>
            <span id="expMetaChip" class="exp-chip-soft">Loading…</span>
          </div>
          <div class="exp-controls">
            <label class="exp-ctrl-toggle" title="Color cards, nodes & column bars by your personal stance">
              <input id="expToggleStance" type="checkbox" ${state.showStance ? "checked" : ""} style="accent-color:var(--exp-primary);" />
              <span>My Stance</span>
            </label>
            <label class="exp-ctrl-toggle" title="Show dashed amber Wiki Contrast arrows">
              <input id="expToggleContrasts" type="checkbox" ${state.showContrasts ? "checked" : ""} style="accent-color:var(--exp-primary);" />
              <span>Contrasts</span>
            </label>
            <label class="exp-ctrl-toggle" title="Dim entries already checked off in this batch">
              <input id="expToggleGaps" type="checkbox" ${state.spotlightGaps ? "checked" : ""} style="accent-color:var(--exp-primary);" />
              <span>Unread Gaps <span id="expTodoCount" class="exp-muted"></span></span>
            </label>
            <button id="expBackReadingBtn" class="exp-btn-outline" title="Return to Wiki Studio Reading View">← Reading View</button>
          </div>
        </div>

        <div class="exp-panel exp-tabs-bar">
          <nav class="exp-tabs" role="tablist">
            <button class="exp-tab-btn active" data-tab="dialectic">1. Concept Map <span class="exp-tab-sub">(Hover+Pin)</span></button>
            <button class="exp-tab-btn" data-tab="compass">2. Position Compass <span class="exp-tab-sub">(2D)</span></button>
            <button class="exp-tab-btn" data-tab="tree">3. Taxonomy Tree <span class="exp-tab-sub">(Hierarchy)</span></button>
            <button class="exp-tab-btn" data-tab="matrix">4. Contrast Matrix <span class="exp-tab-sub">(Score+Auto)</span></button>
            <button class="exp-tab-btn" data-tab="graph">5. Ego Graph <span class="exp-tab-sub">(Auto)</span></button>
          </nav>
          <button id="expInspectorToggleBtn" class="exp-insp-toggle-top" title="Collapse or expand right-hand Quick Inspector (I)">⇥ Hide Inspector</button>
        </div>

        <div id="expWorkspace" class="exp-workspace">
          <section class="exp-panel exp-canvas-panel">
            <div id="expCanvasHost"></div>
          </section>
          <aside id="expInspectorPanel" class="exp-panel exp-inspector-panel">
            <div class="exp-inspector-head">
              <span id="expInspKicker" class="exp-insp-kicker">Map Overview</span>
              <div style="display:flex;align-items:center;gap:5px;">
                <button id="expInspBackToMap" class="exp-btn-outline" style="padding:3px 8px;font-size:11.5px;">ⓘ Map Guide</button>
                <button id="expInspCollapseBtn" class="exp-btn-outline" style="padding:3px 7px;font-size:11.5px;" title="Collapse Inspector to widen map (I)">⇥</button>
              </div>
            </div>
            <div id="expInspectorBody" style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;"></div>
          </aside>
        </div>
      </div>`;

    rootEl.querySelectorAll(".exp-tab-btn").forEach(b => { b.onclick = () => switchTab(b.dataset.tab); });
    q("expBatchSelect").onchange = (ev) => switchBatch(ev.target.value);
    q("expInspBackToMap").onclick = () => { state.selectedEdgeId = null; state.selectedCell = null; state.inspector = { kind: "map" }; renderAll(); };
    q("expInspectorToggleBtn").onclick = toggleInspectorCollapsed;
    q("expInspCollapseBtn").onclick = toggleInspectorCollapsed;
    q("expToggleStance").onchange = (ev) => { state.showStance = ev.target.checked; renderAll(); };
    q("expToggleContrasts").onchange = (ev) => { state.showContrasts = ev.target.checked; state.selectedEdgeId = null; renderAll(); };
    q("expToggleGaps").onchange = (ev) => { state.spotlightGaps = ev.target.checked; renderActiveView(); };
    q("expBackReadingBtn").onclick = () => { if (bridge?.onBackToReading) bridge.onBackToReading(); };
    q("expDriftBadge").onclick = () => {
      if (state.isCurated && state.unplacedSlugs.length > 0) {
        state.inspector = { kind: "unplaced" };
        if (state.inspectorCollapsed) { state.inspectorCollapsed = false; syncInspectorToggleLabel(); }
        renderAll();
      } else if (!state.isCurated && state.totalBatchConcepts > LARGE_BATCH_CAP) {
        state.showAllLarge = !state.showAllLarge;
        buildBatchModel({ preserveSelection: false });
        renderAll();
      }
    };
  }

  function handleKeydown(ev) {
    if (!mounted || !rootEl || rootEl.style.display === "none") return;
    const tag = (ev.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (ev.key === "Escape" && state.pinnedSlug) {
      ev.preventDefault();
      unpinOnly();
    } else if (ev.key.toLowerCase() === "i" && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
      ev.preventDefault();
      toggleInspectorCollapsed();
    }
  }

  function handleResize() {
    if (mounted && rootEl && rootEl.style.display !== "none" && state.tab === "dialectic") {
      requestAnimationFrame(drawInteractiveArrows);
    }
  }

  window.addEventListener("resize", handleResize);
  window.addEventListener("keydown", handleKeydown);

  window.WikiExplorer = {
    mount(containerEl, studioBridge, opts = {}) {
      rootEl = containerEl;
      bridge = studioBridge;
      if (!mounted) {
        renderShell();
        mounted = true;
      }
      if (opts.batchId) state.activeBatchId = opts.batchId;
      if (opts.tab && ["dialectic", "compass", "tree", "matrix", "graph"].includes(opts.tab)) {
        state.tab = opts.tab;
      }
      if (opts.restore) {
        state.activeBatchId = opts.restore.batchId || state.activeBatchId;
        state.tab = opts.restore.tab || state.tab;
        state.pinnedSlug = opts.restore.pinnedSlug || null;
        state.inspector = opts.restore.inspector || { kind: "map" };
        state.inspectorCollapsed = !!opts.restore.inspectorCollapsed;
        buildBatchModel({ preserveSelection: true });
      } else {
        buildBatchModel({ preserveSelection: !opts.batchId && state.entries.length > 0 });
      }
      syncTabButtons();
      renderAll();
    },
    refresh() {
      if (!mounted || !bridge) return;
      buildBatchModel({ preserveSelection: true });
      if (rootEl && rootEl.style.display !== "none") renderAll();
    },
    redrawArrows() {
      if (mounted && rootEl && rootEl.style.display !== "none" && state.tab === "dialectic") {
        requestAnimationFrame(drawInteractiveArrows);
      }
    },
  };
})();
