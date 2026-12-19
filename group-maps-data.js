/* Curated Group Visualization Maps for Wiki Studio Explorer v02
 * Pure public philosophical structures (zero personal review/stance data).
 * Batches covered: nagel-bat, d1u1-1, aesthetics-art.
 * Thinkers omitted in v02 (planned for a future biographical lens).
 */
window.GROUP_MAPS_DATA = {
  // =========================================================================
  // 1. NAGEL — WHAT IS IT LIKE TO BE A BAT? (Philosophy of Mind, 45 entries)
  // =========================================================================
  "nagel-bat": {
    guideDoc: "core/group_maps/nagel_bat_dialectical_map.md",
    short: {
      "what-is-it-like-to-be-a-bat": "Bat Argument",
      "access-consciousness-vs-phenomenal-consciousness-block": "Access vs. Phenom.",
      "hard-problem-of-consciousness": "Hard Problem",
      "knowledge-argument-marys-room": "Mary's Room",
      "philosophical-zombies-zombie-argument": "Zombie Argument",
      "hempels-dilemma-boundary-of-the-physical": "Hempel's Dilemma",
      "dualism-substance--property": "Dualism",
      "the-real-problem-of-consciousness": "The Real Problem",
      "mindbrain-identity-theory": "Mind–Brain Identity",
      "phenomenal-concepts-strategy": "Phenomenal Concepts",
      "supervenience-physicalism": "Supervenience Phys.",
      "reductive-physicalism": "Reductive Physicalism",
      "non-reductive-physicalism": "Non-Reductive Phys.",
      "type-identity-theory": "Type-Identity Theory",
      "token-identity-theory": "Token-Identity Theory",
      "kripkes-modal-argument-against-identity-theory": "Kripke's Modal Arg.",
      "machine-state-functionalism": "Machine-State Func.",
      "analytic-functionalism": "Analytic Functionalism",
      "inverted-spectrum-argument": "Inverted Spectrum",
      "china-brain-absent-qualia-argument": "China Brain",
      "irreducible-phenomenal-properties": "Irreducible Phenom.",
      "constitutive-panpsychism": "Constitutive Panpsych.",
      "representationalism-philosophy-of-mind": "Representationalism",
      "problem-of-other-minds": "Other Minds"
    },
    guide: {
      title: "Nagel — What Is It Like to Be a Bat?",
      question: "How does first-person subjective experience fit into a physical universe?",
      summary: "Arranges the philosophy-of-mind debate left-to-right as a sequence of philosophical moves rather than a flat web of links. Start with the phenomenon and puzzle, trace how Column 2's thought experiments pressure standard physicalism, and compare Physicalist strategies (Column 3) against Non-Physicalist ontologies (Column 4).",
      flow: [
        "Col 1 → Col 2: Isolating felt subjective experience ('what it is like') supplies the premise for thought experiments arguing physics leaves something out.",
        "Col 2 → Col 3: Every Physicalist camp is defined by which premise of Column 2's arguments it rejects (reductive identity, functional role, epistemic concepts, or illusionist dissolution).",
        "Col 2 → Col 4: Accepting Column 2's conclusion leads to treating consciousness as ontologically fundamental—via Dualism or Panpsychism / Russellian Monism."
      ]
    },
    lanes: [
      {
        id: "phenomenon", title: "1. Phenomenon & Puzzle", subtitle: "What needs explaining", color: "var(--chart-1)",
        coreQuestion: "What exactly is phenomenal consciousness, and why does it appear uniquely resistant to third-person scientific explanation?",
        description: "Before committing to an ontology, philosophers isolate the explanandum—separating functional information processing from felt subjective quality—and ask whether the puzzle is a metaphysical chasm, an epistemic limit, or a conceptual mirage.",
        groups: [
          { id: "core-frame", label: "Core Frame",
            description: "Foundational vocabulary of the debate: the Mind–Body Problem, Qualia (felt qualitative character), and Ned Block's split between Phenomenal Consciousness (felt experience) and Access Consciousness (information globally poised for reasoning and report).",
            slugs: ["mindbody-problem", "qualia", "phenomenal-consciousness", "access-consciousness", "access-consciousness-vs-phenomenal-consciousness-block"] },
          { id: "stakes-gaps", label: "Stakes & Gaps",
            description: "Frames what is at stake: Phenomenal Realism vs. Irreducible Phenomenal Properties, Levine's modest epistemic Explanatory Gap vs. Chalmers's Hard Problem, the Problem of Other Minds, and Dennett's critical target—the Cartesian Theater.",
            slugs: ["phenomenal-realism", "irreducible-phenomenal-properties", "explanatory-gap", "hard-problem-of-consciousness", "problem-of-other-minds", "cartesian-theater"] }
        ]
      },
      {
        id: "challenges", title: "2. Anti-Physicalist Challenges", subtitle: "Thought experiments & stress tests", color: "var(--error)",
        coreQuestion: "Why do many philosophers argue that complete physical or functional knowledge still omits subjective experience?",
        description: "These thought experiments and modal/conceptual arguments act as stress tests. Even if you reject their anti-physicalist conclusions, every physicalist response in Column 3 is defined by how it neutralizes these pressure points.",
        groups: [
          { id: "against-all", label: "Against All Physicalism",
            description: "Broad challenges targeting physicalism as a whole: Nagel's Bat (subjective point of view), Mary's Room (knowledge gap), Philosophical Zombies (modal conceivability gap), and Hempel's Dilemma (defining 'physical' without circularity or falsity).",
            slugs: ["what-is-it-like-to-be-a-bat", "knowledge-argument-marys-room", "philosophical-zombies-zombie-argument", "hempels-dilemma-boundary-of-the-physical"] },
          { id: "against-sub", label: "Against Identity & Functionalism",
            description: "Surgical arguments targeting specific physicalist sub-theories: Kripke's Modal Argument challenges Mind–Brain Identity Theory via rigid designators, while Inverted Spectrum and China Brain attack Functionalism by separating qualia from causal roles.",
            slugs: ["kripkes-modal-argument-against-identity-theory", "inverted-spectrum-argument", "china-brain-absent-qualia-argument"] }
        ]
      },
      {
        id: "physicalist", title: "3. Physicalist Responses", subtitle: "Keeping mind inside physics", color: "var(--chart-2)",
        coreQuestion: "How can subjective consciousness fit completely inside a physical universe without sneaking in dualism?",
        description: "Physicalists share the commitment that reality is fundamentally physical, but divide sharply into four strategies: strict neural identity, non-reductive functional/biological roles, epistemic gap-defenses, and deflationary/illusionist dissolution.",
        groups: [
          { id: "identity-reductive", label: "Identity & Reductive",
            description: "Direct physicalism: mental states literally are brain states (Mind–Brain Identity, Type-Identity, Reductive Physicalism)—or, weakened for multiple realizability, each mental occurrence is a physical token (Token-Identity) and mental facts supervene on physical facts.",
            slugs: ["physicalism", "reductive-physicalism", "mindbrain-identity-theory", "type-identity-theory", "token-identity-theory", "supervenience-physicalism"] },
          { id: "nonreductive-func", label: "Non-Reductive & Functional",
            description: "Abandons strict neural-kind reduction (driven by Multiple Realizability) to define mental states by causal/computational roles (Functionalism, Machine-State, Analytic), intentional content (Representationalism), autonomous higher-level kinds (Non-Reductive Physicalism), or biological causal powers (Biological Naturalism).",
            slugs: ["non-reductive-physicalism", "functionalism", "multiple-realizability", "machine-state-functionalism", "analytic-functionalism", "representationalism-philosophy-of-mind", "biological-naturalism"] },
          { id: "epistemic-defenses", label: "Epistemic Defenses",
            description: "Concedes that Nagel's Bat, Mary's Room, and the Explanatory Gap feel vivid, yet keeps ontology 100% physical by locating the gap in our epistemology: special first-person concepts (Phenomenal Concepts Strategy) or practical know-how (Ability Hypothesis).",
            slugs: ["phenomenal-concepts-strategy", "ability-hypothesis"] },
          { id: "deflationary-empirical", label: "Deflationary & Empirical",
            description: "Questions whether irreducible qualia exist at all (Illusionism), replaces the central inner stage with parallel neural drafting (Multiple Drafts Model), or pivots from metaphysical leaps to tractable neuroscience (The Real Problem, Neurophenomenology).",
            slugs: ["illusionism", "multiple-drafts-model", "the-real-problem-of-consciousness", "neurophenomenology"] }
        ]
      },
      {
        id: "nonphysicalist", title: "4. Non-Physicalist Ontologies", subtitle: "Consciousness as fundamental", color: "var(--chart-4)",
        coreQuestion: "If standard physicalism cannot absorb subjective experience, what must reality contain at its fundamental level?",
        description: "Positions in this column take Column 2's anti-physicalist arguments as decisive and place experience (or proto-experience) among reality's fundamental furniture—raising new puzzles around mental causation and combination.",
        groups: [
          { id: "dualism-causation", label: "Dualism & Causation",
            description: "Treats mental properties or substances as ontologically distinct from physical reality (Anti-Physicalism, Dualism, Naturalistic Dualism). Its sharpest internal pressure is Epiphenomenalism under physical causal closure.",
            slugs: ["anti-physicalism", "dualism-substance--property", "naturalistic-dualism", "epiphenomenalism"] },
          { id: "panpsychism-monism", label: "Panpsychism & Monism",
            description: "Treats physics as describing only relational structure while placing consciousness as matter's intrinsic categorical ground (Russellian Monism, Panpsychism)—built bottom-up (Constitutive Panpsychism) or top-down (Cosmopsychism).",
            slugs: ["russellian-monism", "panpsychism", "constitutive-panpsychism", "cosmopsychism"] }
        ]
      }
    ],
    edges: [
      { id: "bat-redphys", from: "what-is-it-like-to-be-a-bat", to: "reductive-physicalism", kind: "challenge",
        title: "Subjective perspective resists third-person reduction",
        detail: "Nagel argues that physical reduction moves away from particular points of view toward greater objectivity—yet conscious experience essentially IS a subjective point of view. Reducing a bat's sonar phenomenology to objective neurophysiology therefore leaves out the very feature being explained." },
      { id: "bat-expgap", from: "what-is-it-like-to-be-a-bat", to: "explanatory-gap", kind: "support",
        title: "Originated modern explanatory-gap framing",
        detail: "Nagel's 1974 paper set the template for Joseph Levine's 'Explanatory Gap' (1983): even if mind–brain physicalism were true, we currently lack any intelligible conceptual bridge showing why objective physical processes yield subjective 'what-it-is-likeness'." },
      { id: "bat-hardprob", from: "what-is-it-like-to-be-a-bat", to: "hard-problem-of-consciousness", kind: "support",
        title: "Direct precursor to the Hard Problem",
        detail: "Chalmers's Hard Problem generalizes Nagel's bat challenge into a sharp division between 'easy problems' (cognitive functions like discrimination and report) and the 'hard problem' (why all that functional processing is accompanied by felt experience at all)." },
      { id: "mary-phys", from: "knowledge-argument-marys-room", to: "physicalism", kind: "challenge",
        title: "Complete physical facts seem to omit felt color",
        detail: "If Mary knows every physical, optical, and neuroscientific fact about color vision in her black-and-white room yet still learns something genuinely new upon seeing red, then not all facts are physical facts—directly challenging physicalism's completeness." },
      { id: "abil-mary", from: "ability-hypothesis", to: "knowledge-argument-marys-room", kind: "refine",
        title: "Replies Mary gains know-how, not new facts",
        detail: "The Ability Hypothesis concedes Mary gains something real upon leaving the room, but classifies it as practical know-how (abilities to recognize, imagine, and remember red) rather than new propositional facts—preserving physicalism." },
      { id: "pcs-mary", from: "phenomenal-concepts-strategy", to: "knowledge-argument-marys-room", kind: "refine",
        title: "Replies Mary grasps an old physical fact under a new concept",
        detail: "Instead of denying Mary gains propositional knowledge, the Phenomenal Concepts Strategy argues she learns the exact same physical brain fact through a new first-person mode of presentation—making the gap conceptual, not metaphysical." },
      { id: "pcs-expgap", from: "phenomenal-concepts-strategy", to: "explanatory-gap", kind: "refine",
        title: "Explains the gap via conceptual isolation",
        detail: "Because phenomenal concepts are formed directly through introspection and share no a priori conceptual ties with third-person neural concepts, an explanatory gap will always feel vivid even if conscious states are 100% physical." },
      { id: "zomb-supphys", from: "philosophical-zombies-zombie-argument", to: "supervenience-physicalism", kind: "challenge",
        title: "Conceivable physical duplicate without qualia",
        detail: "Supervenience Physicalism requires that any minimal physical duplicate of our world must duplicate our conscious states. The Zombie Argument claims a physically identical world devoid of qualia is coherently conceivable—and infers metaphysical possibility, refuting physical supervenience." },
      { id: "zomb-natdual", from: "philosophical-zombies-zombie-argument", to: "naturalistic-dualism", kind: "support",
        title: "Motivates fundamental psychophysical bridge laws",
        detail: "If zombies are metaphysically possible yet impossible under our universe's actual laws of nature, consciousness must be coupled to physics by contingent, fundamental psychophysical bridge laws—the defining thesis of Naturalistic Dualism." },
      { id: "kripke-mbit", from: "kripkes-modal-argument-against-identity-theory", to: "mindbrain-identity-theory", kind: "challenge",
        title: "Pain–brain identity feels contingent, violating necessity",
        detail: "Kripke argues that genuine identities between rigid designators (like water = H₂O) are metaphysically necessary. Because feeling painful IS pain, we cannot explain away the apparent contingency of pain = C-fiber firing the way we do for heat and molecular motion." },
      { id: "kripke-typeid", from: "kripkes-modal-argument-against-identity-theory", to: "type-identity-theory", kind: "challenge",
        title: "Targets kind-to-kind neural necessity",
        detail: "Specifically pressures strict Type-Identity Theory by arguing that 'pain = C-fiber firing' cannot be a necessary identity if C-fiber firing without pain (or pain without C-fibers) remains genuinely possible." },
      { id: "mr-typeid", from: "multiple-realizability", to: "type-identity-theory", kind: "challenge",
        title: "Same mental kind across radically different substrates",
        detail: "If octopuses, mammals, aliens, or future machines can experience pain using completely different physical hardware, then the mental kind 'pain' cannot be identical to a single human neural kind like C-fiber firing." },
      { id: "mr-func", from: "multiple-realizability", to: "functionalism", kind: "support",
        title: "Primary motivation for functional role definitions",
        detail: "Functionalism explains Multiple Realizability naturally: what makes a state 'pain' across diverse creatures is its shared causal/functional role (tissue damage → avoidance/distress), not the specific material implementing that role." },
      { id: "mr-tokenid", from: "multiple-realizability", to: "token-identity-theory", kind: "support",
        title: "Pushes identity theorists from types down to tokens",
        detail: "To survive Multiple Realizability without abandoning materialism, identity theorists retreat from Type-Identity to Token-Identity: each individual pain occurrence is still identical to some physical event, even if no single neural kind matches all pains." },
      { id: "invspec-func", from: "inverted-spectrum-argument", to: "functionalism", kind: "challenge",
        title: "Identical functional roles with swapped color qualia",
        detail: "If two people behave and process visual signals identically while one's felt 'red' matches the other's felt 'green', then causal/functional roles fail to fix phenomenal character—undermining pure Functionalism." },
      { id: "china-func", from: "china-brain-absent-qualia-argument", to: "functionalism", kind: "challenge",
        title: "Nation running functional table seems to lack qualia",
        detail: "Ned Block's China Brain imagines a billion citizens with radios reproducing a human brain's exact functional transition table. If this population lacks unified felt experience, bare functional isomorphism is insufficient for consciousness." },
      { id: "rep-invspec", from: "representationalism-philosophy-of-mind", to: "inverted-spectrum-argument", kind: "refine",
        title: "Ties qualia to representational content to block inversion",
        detail: "Strong Representationalism replies that phenomenal character just IS intentional/representational content: if two visual systems represent the exact same external color reflectance under normal conditions, their qualitative character cannot diverge invisibly." },
      { id: "ill-phreal", from: "illusionism", to: "phenomenal-realism", kind: "contrast",
        title: "Denies irreducible qualia as introspective misrepresentation",
        detail: "Deepest vertical fault line in the batch. Phenomenal Realism insists subjective qualitative feel is an undeniable datum; Illusionism counters that introspective systems schematically misrepresent complex neural discriminations as ineffable 'qualia'." },
      { id: "ill-hardprob", from: "illusionism", to: "hard-problem-of-consciousness", kind: "challenge",
        title: "Dissolves the Hard Problem into the 'illusion problem'",
        detail: "Instead of trying to bridge an unbridgeable gap to irreducible qualia, Illusionism replaces the Hard Problem with a tractable empirical question: why do physical cognitive architectures strongly judge and report that they possess ineffable phenomenal properties?" },
      { id: "mdm-cart", from: "multiple-drafts-model", to: "cartesian-theater", kind: "challenge",
        title: "Replaces a single central stage with parallel drafts",
        detail: "Dennett's Multiple Drafts Model dismantles the covert 'Cartesian Theater' assumption (a single finish line in the brain where experience comes together), proposing distributed, continuously revised neural drafts with no single central observer." },
      { id: "realprob-hardprob", from: "the-real-problem-of-consciousness", to: "hard-problem-of-consciousness", kind: "contrast",
        title: "Pivots from metaphysical leap to predictive neuro-mechanisms",
        detail: "Anil Seth's Real Problem sidesteps both strong anti-physicalism and extreme illusionism: systematically explaining, predicting, and controlling specific features of conscious experience via neuroscience so the metaphysical mystery dissolves." },
      { id: "hempel-phys", from: "hempels-dilemma-boundary-of-the-physical", to: "physicalism", kind: "challenge",
        title: "Current physics is incomplete; future physics is undefined",
        detail: "Hempel's Dilemma asks what 'physical' means: anchored to today's physics, physicalism is almost certainly false; anchored to an ideal future physics, it risks becoming vacuous—unless constrained by structural, non-mental, or coherence criteria." },
      { id: "epi-dual", from: "epiphenomenalism", to: "dualism-substance--property", kind: "challenge",
        title: "Causal closure threatens to make non-physical mind inert",
        detail: "If physical events already have sufficient physical causes (physical causal closure), positing non-physical mental properties pressures Dualism into Epiphenomenalism—leaving felt pains and choices causally powerless." },
      { id: "russ-pan", from: "russellian-monism", to: "panpsychism", kind: "support",
        title: "Places experience as physics's intrinsic categorical ground",
        detail: "Russellian Monism gives Panpsychism its sharpest contemporary motivation: physics tells us only what matter does (relational structure), leaving open what matter IS intrinsically—a natural home for micro-experiential qualities." },
      { id: "russ-epi", from: "russellian-monism", to: "epiphenomenalism", kind: "refine",
        title: "Restores causal efficacy via the intrinsic nature of matter",
        detail: "Unlike Property Dualism—where non-physical qualia float above a causally closed physical world—Russellian Monism embeds phenomenal properties inside the categorical basis of physical dispositions themselves." },
      { id: "cpan-cosmo", from: "constitutive-panpsychism", to: "cosmopsychism", kind: "contrast",
        title: "Bottom-up micro-subjects vs. top-down cosmic subject",
        detail: "Both are panpsychist architectures that invert the direction of grounding: Constitutive Panpsychism builds human minds bottom-up from micro-subjects (combination problem), whereas Cosmopsychism grounds them top-down in a conscious cosmos (decombination problem)." },
      { id: "red-nonred", from: "reductive-physicalism", to: "non-reductive-physicalism", kind: "contrast",
        title: "Strict neural reduction vs. autonomous mental kinds",
        detail: "Reductive Physicalism collapses mental properties into lower-level physical kinds; Non-Reductive Physicalism keeps concrete ontology physical while defending autonomous higher-level mental kinds." },
      { id: "type-token", from: "type-identity-theory", to: "token-identity-theory", kind: "contrast",
        title: "Kind-to-kind identity vs. individual event identity",
        detail: "Type-Identity equates general mental categories ('pain') with general neural categories ('C-fiber firing'); Token-Identity only identifies each particular dated mental occurrence with some physical brain event." },
      { id: "mach-anal", from: "machine-state-functionalism", to: "analytic-functionalism", kind: "contrast",
        title: "Formal Turing table vs. a priori folk-causal roles",
        detail: "Machine-State Functionalism models minds rigidly as probabilistic finite-state automata, whereas Analytic Functionalism defines mental terms via the commonsense causal network of folk psychology." },
      { id: "acc-phen", from: "access-consciousness", to: "phenomenal-consciousness", kind: "contrast",
        title: "Global cognitive availability vs. felt what-it-is-likeness",
        detail: "Access Consciousness is functional—information poised for reasoning, decision, and report. Phenomenal Consciousness is experiential feel. A key contemporary question (especially for AI) is whether either occurs without the other." },
      { id: "bio-func", from: "biological-naturalism", to: "functionalism", kind: "contrast",
        title: "Biological causal powers vs. substrate-neutral computation",
        detail: "Searle's Biological Naturalism rejects Functionalism's substrate neutrality, arguing brains produce consciousness via specific neurobiological causal powers, not merely by running an abstract syntactic program." },
      { id: "bio-dual", from: "biological-naturalism", to: "dualism-substance--property", kind: "contrast",
        title: "First-person irreducibility without two realms",
        detail: "Biological Naturalism agrees with Dualism that conscious states have a real first-person ontology irreducible to third-person descriptions, yet rejects Dualism by insisting consciousness is a higher-level biological brain feature." }
    ],
    compass: {
      subtitle: "Plots 27 rival theories of mind by Ontology (X) vs. Realism about Qualia (Y) so philosophical similarity = proximity.",
      xLeft: "← Strict Physicalism / Reduction",
      xMid: "ONTOLOGICAL COMMITMENT",
      xRight: "Fundamental / Irreducible Mind →",
      yTop: "↑ Robust Phenomenal Realism ('What-it-is-like' is irreducibly real)",
      yLabel: "ATTITUDE TO QUALIA",
      quadrants: [
        "REALIST PHYSICALISM (Epistemic & Non-Reductive)",
        "FUNDAMENTAL CONSCIOUSNESS (Dualism & Panpsychism)",
        "DEFLATIONARY & REDUCTIVE PHYSICALISM",
        "UNPOPULATED REGION"
      ],
      tip: "Notice how Phenomenal Concepts Strategy sits top-left (high realism, yet physicalist) while Illusionism sits bottom-left — a distinction invisible in a flat list.",
      nodes: [
        { slug: "illusionism", x: 10, y: 10, camp: "Deflationary", col: "var(--chart-3)" },
        { slug: "multiple-drafts-model", x: 18, y: 18, camp: "Deflationary", col: "var(--chart-3)" },
        { slug: "the-real-problem-of-consciousness", x: 26, y: 36, camp: "Deflationary", col: "var(--chart-3)" },
        { slug: "neurophenomenology", x: 40, y: 52, camp: "Empirical", col: "var(--chart-2)" },
        { slug: "reductive-physicalism", x: 14, y: 34, camp: "Identity", col: "var(--chart-2)" },
        { slug: "type-identity-theory", x: 12, y: 46, camp: "Identity", col: "var(--chart-2)" },
        { slug: "mindbrain-identity-theory", x: 19, y: 42, camp: "Identity", col: "var(--chart-2)" },
        { slug: "physicalism", x: 22, y: 50, camp: "Identity", col: "var(--chart-2)" },
        { slug: "token-identity-theory", x: 29, y: 54, camp: "Identity", col: "var(--chart-2)" },
        { slug: "supervenience-physicalism", x: 34, y: 58, camp: "Identity", col: "var(--chart-2)" },
        { slug: "machine-state-functionalism", x: 23, y: 27, camp: "Functionalism", col: "var(--chart-1)" },
        { slug: "analytic-functionalism", x: 31, y: 31, camp: "Functionalism", col: "var(--chart-1)" },
        { slug: "functionalism", x: 36, y: 40, camp: "Functionalism", col: "var(--chart-1)" },
        { slug: "representationalism-philosophy-of-mind", x: 42, y: 44, camp: "Functionalism", col: "var(--chart-1)" },
        { slug: "non-reductive-physicalism", x: 42, y: 65, camp: "Non-Reductive", col: "var(--chart-1)" },
        { slug: "ability-hypothesis", x: 19, y: 63, camp: "Epistemic", col: "var(--warning)" },
        { slug: "phenomenal-concepts-strategy", x: 28, y: 76, camp: "Epistemic", col: "var(--warning)" },
        { slug: "biological-naturalism", x: 48, y: 78, camp: "Non-Reductive", col: "var(--chart-1)" },
        { slug: "phenomenal-realism", x: 56, y: 92, camp: "Realist", col: "var(--foreground)" },
        { slug: "russellian-monism", x: 64, y: 80, camp: "Monism", col: "var(--chart-4)" },
        { slug: "panpsychism", x: 75, y: 88, camp: "Monism", col: "var(--chart-4)" },
        { slug: "constitutive-panpsychism", x: 70, y: 72, camp: "Monism", col: "var(--chart-4)" },
        { slug: "cosmopsychism", x: 84, y: 74, camp: "Monism", col: "var(--chart-4)" },
        { slug: "anti-physicalism", x: 77, y: 59, camp: "Dualism", col: "var(--error)" },
        { slug: "naturalistic-dualism", x: 86, y: 88, camp: "Dualism", col: "var(--error)" },
        { slug: "dualism-substance--property", x: 91, y: 79, camp: "Dualism", col: "var(--error)" },
        { slug: "epiphenomenalism", x: 88, y: 63, camp: "Dualism", col: "var(--error)" }
      ],
      pressures: [
        { slug: "what-is-it-like-to-be-a-bat", x1: 18, y1: 42, x2: 52, y2: 84 },
        { slug: "knowledge-argument-marys-room", x1: 20, y1: 48, x2: 68, y2: 78 },
        { slug: "philosophical-zombies-zombie-argument", x1: 35, y1: 58, x2: 84, y2: 85 },
        { slug: "multiple-realizability", x1: 14, y1: 46, x2: 36, y2: 41 },
        { slug: "inverted-spectrum-argument", x1: 36, y1: 36, x2: 52, y2: 72 },
        { slug: "china-brain-absent-qualia-argument", x1: 28, y1: 29, x2: 47, y2: 74 }
      ]
    },
    tree: {
      rootSlug: "mindbody-problem",
      question: "How does subjective consciousness fit into a physical universe?",
      children: [
        {
          branchLabel: "NO — Irreducible qualia are an introspective illusion (Deflationary)",
          color: "var(--chart-3)",
          pressure: ["hard-problem-of-consciousness", "cartesian-theater"],
          nodes: ["illusionism", "multiple-drafts-model", "the-real-problem-of-consciousness", "representationalism-philosophy-of-mind"]
        },
        {
          branchLabel: "YES — Phenomenal consciousness is genuinely real (Phenomenal Realism)",
          slug: "phenomenal-realism", color: "var(--chart-1)",
          pressure: ["what-is-it-like-to-be-a-bat", "qualia", "access-consciousness-vs-phenomenal-consciousness-block"],
          children: [
            {
              branchLabel: "Keep Physicalism (Everything is ultimately physical)",
              slug: "physicalism", color: "var(--chart-2)",
              pressure: ["knowledge-argument-marys-room", "hempels-dilemma-boundary-of-the-physical", "explanatory-gap"],
              children: [
                { branchLabel: "Reductive / Identity (Mental = Neural)", color: "var(--chart-2)",
                  pressure: ["kripkes-modal-argument-against-identity-theory", "multiple-realizability"],
                  nodes: ["reductive-physicalism", "mindbrain-identity-theory", "type-identity-theory", "token-identity-theory", "supervenience-physicalism"] },
                { branchLabel: "Non-Reductive & Functional Role (Substrate-Neutral or Biological)", color: "var(--chart-1)",
                  pressure: ["inverted-spectrum-argument", "china-brain-absent-qualia-argument"],
                  nodes: ["non-reductive-physicalism", "functionalism", "multiple-realizability", "machine-state-functionalism", "analytic-functionalism", "biological-naturalism", "neurophenomenology"] },
                { branchLabel: "Epistemic Escape Hatches (Gap is in concepts/abilities, not reality)", color: "var(--warning)",
                  pressure: ["knowledge-argument-marys-room"],
                  nodes: ["phenomenal-concepts-strategy", "ability-hypothesis"] }
              ]
            },
            {
              branchLabel: "Reject Physicalism (Consciousness is metaphysically fundamental)",
              slug: "anti-physicalism", color: "var(--chart-4)",
              pressure: ["philosophical-zombies-zombie-argument", "irreducible-phenomenal-properties"],
              children: [
                { branchLabel: "Dualist Wing (Mental properties distinct from physical)", color: "var(--error)",
                  pressure: ["epiphenomenalism"],
                  nodes: ["dualism-substance--property", "naturalistic-dualism", "epiphenomenalism"] },
                { branchLabel: "Fundamental Mind / Monist Wing (Matter's intrinsic nature is experiential)", color: "var(--chart-4)",
                  pressure: ["russellian-monism"],
                  nodes: ["russellian-monism", "panpsychism", "constitutive-panpsychism", "cosmopsychism"] }
              ]
            }
          ]
        }
      ]
    },
    scorecard: {
      rowHeader: "Theory / Strategy",
      cols: [
        "what-is-it-like-to-be-a-bat", "knowledge-argument-marys-room", "philosophical-zombies-zombie-argument",
        "kripkes-modal-argument-against-identity-theory", "multiple-realizability", "inverted-spectrum-argument",
        "china-brain-absent-qualia-argument"
      ],
      rows: [
        { slug: "type-identity-theory", cells: {
          "what-is-it-like-to-be-a-bat": ["V", "Targeted directly: objective neurobiology misses first-person bat perspective."],
          "knowledge-argument-marys-room": ["V", "Mary knows all brain-type facts yet seems to learn something new."],
          "philosophical-zombies-zombie-argument": ["V", "Denies zombies are metaphysically possible; must explain away conceivability."],
          "kripkes-modal-argument-against-identity-theory": ["V", "Direct target: pain–C-fiber identity seems contingent, violating rigid-designator necessity."],
          "multiple-realizability": ["V", "Direct target: octopuses or silicon minds could feel pain without human C-fibers."],
          "inverted-spectrum-argument": ["E", "Can tie red-experience to specific neural type rather than behavioral role."],
          "china-brain-absent-qualia-argument": ["E", "Agrees China Brain lacks qualia because it lacks the right neural hardware."]
        }},
        { slug: "token-identity-theory", cells: {
          "what-is-it-like-to-be-a-bat": ["V", "Still leaves unexplained why physical tokens have subjective feel."],
          "knowledge-argument-marys-room": ["V", "Must lean on epistemic defenses (e.g., phenomenal concepts) to answer Mary."],
          "philosophical-zombies-zombie-argument": ["V", "Needs physical facts to necessitate phenomenal tokens."],
          "kripkes-modal-argument-against-identity-theory": ["V", "Modal intuitions still challenge identity of this exact pain token with this brain event."],
          "multiple-realizability": ["M", "Explicitly weakened from type-identity to accommodate cross-species realization."],
          "inverted-spectrum-argument": ["N", "Does not by itself specify whether functional duplicates share qualia."],
          "china-brain-absent-qualia-argument": ["N", "Silent unless paired with a theory of which physical tokens count as conscious."]
        }},
        { slug: "functionalism", cells: {
          "what-is-it-like-to-be-a-bat": ["V", "Third-person causal roles still seem to leave out 'what it is like'."],
          "knowledge-argument-marys-room": ["V", "Mary can know every functional role of color processing in black-and-white."],
          "philosophical-zombies-zombie-argument": ["V", "Functional duplicates without qualia are the exact zombie intuition."],
          "kripkes-modal-argument-against-identity-theory": ["E", "Sidesteps neural-type rigidity by defining mind via functional role."],
          "multiple-realizability": ["M", "Core pillar: substrate-neutral causal roles explain multiple realizability naturally."],
          "inverted-spectrum-argument": ["V", "Direct target: identical functional input/output roles with swapped color qualia."],
          "china-brain-absent-qualia-argument": ["V", "Direct target: nation running functional lookup table seems devoid of experience."]
        }},
        { slug: "non-reductive-physicalism", cells: {
          "what-is-it-like-to-be-a-bat": ["V", "Acknowledges irreducibility of higher-level descriptions, but gap remains."],
          "knowledge-argument-marys-room": ["E", "Often pairs with Phenomenal Concepts Strategy to protect physical supervenience."],
          "philosophical-zombies-zombie-argument": ["V", "Threatens supervenience; also faces causal exclusion / epiphenomenalism worry."],
          "kripkes-modal-argument-against-identity-theory": ["E", "Avoids strict type-identity, though modal gap still presses supervenience."],
          "multiple-realizability": ["M", "Motivated by autonomy of psychological kinds across physical substrates."],
          "inverted-spectrum-argument": ["V", "Must explain why same physical/functional base guarantees same qualitative feel."],
          "china-brain-absent-qualia-argument": ["E", "Can require richer organizational or biological realizers than toy lookup tables."]
        }},
        { slug: "phenomenal-concepts-strategy", cells: {
          "what-is-it-like-to-be-a-bat": ["E", "Explains bat gap as perspectival concepts rather than non-physical facts."],
          "knowledge-argument-marys-room": ["E", "Flagship reply: Mary learns an old physical fact under a new phenomenal concept."],
          "philosophical-zombies-zombie-argument": ["E", "Explains zombie conceivability via conceptual isolation, blocking metaphysical dualism."],
          "kripkes-modal-argument-against-identity-theory": ["E", "Explains why pain–brain identity feels contingent without actually being contingent."],
          "multiple-realizability": ["N", "Compatible with either functionalist or neuro-physicalist underlying ontology."],
          "inverted-spectrum-argument": ["E", "Treats spectrum inversion as conceptual possibility, not necessarily metaphysical."],
          "china-brain-absent-qualia-argument": ["N", "Epistemic strategy rather than a criterion for which systems are conscious."]
        }},
        { slug: "ability-hypothesis", cells: {
          "what-is-it-like-to-be-a-bat": ["E", "We lack the imaginative ability to adopt bat echolocation, not missing metaphysical facts."],
          "knowledge-argument-marys-room": ["E", "Designed specifically for Mary: she gains abilities (recognize/imagine red), not new facts."],
          "philosophical-zombies-zombie-argument": ["N", "Less direct against modal conceivability than against epistemic knowledge arguments."],
          "kripkes-modal-argument-against-identity-theory": ["N", "Does not directly answer Kripke's rigid-designator modal argument."],
          "multiple-realizability": ["N", "Compatible with any physicalist base."],
          "inverted-spectrum-argument": ["E", "Reframes qualia differences as discriminative/imaginative dispositions."],
          "china-brain-absent-qualia-argument": ["N", "Not directly aimed at absent-qualia functionalist objections."]
        }},
        { slug: "illusionism", cells: {
          "what-is-it-like-to-be-a-bat": ["D", "Dissolves: 'what-it-is-like' as an ineffable inner property is an introspective misrepresentation."],
          "knowledge-argument-marys-room": ["D", "Dissolves: Mary acquires new reactive/introspective dispositions, not non-physical qualia."],
          "philosophical-zombies-zombie-argument": ["D", "Dissolves: in the Chalmers sense of irreducible qualia, we already are 'zombies' with quasi-phenomenal models."],
          "kripkes-modal-argument-against-identity-theory": ["D", "Rejects the premise that introspection reveals the essence of pain as a primitive quale."],
          "multiple-realizability": ["M", "Comfortably substrate-neutral and allied with functionalism / Multiple Drafts."],
          "inverted-spectrum-argument": ["D", "Denies there is any behaviorally undetectable 'mental paint' to invert."],
          "china-brain-absent-qualia-argument": ["D", "Bites the bullet or rejects intuition pump as Cartesian Theater residue."]
        }},
        { slug: "representationalism-philosophy-of-mind", cells: {
          "what-is-it-like-to-be-a-bat": ["E", "Bat experience = distinctive representational content of echolocation space."],
          "knowledge-argument-marys-room": ["E", "Mary enters a new non-conceptual representational mode of external color properties."],
          "philosophical-zombies-zombie-argument": ["E", "Argues physical + representational duplicates couldn't lack phenomenal character."],
          "kripkes-modal-argument-against-identity-theory": ["E", "Shifts identity from neural type to intentional/representational content."],
          "multiple-realizability": ["M", "Different substrates can instantiate the same representational contents."],
          "inverted-spectrum-argument": ["E", "Primary reply: same external color represented → same phenomenal character."],
          "china-brain-absent-qualia-argument": ["E", "Requires genuine intentional/teleological representation, not mere radio mimicry."]
        }},
        { slug: "biological-naturalism", cells: {
          "what-is-it-like-to-be-a-bat": ["M", "Agrees first-person ontology is real and irreducible to third-person descriptions."],
          "knowledge-argument-marys-room": ["E", "Accepts first-person reality while insisting it is wholly biological, not dualist."],
          "philosophical-zombies-zombie-argument": ["E", "Denies a biologically identical brain could lack consciousness (causally sufficient)."],
          "kripkes-modal-argument-against-identity-theory": ["N", "Distinguishes causal realization by biology from naive type-identity."],
          "multiple-realizability": ["V", "Skeptical of pure silicon/abstract realization; emphasizes biological causal powers."],
          "inverted-spectrum-argument": ["E", "Because biology fixes phenomenology, functional mimicry doesn't determine qualia."],
          "china-brain-absent-qualia-argument": ["M", "Strongly agrees (parallels Chinese Room): pure functionalism misses biology."]
        }},
        { slug: "dualism-substance--property", cells: {
          "what-is-it-like-to-be-a-bat": ["M", "Embraces: subjective point of view proves mind exceeds objective physics."],
          "knowledge-argument-marys-room": ["M", "Embraces: Mary genuinely discovers a non-physical phenomenal fact."],
          "philosophical-zombies-zombie-argument": ["M", "Flagship weapon: conceivability of zombies implies non-physical mental properties."],
          "kripkes-modal-argument-against-identity-theory": ["M", "Embraces modal distinctness of pain from neural firing."],
          "multiple-realizability": ["N", "Non-physical properties aren't tied to one neural type, but causal interaction is hard."],
          "inverted-spectrum-argument": ["M", "Naturally accommodates qualia varying independently of functional roles."],
          "china-brain-absent-qualia-argument": ["M", "Agrees functional organization alone does not suffice for consciousness."]
        }},
        { slug: "naturalistic-dualism", cells: {
          "what-is-it-like-to-be-a-bat": ["M", "Takes subjective experience as fundamental datum requiring psychophysical bridge laws."],
          "knowledge-argument-marys-room": ["M", "Accepts Mary learns new fundamental phenomenal truths."],
          "philosophical-zombies-zombie-argument": ["M", "Chalmers's own flagship argument motivating nomological-only psychophysical laws."],
          "kripkes-modal-argument-against-identity-theory": ["M", "Builds directly on Kripkean modal semantics (2D semantics)."],
          "multiple-realizability": ["M", "Organizational Invariance embraces functional invariance via bridge laws."],
          "inverted-spectrum-argument": ["E", "Metaphysically possible in other worlds, though ruled out nomologically in ours."],
          "china-brain-absent-qualia-argument": ["E", "Bites the bullet via organizational invariance if functional structure truly matches."]
        }},
        { slug: "russellian-monism", cells: {
          "what-is-it-like-to-be-a-bat": ["M", "Physics captures relational structure; consciousness is the intrinsic categorical nature."],
          "knowledge-argument-marys-room": ["M", "Mary knew all structural/relational physics, missing the intrinsic quiddities."],
          "philosophical-zombies-zombie-argument": ["E", "Structural zombies are conceivable, but full intrinsic-nature duplicates cannot be zombies."],
          "kripkes-modal-argument-against-identity-theory": ["E", "Reconciles modal gap with monism via ignorance of matter's intrinsic ground."],
          "multiple-realizability": ["N", "Faces the combination problem: how micro-quiddities yield macro-minds across substrates."],
          "inverted-spectrum-argument": ["M", "Intrinsic qualities explain why qualitative feel outstrips bare relational structure."],
          "china-brain-absent-qualia-argument": ["M", "Explains why bare relational structure doesn't automatically instantiate unified macro-qualia."]
        }},
        { slug: "panpsychism", cells: {
          "what-is-it-like-to-be-a-bat": ["M", "Treats experience as fundamental and ubiquitous rather than emerging from dead matter."],
          "knowledge-argument-marys-room": ["M", "Accepts irreducible experiential facts that structural physics omits."],
          "philosophical-zombies-zombie-argument": ["M", "Rejects standard physicalism while seeking causal integration without dualism."],
          "kripkes-modal-argument-against-identity-theory": ["M", "Avoids reductive mind-brain identification."],
          "multiple-realizability": ["N", "Trades emergence problem for the combination / decombination problem."],
          "inverted-spectrum-argument": ["M", "Affirms intrinsic qualitative character beyond functional roles."],
          "china-brain-absent-qualia-argument": ["M", "Denies mere functional choreography creates a unified macro-subject."]
        }}
      ]
    }
  },

  // =========================================================================
  // 2. D1U1.1 — SKEPTICISM, PERCEPTION, PREDICTIVE PROCESSING & HOLISM (30)
  // =========================================================================
  "d1u1-1": {
    guideDoc: "core/group_maps/d1u1_1_dialectical_map.md",
    short: {
      "skepticism-philosophical": "Skepticism",
      "cogito-ergo-sum": "Cogito, Ergo Sum",
      "simulation-hypothesis": "Simulation Hyp.",
      "rationalism-vs-empiricism": "Rationalism vs. Emp.",
      "a-priori-vs-a-posteriori-knowledge": "A Priori vs. Post.",
      "synthetic-a-priori": "Synthetic A Priori",
      "transcendental-idealism": "Transcend. Idealism",
      "isolation-objection-to-coherentism": "Isolation Objection",
      "myth-of-the-given": "Myth of the Given",
      "space-of-reasons-vs-space-of-causes-sellars": "Reasons vs. Causes",
      "internalism-vs-externalism-epistemology": "Internal vs. External",
      "quinean-holism-web-of-belief": "Quinean Holism",
      "analyticsynthetic-distinction": "Analytic–Synthetic",
      "underdetermination-of-scientific-theory": "Underdetermination",
      "naturalized-epistemology": "Naturalized Epist.",
      "bayesian-epistemology": "Bayesian Epist.",
      "predictive-processing": "Predictive Proc.",
      "free-energy-principle": "Free Energy Princ.",
      "interface-theory-of-perception": "Interface Theory",
      "evolutionary-epistemology": "Evolutionary Epist.",
      "evolutionary-kantianism": "Evol. Kantianism",
      "manifest-image-vs-scientific-image": "Manifest vs. Sci.",
      "epistemic-structural-realism": "Epist. Struct. Realism"
    },
    guide: {
      title: "D1U1.1 — Skepticism, Perception, Predictive Processing & Holism",
      question: "How can evolved, fallible minds achieve genuine knowledge of reality despite radical skeptical doubt?",
      summary: "Traces epistemology's historical and scientific evolution left-to-right: from skeptical threats and classical axes (Col 1), through Cartesian/Kantian architectures and 20th-century critiques (Col 2), into holistic and probabilistic belief-updating (Col 3), and finally to predictive cognitive neuroscience and Epistemic Structural Realism (Col 4).",
      flow: [
        "Col 1 → Col 2: Radical skepticism and classical distinctions drove early modern quests for infallible foundations (Cogito, Foundationalism) and Kantian a priori structure—before Sellars and Quine dismantled naive givens.",
        "Col 2 → Col 3: Rejecting foundationalism without collapsing into skepticism leads to revisable webs of belief (Coherentism, Quinean Holism, Fallibilism) updated via Bayesianism and Abduction.",
        "Col 3 → Col 4: Naturalized epistemology merges with brain science (Predictive Processing, Free Energy, Markov Blankets, Evolutionary Kantianism) and yields a disciplined realism (Epistemic Structural Realism) fusing Manifest and Scientific Images."
      ]
    },
    lanes: [
      {
        id: "doubt-axes", title: "1. Skepticism & Framing", subtitle: "Doubt & classic fault lines", color: "var(--error)",
        coreQuestion: "Why might appearances systematically mislead us—and along what axes do theories of knowledge divide?",
        description: "Sets up both the sharpest threats to external-world knowledge (skepticism, simulation, underdetermination, evolutionary interface illusions) and the classical conceptual distinctions structuring every epistemological debate.",
        groups: [
          { id: "radical-doubt", label: "Radical Doubt & Illusion",
            description: "Challenges arguing that sensory appearances and finite evidence systematically underdetermine or hide mind-independent reality: Skepticism, Simulation Hypothesis, Underdetermination of Scientific Theory, and Hoffman's Interface Theory of Perception.",
            slugs: ["skepticism-philosophical", "simulation-hypothesis", "underdetermination-of-scientific-theory", "interface-theory-of-perception"] },
          { id: "classical-axes", label: "Classical Epistemic Axes",
            description: "The four structural divisions sorting theories of justification and knowledge: Rationalism vs. Empiricism, A Priori vs. A Posteriori, the Analytic–Synthetic Distinction, and Internalism vs. Externalism.",
            slugs: ["rationalism-vs-empiricism", "a-priori-vs-a-posteriori-knowledge", "analyticsynthetic-distinction", "internalism-vs-externalism-epistemology"] }
        ]
      },
      {
        id: "classical-crit", title: "2. Foundations & Critiques", subtitle: "Classical builds & breakdowns", color: "var(--chart-4)",
        coreQuestion: "Can knowledge rest on infallible foundations or a priori cognitive structures—and where do those classical architectures crack?",
        description: "Covers the grand early-modern answers to skepticism (Descartes's Cogito/Foundationalism and Kant's Transcendental Idealism) alongside the 20th-century critiques that forced epistemology toward holism and naturalism.",
        groups: [
          { id: "foundations-kant", label: "Foundations & Kantian Synthesis",
            description: "Classical anti-skeptical blueprints: Descartes's Cogito anchoring hierarchical Foundationalism, and Kant's revolution proposing Synthetic A Priori forms of sensibility and understanding inside Transcendental Idealism.",
            slugs: ["cogito-ergo-sum", "foundationalism", "synthetic-a-priori", "transcendental-idealism"] },
          { id: "structural-critiques", label: "Structural Critiques",
            description: "Landmarks exposing the limits of both naive foundations and pure coherence: Sellars's Myth of the Given (no raw pre-conceptual justifying bedrock), the Isolation Objection (pure coherentism risks spinning frictionlessly), and Space of Reasons vs. Space of Causes.",
            slugs: ["myth-of-the-given", "isolation-objection-to-coherentism", "space-of-reasons-vs-space-of-causes-sellars"] }
        ]
      },
      {
        id: "holistic-prob", title: "3. Holism & Probabilistic Updating", subtitle: "Webs, fallibility & inference", color: "var(--chart-1)",
        coreQuestion: "Without infallible foundations, how can an evolving web of beliefs justify itself and track truth?",
        description: "Rebuilds epistemology as a self-correcting network rather than a pyramid: Quinean holism, fallibilism, and naturalized inquiry powered by Bayesian updating, abduction, and reliable causal processes.",
        groups: [
          { id: "web-fallibility", label: "Web & Fallibility",
            description: "Replaces indubitable bedrock with revisable networks: Coherentism and Quinean Holism (Web of Belief) embrace Fallibilism and Naturalized Epistemology, treating knowledge inquiry as continuous with empirical science.",
            slugs: ["coherentism", "quinean-holism-web-of-belief", "fallibilism", "naturalized-epistemology"] },
          { id: "inference-engines", label: "Inference & Reliability",
            description: "Concrete mechanisms explaining how fallible webs earn justification and converge on truth: Bayesian Epistemology (graded credences), Abduction (inference to the best explanation), and externalist Reliabilism.",
            slugs: ["bayesian-epistemology", "abduction", "reliabilism"] }
        ]
      },
      {
        id: "cog-realist", title: "4. Predictive Mind & Structural Realism", subtitle: "Cognitive & scientific synthesis", color: "var(--chart-2)",
        coreQuestion: "How do evolved predictive brains model hidden causes—and how much of reality do mature scientific theories truly capture?",
        description: "Bridges philosophy of knowledge to computational neuroscience, evolutionary biology, and philosophy of science—synthesizing everyday experience with the relational structure uncovered by mature physics.",
        groups: [
          { id: "predictive-evol", label: "Predictive & Evolutionary Mind",
            description: "Naturalizes Kant's active mind inside biology and information theory: Predictive Processing, the Free Energy Principle, and Markov Blankets formalize bounded inference, while Evolutionary Epistemology and Evolutionary Kantianism explain why evolved priors fit the world.",
            slugs: ["predictive-processing", "free-energy-principle", "markov-blanket", "evolutionary-epistemology", "evolutionary-kantianism"] },
          { id: "realist-bridge", label: "Bridging to Reality",
            description: "Synthesizes human lived perspective with mature science via Sellars's Manifest Image vs. Scientific Image, steering past naive Scientific Realism into Epistemic Structural Realism (knowing reality's relational structure even as ontologies shift).",
            slugs: ["manifest-image-vs-scientific-image", "scientific-realism", "epistemic-structural-realism"] }
        ]
      }
    ],
    edges: [
      { id: "skep-cogito", from: "skepticism-philosophical", to: "cogito-ergo-sum", kind: "challenge",
        title: "Radical doubt provokes Descartes's search for an indubitable anchor",
        detail: "Methodological skepticism strips away sensory and mathematical beliefs until only the act of doubting/thinking itself resists doubt—generating 'Cogito, ergo sum' as Foundationalism's supposed bedrock." },
      { id: "cogito-found", from: "cogito-ergo-sum", to: "foundationalism", kind: "support",
        title: "Classic rationalist anchor for hierarchical justification",
        detail: "Descartes treated the Cogito as an infallible, self-justifying basic belief from which the rest of human knowledge could be reconstructed deductively." },
      { id: "given-found", from: "myth-of-the-given", to: "foundationalism", kind: "challenge",
        title: "Dismantles raw, pre-conceptual sensory bedrock",
        detail: "Sellars showed that empiricist foundationalism demands the impossible: a sensory state that is simultaneously wholly pre-conceptual (outside language/inference) yet already capable of logically justifying beliefs." },
      { id: "found-coh", from: "foundationalism", to: "coherentism", kind: "contrast",
        title: "Pyramid of basic beliefs vs. self-supporting network",
        detail: "Foundationalism stops the epistemic regress with privileged basic beliefs; Coherentism replaces the pyramid with mutual explanatory and logical support across an entire belief system." },
      { id: "iso-coh", from: "isolation-objection-to-coherentism", to: "coherentism", kind: "challenge",
        title: "Pure internal coherence can float free of reality",
        detail: "An internally consistent fairy tale or hallucination can be maximally coherent without matching the external world—pushing coherentists toward Quinean Holism, empirical input constraints, and Bayesian/predictive feedback." },
      { id: "quine-ansyn", from: "quinean-holism-web-of-belief", to: "analyticsynthetic-distinction", kind: "challenge",
        title: "Collapses sharp border between truths of meaning and fact",
        detail: "In 'Two Dogmas of Empiricism', Quine argued that no sharp line separates analytic truths from synthetic empirical claims; every belief in the web—even logic and math—is in principle revisable under stubborn sensory pressure." },
      { id: "quine-nat", from: "quinean-holism-web-of-belief", to: "naturalized-epistemology", kind: "support",
        title: "Turns epistemology from a priori first philosophy into science",
        detail: "Once there is no privileged a priori foundation standing outside science, epistemology becomes a chapter of empirical psychology, biology, and cognitive science studying how real organisms build reliable models." },
      { id: "quine-under", from: "underdetermination-of-scientific-theory", to: "quinean-holism-web-of-belief", kind: "support",
        title: "Holism explains why evidence never refutes a single claim alone",
        detail: "Because theories face the tribunal of experience as whole webs, discordant observations can always be accommodated by adjusting auxiliary hypotheses—linking Duhem–Quine holism directly to theoretical underdetermination." },
      { id: "fall-found", from: "fallibilism", to: "foundationalism", kind: "contrast",
        title: "Rational justification without Cartesian infallibility",
        detail: "Fallibilism breaks Descartes's assumption that knowledge requires absolute certainty: we can be genuinely justified and rationally confident while holding every belief open to future revision." },
      { id: "kant-ratemp", from: "transcendental-idealism", to: "rationalism-vs-empiricism", kind: "refine",
        title: "Synthesizes innate form with sensory content",
        detail: "Kant transcended the Rationalism vs. Empiricism stalemate: concepts without intuitions are empty, intuitions without concepts are blind—mind contributes structuring frameworks while experience supplies raw content." },
      { id: "evkant-kant", from: "evolutionary-kantianism", to: "transcendental-idealism", kind: "refine",
        title: "Naturalizes individual a priori structures as species a posteriori",
        detail: "Evolutionary Kantianism reframes Kant's innate mental structures (space, time, causality) not as immutable metaphysical necessities, but as evolved biological priors shaped by millions of years of ancestral interaction with reality." },
      { id: "inter-evep", from: "interface-theory-of-perception", to: "evolutionary-epistemology", kind: "challenge",
        title: "Fitness payoffs can beat veridical truth in natural selection",
        detail: "Donald Hoffman radicalizes evolutionary epistemology: natural selection optimizes survival payoffs, not literal truth—comparing perception to a desktop icon interface that hides reality's true underlying circuitry." },
      { id: "pp-given", from: "predictive-processing", to: "myth-of-the-given", kind: "support",
        title: "Neuroscience confirms perception is model-laden, never 'raw given'",
        detail: "Predictive Processing provides empirical backing for Sellars: brains do not passively absorb raw sensory givens; they actively generate top-down predictions and only propagate bottom-up prediction errors." },
      { id: "fep-pp", from: "free-energy-principle", to: "predictive-processing", kind: "support",
        title: "Mathematical backbone for hierarchical predictive brains",
        detail: "Friston's Free Energy Principle formalizes why any self-organizing system maintaining its boundary must minimize variational surprise—yielding Predictive Processing as its cortical implementation." },
      { id: "mb-fep", from: "markov-blanket", to: "free-energy-principle", kind: "support",
        title: "Statistical boundary defining self vs. external world",
        detail: "A Markov Blanket separates internal states from external hidden causes via sensory and active states, giving Predictive Processing a rigorous mathematical interface between mind and world." },
      { id: "bayes-pp", from: "bayesian-epistemology", to: "predictive-processing", kind: "support",
        title: "Normative probability updating implemented in neural hierarchies",
        detail: "Predictive Processing models the cortex as an approximate hierarchical Bayesian engine combining precision-weighted prior expectations with sensory likelihoods." },
      { id: "abduct-skep", from: "abduction", to: "skepticism-philosophical", kind: "refine",
        title: "Real external world beats skeptical scenarios as best explanation",
        detail: "Even if skeptical hypotheses (evil demons, brains in vats) are logically consistent with experience, Abduction favors a stable external physical world as a far simpler, more unified, and non-ad-hoc explanation." },
      { id: "sim-skep", from: "simulation-hypothesis", to: "skepticism-philosophical", kind: "support",
        title: "Modern computational-probabilistic heir to Cartesian doubt",
        detail: "Bostrom updates Descartes's evil demon using computational functionalism and statistical reasoning: if posthuman civilizations run vast numbers of ancestor simulations, our apparent physics could be simulated." },
      { id: "esr-scireal", from: "epistemic-structural-realism", to: "scientific-realism", kind: "refine",
        title: "Keeps mathematical/relational structure across scientific revolutions",
        detail: "Epistemic Structural Realism rescues Scientific Realism from historical theory-change and Underdetermination: while unobservable 'entities' shift across revolutions, mature theories preserve real relational structure." },
      { id: "under-scireal", from: "underdetermination-of-scientific-theory", to: "scientific-realism", kind: "challenge",
        title: "Empirically equivalent rivals challenge literal entity realism",
        detail: "If multiple incompatible metaphysical stories predict the exact same observations, naive Scientific Realism struggles to justify believing one specific unobservable ontology—pushing realists toward Epistemic Structural Realism." },
      { id: "sell-img", from: "space-of-reasons-vs-space-of-causes-sellars", to: "manifest-image-vs-scientific-image", kind: "support",
        title: "Explains why normative human life resists crude reduction",
        detail: "Because justification, inference, and meaning live in the normative 'space of reasons' rather than bare physical causation, philosophy must achieve a 'stereoscopic vision' uniting the Manifest Image with the Scientific Image." },
      { id: "rel-intext", from: "reliabilism", to: "internalism-vs-externalism-epistemology", kind: "support",
        title: "Flagship externalist alternative to introspective justification",
        detail: "Reliabilism breaks internalism's demand that believers consciously inspect all their justifying grounds: a perceptual belief is justified if produced by a genuinely truth-conducive cognitive process." }
    ],
    compass: {
      subtitle: "Plots 22 epistemological positions by World-Access Confidence (X) vs. Justification Style (Y).",
      xLeft: "← Skepticism / Interface Anti-Realism",
      xMid: "CONFIDENCE IN WORLD-ACCESS",
      xRight: "Robust Realist / Scientific Access →",
      yTop: "↑ Naturalized, Holistic & Predictive-Bayesian Architecture",
      yLabel: "STRUCTURE OF JUSTIFICATION",
      quadrants: [
        "NATURALIZED FALLIBILIST / SKEPTICAL EDGE",
        "NATURALIZED HOLISM, PREDICTIVE MIND & STRUCTURAL REALISM",
        "CLASSICAL DOUBT & FOUNDATIONAL LIMITS",
        "CLASSICAL FOUNDATIONS & NAIVE REALISM"
      ],
      tip: "Look where modern cognitive & scientific epistemology clusters (top-right): Quinean Holism, Predictive Processing, Evolutionary Kantianism & Epistemic Structural Realism.",
      nodes: [
        { slug: "skepticism-philosophical", x: 9, y: 20, camp: "Doubt", col: "var(--error)" },
        { slug: "simulation-hypothesis", x: 16, y: 42, camp: "Doubt", col: "var(--error)" },
        { slug: "interface-theory-of-perception", x: 18, y: 74, camp: "Doubt", col: "var(--error)" },
        { slug: "underdetermination-of-scientific-theory", x: 30, y: 55, camp: "Doubt", col: "var(--warning)" },
        { slug: "cogito-ergo-sum", x: 42, y: 12, camp: "Classical", col: "var(--chart-4)" },
        { slug: "foundationalism", x: 56, y: 15, camp: "Classical", col: "var(--chart-4)" },
        { slug: "synthetic-a-priori", x: 48, y: 27, camp: "Classical", col: "var(--chart-4)" },
        { slug: "transcendental-idealism", x: 41, y: 38, camp: "Classical", col: "var(--chart-4)" },
        { slug: "myth-of-the-given", x: 36, y: 22, camp: "Critique", col: "var(--warning)" },
        { slug: "coherentism", x: 52, y: 62, camp: "Holism", col: "var(--chart-1)" },
        { slug: "quinean-holism-web-of-belief", x: 64, y: 76, camp: "Holism", col: "var(--chart-1)" },
        { slug: "fallibilism", x: 58, y: 84, camp: "Holism", col: "var(--chart-1)" },
        { slug: "naturalized-epistemology", x: 70, y: 88, camp: "Holism", col: "var(--chart-1)" },
        { slug: "bayesian-epistemology", x: 69, y: 68, camp: "Inference", col: "var(--chart-1)" },
        { slug: "abduction", x: 77, y: 63, camp: "Inference", col: "var(--chart-1)" },
        { slug: "reliabilism", x: 79, y: 51, camp: "Inference", col: "var(--chart-1)" },
        { slug: "predictive-processing", x: 76, y: 81, camp: "Cognitive", col: "var(--chart-2)" },
        { slug: "free-energy-principle", x: 83, y: 89, camp: "Cognitive", col: "var(--chart-2)" },
        { slug: "markov-blanket", x: 87, y: 78, camp: "Cognitive", col: "var(--chart-2)" },
        { slug: "evolutionary-epistemology", x: 62, y: 92, camp: "Cognitive", col: "var(--chart-2)" },
        { slug: "evolutionary-kantianism", x: 67, y: 56, camp: "Cognitive", col: "var(--chart-2)" },
        { slug: "epistemic-structural-realism", x: 86, y: 65, camp: "Realism", col: "var(--success)" },
        { slug: "scientific-realism", x: 92, y: 40, camp: "Realism", col: "var(--success)" }
      ],
      pressures: [
        { slug: "myth-of-the-given", x1: 56, y1: 18, x2: 63, y2: 72 },
        { slug: "isolation-objection-to-coherentism", x1: 50, y1: 60, x2: 76, y2: 78 },
        { slug: "underdetermination-of-scientific-theory", x1: 90, y1: 42, x2: 86, y2: 63 },
        { slug: "interface-theory-of-perception", x1: 66, y1: 88, x2: 22, y2: 75 }
      ]
    },
    tree: {
      rootSlug: "skepticism-philosophical",
      question: "How are beliefs about an external world justified despite skeptical doubt?",
      children: [
        {
          branchLabel: "Classical Foundations — Seek infallible bedrock or a priori structure",
          color: "var(--chart-4)",
          pressure: ["myth-of-the-given", "analyticsynthetic-distinction"],
          nodes: ["cogito-ergo-sum", "foundationalism", "synthetic-a-priori", "transcendental-idealism", "rationalism-vs-empiricism", "a-priori-vs-a-posteriori-knowledge"]
        },
        {
          branchLabel: "Fallible Web — Reject infallibility; justify via coherence, updating & reliability",
          slug: "fallibilism", color: "var(--chart-1)",
          pressure: ["isolation-objection-to-coherentism", "internalism-vs-externalism-epistemology"],
          children: [
            { branchLabel: "Holistic & Naturalized Web", color: "var(--chart-1)",
              pressure: ["underdetermination-of-scientific-theory"],
              nodes: ["coherentism", "quinean-holism-web-of-belief", "naturalized-epistemology", "space-of-reasons-vs-space-of-causes-sellars"] },
            { branchLabel: "Probabilistic & Explanatory Engines", color: "var(--chart-2)",
              pressure: ["simulation-hypothesis"],
              nodes: ["bayesian-epistemology", "abduction", "reliabilism"] }
          ]
        },
        {
          branchLabel: "Embodied & Scientific Synthesis — Model brains as predictive inference engines",
          slug: "predictive-processing", color: "var(--chart-2)",
          pressure: ["interface-theory-of-perception"],
          children: [
            { branchLabel: "Computational & Evolutionary Priors", color: "var(--chart-2)",
              nodes: ["free-energy-principle", "markov-blanket", "evolutionary-epistemology", "evolutionary-kantianism"] },
            { branchLabel: "Realist Scope (What Does Science Reveal?)", color: "var(--success)",
              pressure: ["underdetermination-of-scientific-theory"],
              nodes: ["manifest-image-vs-scientific-image", "scientific-realism", "epistemic-structural-realism"] }
          ]
        }
      ]
    },
    scorecard: {
      rowHeader: "Epistemic Framework",
      cols: [
        "skepticism-philosophical", "simulation-hypothesis", "myth-of-the-given",
        "isolation-objection-to-coherentism", "underdetermination-of-scientific-theory", "interface-theory-of-perception"
      ],
      rows: [
        { slug: "foundationalism", cells: {
          "skepticism-philosophical": ["E", "Attempts to defeat doubt directly via indubitable basic beliefs (e.g., Cogito)."],
          "simulation-hypothesis": ["V", "Struggles to prove external sensory foundations aren't simulated without circularity."],
          "myth-of-the-given": ["V", "Direct target: raw pre-conceptual sensory states cannot serve as logical justifiers."],
          "isolation-objection-to-coherentism": ["M", "Uses the Isolation Objection to argue pure coherence needs an external anchor."],
          "underdetermination-of-scientific-theory": ["V", "Strict deductive building from foundations cannot uniquely pick one theoretical ontology."],
          "interface-theory-of-perception": ["V", "Evolutionary interface illusions undermine confidence in raw sensory givens."]
        }},
        { slug: "transcendental-idealism", cells: {
          "skepticism-philosophical": ["E", "Secures objective empirical knowledge inside phenomenal rules, though concedes noumena are unknowable."],
          "simulation-hypothesis": ["N", "Already treats empirical space-time as structured by cognitive architecture, not raw things-in-themselves."],
          "myth-of-the-given": ["M", "Anticipates Sellars: raw sensory intuitions without conceptual synthesis are blind."],
          "isolation-objection-to-coherentism": ["E", "Anchors experience in universal a priori forms rather than arbitrary belief coherence."],
          "underdetermination-of-scientific-theory": ["N", "Constrains structural form of experience but leaves empirical specifics open."],
          "interface-theory-of-perception": ["M", "Strong philosophical ancestor: perception structures a usable phenomenal world rather than mirroring noumena."]
        }},
        { slug: "coherentism", cells: {
          "skepticism-philosophical": ["E", "Shifts burden from absolute certainty to global explanatory coherence."],
          "simulation-hypothesis": ["V", "A richly consistent simulation can be just as internally coherent as base reality."],
          "myth-of-the-given": ["M", "Embraces Sellars's critique: only beliefs/propositions can justify other beliefs."],
          "isolation-objection-to-coherentism": ["V", "Direct target: pure internal coherence risks cutting the web loose from empirical reality."],
          "underdetermination-of-scientific-theory": ["V", "Multiple mutually coherent systems can accommodate the same evidence."],
          "interface-theory-of-perception": ["V", "Coherent desktop icons still need not depict underlying hardware literally."]
        }},
        { slug: "quinean-holism-web-of-belief", cells: {
          "skepticism-philosophical": ["D", "Treats global skepticism as an overblown 'first philosophy' demand; starts inside ongoing science."],
          "simulation-hypothesis": ["E", "Evaluates simulation against simplicity, scope, and fit within our total web of science."],
          "myth-of-the-given": ["M", "Abandons raw foundational givens and the analytic–synthetic boundary together."],
          "isolation-objection-to-coherentism": ["E", "Keeps sensory periphery friction: stubborn experience forces continual web revisions."],
          "underdetermination-of-scientific-theory": ["M", "Embraces underdetermination as a natural consequence of holistic testing."],
          "interface-theory-of-perception": ["E", "Treats physical posits as pragmatically indispensable nodes in our predictive web."]
        }},
        { slug: "bayesian-epistemology", cells: {
          "skepticism-philosophical": ["E", "Replaces binary certainty with graded credences updated systematically by evidence."],
          "simulation-hypothesis": ["N", "Provides the exact probabilistic formalism used to weigh simulation priors vs. likelihoods."],
          "myth-of-the-given": ["E", "Never requires infallible priors—only coherent updating as likelihoods accumulate."],
          "isolation-objection-to-coherentism": ["E", "Likelihood ratios tie credence shifts directly to incoming empirical observations."],
          "underdetermination-of-scientific-theory": ["E", "Uses simplicity/Occam priors to break ties among empirically equivalent hypotheses."],
          "interface-theory-of-perception": ["E", "Models perception as optimal decision-theoretic inference combining beliefs and utilities."]
        }},
        { slug: "abduction", cells: {
          "skepticism-philosophical": ["E", "External physical world beats skeptical scenarios on simplicity and explanatory unity."],
          "simulation-hypothesis": ["E", "Weighs explanatory cost of positing hidden simulators vs. direct physical reality."],
          "myth-of-the-given": ["E", "Justifies hypotheses holistically by explanatory power, not raw deductive bedrock."],
          "isolation-objection-to-coherentism": ["E", "Explaining surprising empirical regularities anchors coherence to real causes."],
          "underdetermination-of-scientific-theory": ["E", "Breaks empirical ties using explanatory virtues (unification, parsimony, fruitfulness)."],
          "interface-theory-of-perception": ["E", "Asks whether tracking structural reality is the best explanation for engineering/scientific success."]
        }},
        { slug: "predictive-processing", cells: {
          "skepticism-philosophical": ["E", "Frames minds as self-correcting inference machines coupled to hidden external causes."],
          "simulation-hypothesis": ["N", "Highlights how brains only ever access sensory states across a Markov Blanket."],
          "myth-of-the-given": ["M", "Empirically confirms top-down model-laden perception over passive raw givens."],
          "isolation-objection-to-coherentism": ["E", "Continuous prediction-error signals violently constrain hallucinations in real time."],
          "underdetermination-of-scientific-theory": ["E", "Minimizes complexity + inaccuracy (free energy) to select compact generative models."],
          "interface-theory-of-perception": ["E", "Active inference couples survival utility with accurate structural tracking of affordances."]
        }},
        { slug: "evolutionary-kantianism", cells: {
          "skepticism-philosophical": ["E", "Explains why our cognitive categories reliably fit our ecological niche without divine guarantees."],
          "simulation-hypothesis": ["N", "Explains evolved terrestrial priors rather than cosmic simulation probabilities."],
          "myth-of-the-given": ["M", "Replaces raw givens with biologically shaped innate cognitive priors."],
          "isolation-objection-to-coherentism": ["E", "Natural selection acts as a ruthless historical filter against reality-disconnected webs."],
          "underdetermination-of-scientific-theory": ["E", "Predicts our everyday categories are adapted shortcuts, while science can transcend them."],
          "interface-theory-of-perception": ["V", "Direct tension: Hoffman challenges how closely fitness-tuned priors track objective truth."]
        }},
        { slug: "scientific-realism", cells: {
          "skepticism-philosophical": ["E", "No-Miracles Argument: science's stunning predictive success would be miraculous if theories weren't roughly true."],
          "simulation-hypothesis": ["V", "Challenged if base-level physics is an implementation layer beneath our laws."],
          "myth-of-the-given": ["E", "Modern scientific realists rely on abduction and instrumentation, not naive sensory givens."],
          "isolation-objection-to-coherentism": ["E", "Experimental intervention and novel predictions break pure conceptual isolation."],
          "underdetermination-of-scientific-theory": ["V", "Sharpest anti-realist weapon: rival ontologies can match all observable data."],
          "interface-theory-of-perception": ["E", "Argues mathematical physics transcends raw evolved sensory icons."]
        }},
        { slug: "epistemic-structural-realism", cells: {
          "skepticism-philosophical": ["E", "Claims justified knowledge of relational/mathematical structure without demanding naive certainty."],
          "simulation-hypothesis": ["E", "Even in a simulation, mathematical/relational regularities discovered by physics remain structurally real."],
          "myth-of-the-given": ["E", "Fully compatible with model-mediated, theory-laden scientific inference."],
          "isolation-objection-to-coherentism": ["E", "Structural invariants survive empirical stress tests and engineering applications."],
          "underdetermination-of-scientific-theory": ["E", "Flagship reply: preserves shared mathematical structure across rival metaphysical interpretations."],
          "interface-theory-of-perception": ["E", "Concedes sensory qualities may be an interface while holding science extracts invariant structure."]
        }}
      ]
    }
  },

  // =========================================================================
  // 3. AESTHETICS & PHILOSOPHY OF ART (14 non-thinker entries)
  // =========================================================================
  "aesthetics-art": {
    guideDoc: "core/group_maps/aesthetics_art_dialectical_map.md",
    short: {
      "form-of-beauty": "Form of Beauty",
      "mimesis--catharsis": "Mimesis & Catharsis",
      "aesthetic-realism--formalism": "Realism & Formalism",
      "aesthetic-subjectivism": "Aesthetic Subjectivism",
      "standard-of-taste": "Standard of Taste",
      "aesthetic-judgment--disinterested-pleasure": "Disinterested Pleasure",
      "the-sublime": "The Sublime",
      "play-drive": "Play Drive",
      "apollonian-and-dionysian": "Apollonian & Dionys.",
      "aesthetic-definition-of-art": "Aesthetic Def. of Art",
      "institutional-theory-of-art": "Institutional Theory",
      "evolutionary-aesthetics": "Evolutionary Aesth.",
      "environmental-aesthetics": "Environmental Aesth.",
      "instrumental-reason--culture-industry": "Culture Industry"
    },
    guide: {
      title: "Aesthetics & Philosophy of Art",
      question: "Where does beauty reside, what makes something art, and why does aesthetic experience matter?",
      summary: "Maps aesthetics left-to-right across four domains: classical objective beauty & representation (Col 1), subjective taste, judgment & the Sublime (Col 2), creative human drives and the 20th-century clash over defining art (Col 3), and naturalistic, ecological, and social-critical horizons (Col 4).",
      flow: [
        "Col 1 → Col 2: Moving from eternal cosmic Beauty and objective Form inward to human feeling creates the central puzzle of taste: is beauty pure private preference, universalizable disinterested pleasure, or awe before the Sublime?",
        "Col 2 → Col 3: Romantic and modern thinkers replace detached contemplation with dynamic drives (Play Drive, Apollonian/Dionysian), while Duchampian readymades split 'what is art?' into Aesthetic Experience vs. Institutional Artworld.",
        "Col 3 → Col 4: Contemporary aesthetics breaks out of the gallery entirely—grounding beauty in evolved biology (Evolutionary Aesthetics), wild nature (Environmental Aesthetics), and critiquing mass-market commodification (Culture Industry)."
      ]
    },
    lanes: [
      {
        id: "objective-pole", title: "1. Beauty & Reality", subtitle: "Objective & classical pole", color: "var(--chart-1)",
        coreQuestion: "Is beauty an objective feature of reality, proportion, or faithful representation—independent of individual observers?",
        description: "Anchors the realist and classical end of aesthetics: Plato's eternal Form of Beauty, Aristotle's representational Mimesis & Catharsis, and modern Aesthetic Realism & Formalism.",
        groups: [
          { id: "meta-formal", label: "Metaphysical & Formal Grounds",
            description: "Positions grounding aesthetic value outside mere personal whim—in transcendent ideals (Form of Beauty), truthful artistic representation and emotional purging (Mimesis & Catharsis), or objective structural/formal properties (Aesthetic Realism & Formalism).",
            slugs: ["form-of-beauty", "mimesis--catharsis", "aesthetic-realism--formalism"] }
        ]
      },
      {
        id: "taste-sublime", title: "2. Taste, Feeling & Sublime", subtitle: "Subjectivity, standards & awe", color: "var(--chart-4)",
        coreQuestion: "If beauty lives in human experience rather than objects alone, can taste still have a rational or shared standard?",
        description: "Explores the modern turn to human sentiment and judgment: from pure Aesthetic Subjectivism through Hume's convergent Standard of Taste and Kant's Disinterested Pleasure to the overwhelming power of The Sublime.",
        groups: [
          { id: "subj-standards", label: "Subjectivity, Standards & Awe",
            description: "Spans the experiential spectrum: radical Aesthetic Subjectivism ('eye of the beholder'), Hume's empiricist Standard of Taste (cultivated critics), Kant's Disinterested Pleasure (universalizable delight without utility), and The Sublime (awe-struck wonder before vastness and terror).",
            slugs: ["aesthetic-subjectivism", "standard-of-taste", "aesthetic-judgment--disinterested-pleasure", "the-sublime"] }
        ]
      },
      {
        id: "drives-art", title: "3. Drives & Defining Art", subtitle: "Vitality & the artworld clash", color: "var(--error)",
        coreQuestion: "What human psychological drives generate art, and what distinguishes genuine artworks from ordinary objects?",
        description: "Pairs the great existential theories of creative impulse (Play Drive, Apollonian & Dionysian) with the defining 20th-century debate over whether art is defined by aesthetic experience or institutional endorsement.",
        groups: [
          { id: "creative-drives", label: "Human Creative Drives",
            description: "Moves beyond detached contemplation into lived psychological tension: Schiller's Play Drive (harmonizing reason and sensuous impulse) and Nietzsche's Apollonian and Dionysian polarity (measured luminous order vs. ecstatic, boundary-dissolving vitality).",
            slugs: ["play-drive", "apollonian-and-dionysian"] },
          { id: "defining-art", label: "What Counts as Art?",
            description: "The fierce modern dispute sparked by conceptual art and readymades: the Aesthetic Definition of Art (artifacts made to afford aesthetic experience) directly clashing with the Institutional Theory of Art (art as status conferred by the artworld).",
            slugs: ["aesthetic-definition-of-art", "institutional-theory-of-art"] }
        ]
      },
      {
        id: "nat-social", title: "4. Nature, Evolution & Culture", subtitle: "Naturalistic & social horizons", color: "var(--chart-2)",
        coreQuestion: "How do evolved biology, wild ecosystems, and commercial mass culture shape what we find beautiful or meaningful?",
        description: "Expands aesthetics beyond traditional fine-art galleries into evolutionary psychology, ecological immersion, and critical theory's warning about industrialized mass culture.",
        groups: [
          { id: "nature-evolution", label: "Nature & Evolution",
            description: "Empirical and ecological grounds for beauty: Evolutionary Aesthetics explains cross-cultural artistic instincts and landscape preferences through selection, while Environmental Aesthetics investigates appreciating wild nature on its own ecological terms.",
            slugs: ["evolutionary-aesthetics", "environmental-aesthetics"] },
          { id: "cultural-critique", label: "Cultural Critique",
            description: "Frankfurt-School social critique: Instrumental Reason & Culture Industry diagnoses how pure means–end efficiency and standardized commercial entertainment flatten genuine art into passive consumption.",
            slugs: ["instrumental-reason--culture-industry"] }
        ]
      }
    ],
    edges: [
      { id: "real-subj", from: "aesthetic-realism--formalism", to: "aesthetic-subjectivism", kind: "contrast",
        title: "Objective structural beauty vs. private personal feeling",
        detail: "The central meta-aesthetic divide: Realism & Formalism hold that beauty tracks genuine objective or structural features of an object, while Subjectivism holds that aesthetic judgments merely report or express personal feelings." },
      { id: "form-real", from: "form-of-beauty", to: "aesthetic-realism--formalism", kind: "support",
        title: "Classical metaphysical ancestor of objective beauty",
        detail: "Plato's eternal Form of Beauty launched the realist conviction that earthly beauty participates in a mind-independent standard—later secularized by Formalism into objective structural harmony and significant form." },
      { id: "std-subj", from: "standard-of-taste", to: "aesthetic-subjectivism", kind: "refine",
        title: "Rescues shared standards from pure subjectivism",
        detail: "Hume accepts that beauty lives in human sentiment rather than physical atoms, yet avoids 'anything goes' relativism by appealing to the converging verdicts of practiced, unprejudiced, sensitive critics." },
      { id: "kant-subj", from: "aesthetic-judgment--disinterested-pleasure", to: "aesthetic-subjectivism", kind: "refine",
        title: "Separates universalizable beauty from private pleasantness",
        detail: "Kant distinguishes mere sensory liking ('I happen to like sweet wine') from genuine judgments of beauty—which arise from disinterested free play of imagination and understanding and legitimately claim universal agreement." },
      { id: "sub-kant", from: "the-sublime", to: "aesthetic-judgment--disinterested-pleasure", kind: "contrast",
        title: "Overwhelming awe vs. calm harmonious beauty",
        detail: "While Kantian beauty involves serene, disinterested delight in bounded harmonious form, The Sublime erupts when nature's sheer scale or power overwhelms our senses—blending terror, humility, and exhilaration." },
      { id: "play-kant", from: "play-drive", to: "aesthetic-judgment--disinterested-pleasure", kind: "refine",
        title: "Turns disinterested contemplation into human self-integration",
        detail: "Schiller builds directly on Kant's aesthetic freedom, elevating non-instrumental Play Drive into the vital force that heals the split between rational duty and sensuous feeling." },
      { id: "apdi-mim", from: "apollonian-and-dionysian", to: "mimesis--catharsis", kind: "contrast",
        title: "Ecstatic life-affirmation vs. rational imitation & purging",
        detail: "Nietzsche rejects both Plato's moralizing distrust of art and Aristotle's therapeutic Catharsis, reading Greek tragedy as a creative fusion of Apollonian lucid form and Dionysian intoxicating primal unity." },
      { id: "inst-aesdef", from: "institutional-theory-of-art", to: "aesthetic-definition-of-art", kind: "challenge",
        title: "Readymades break beauty-centered definitions of art",
        detail: "Sparked by Duchamp's Fountain (a signed urinal) and Warhol's Brillo Boxes, Institutional Theory argues no visible aesthetic property separates art from non-art—only status conferred by the social artworld." },
      { id: "aesdef-real", from: "aesthetic-definition-of-art", to: "aesthetic-realism--formalism", kind: "support",
        title: "Anchors art in aesthetic experience rather than gallery politics",
        detail: "Beardsley's Aesthetic Definition insists artworks are defined functionally by their capacity to afford rich aesthetic experience—resisting purely sociological/institutional gatekeeping." },
      { id: "evol-std", from: "evolutionary-aesthetics", to: "standard-of-taste", kind: "support",
        title: "Empirical biological partner to Hume's shared human nature",
        detail: "Where Hume posited a shared human sensory constitution to explain converging standards of taste across centuries, Evolutionary Aesthetics grounds those cross-cultural preferences in evolved perceptual and social adaptations." },
      { id: "evol-subj", from: "evolutionary-aesthetics", to: "aesthetic-subjectivism", kind: "challenge",
        title: "Cross-cultural biological universals constrain radical relativism",
        detail: "Shared human preferences for savanna-like vistas, symmetry, rhythm, and narrative craft suggest aesthetic response is neither arbitrary cultural convention nor purely idiosyncratic whim." },
      { id: "env-aesdef", from: "environmental-aesthetics", to: "aesthetic-definition-of-art", kind: "challenge",
        title: "Wild nature breaks artifact-and-gallery models of aesthetics",
        detail: "Appreciating a forest or storm is multisensory, immersive, and unframed by an artist's intention—showing that art-centered definitions capture only a narrow slice of aesthetic life." },
      { id: "env-sub", from: "environmental-aesthetics", to: "the-sublime", kind: "support",
        title: "Ecological scale and wildness renew the experience of the Sublime",
        detail: "Direct immersion in wild landscapes, deep geological time, and vast ecosystems provides the quintessential modern encounter with Sublime awe beyond curated human art." },
      { id: "cult-inst", from: "instrumental-reason--culture-industry", to: "institutional-theory-of-art", kind: "challenge",
        title: "Commercial artworlds risk turning art into standardized commodities",
        detail: "If 'art' is whatever powerful institutions and markets confer status upon, critical theory warns that Instrumental Reason and the Culture Industry can reduce aesthetic autonomy to formulaic profit and pacification." },
      { id: "cult-play", from: "instrumental-reason--culture-industry", to: "play-drive", kind: "contrast",
        title: "Commodified means–end efficiency vs. free non-instrumental play",
        detail: "Schiller's Play Drive celebrates art as an oasis of uncoerced human freedom; Culture Industry critiques how late-modern capitalism colonizes even leisure and art with instrumental calculation." }
    ],
    compass: {
      subtitle: "Plots all 14 Aesthetics concepts by Source of Value (X) vs. Experiential Character (Y).",
      xLeft: "← Subjective Feeling / Social Convention",
      xMid: "GROUNDING OF AESTHETIC VALUE",
      xRight: "Objective / Natural / Structural Ground →",
      yTop: "↑ Visceral, Embodied, Evolutionary & Social Force",
      yLabel: "CHARACTER OF EXPERIENCE",
      quadrants: [
        "SOCIAL, EXISTENTIAL & CONVENTIONAL FORCE",
        "NATURALISTIC, ECOLOGICAL & SUBLIME REALITY",
        "SUBJECTIVE TASTE & DISINTERESTED CONTEMPLATION",
        "CLASSICAL FORM, IDEALS & REPRESENTATION"
      ],
      tip: "Watch how Institutional Theory (top-left, convention-driven) sits opposite Form of Beauty (bottom-right, eternal ideal), while Evolutionary & Environmental Aesthetics anchor the top-right.",
      nodes: [
        { slug: "aesthetic-subjectivism", x: 10, y: 22, camp: "Subjective", col: "var(--chart-4)" },
        { slug: "institutional-theory-of-art", x: 14, y: 66, camp: "Social", col: "var(--error)" },
        { slug: "instrumental-reason--culture-industry", x: 24, y: 84, camp: "Social", col: "var(--error)" },
        { slug: "standard-of-taste", x: 34, y: 34, camp: "Taste", col: "var(--chart-4)" },
        { slug: "aesthetic-judgment--disinterested-pleasure", x: 46, y: 18, camp: "Taste", col: "var(--chart-4)" },
        { slug: "play-drive", x: 43, y: 58, camp: "Drives", col: "var(--warning)" },
        { slug: "apollonian-and-dionysian", x: 48, y: 82, camp: "Drives", col: "var(--warning)" },
        { slug: "the-sublime", x: 64, y: 74, camp: "Sublime", col: "var(--chart-2)" },
        { slug: "aesthetic-definition-of-art", x: 62, y: 40, camp: "Form", col: "var(--chart-1)" },
        { slug: "evolutionary-aesthetics", x: 80, y: 88, camp: "Natural", col: "var(--success)" },
        { slug: "environmental-aesthetics", x: 88, y: 70, camp: "Natural", col: "var(--success)" },
        { slug: "aesthetic-realism--formalism", x: 82, y: 36, camp: "Objective", col: "var(--chart-1)" },
        { slug: "mimesis--catharsis", x: 74, y: 24, camp: "Objective", col: "var(--chart-1)" },
        { slug: "form-of-beauty", x: 91, y: 12, camp: "Objective", col: "var(--chart-1)" }
      ],
      pressures: [
        { slug: "institutional-theory-of-art", x1: 62, y1: 40, x2: 18, y2: 64 },
        { slug: "evolutionary-aesthetics", x1: 14, y1: 24, x2: 76, y2: 85 },
        { slug: "the-sublime", x1: 46, y1: 20, x2: 63, y2: 71 },
        { slug: "instrumental-reason--culture-industry", x1: 16, y1: 66, x2: 24, y2: 82 }
      ]
    },
    tree: {
      rootSlug: "aesthetic-realism--formalism",
      question: "Where does beauty or artistic value reside—and what qualifies something as art?",
      children: [
        {
          branchLabel: "Objective / Structural — Beauty tracks real form, nature, or faithful representation",
          color: "var(--chart-1)",
          pressure: ["aesthetic-subjectivism", "institutional-theory-of-art"],
          nodes: ["form-of-beauty", "mimesis--catharsis", "aesthetic-realism--formalism", "aesthetic-definition-of-art"]
        },
        {
          branchLabel: "Experiential & Psychological — Beauty arises in human sentiment, judgment, awe & drive",
          color: "var(--chart-4)",
          pressure: ["standard-of-taste", "the-sublime"],
          children: [
            { branchLabel: "Taste & Contemplation", color: "var(--chart-4)",
              nodes: ["aesthetic-subjectivism", "standard-of-taste", "aesthetic-judgment--disinterested-pleasure", "the-sublime"] },
            { branchLabel: "Creative & Existential Drives", color: "var(--warning)",
              nodes: ["play-drive", "apollonian-and-dionysian"] }
          ]
        },
        {
          branchLabel: "Institutional, Evolutionary & Ecological — Grounded in society, biology, or wild nature",
          color: "var(--chart-2)",
          pressure: ["instrumental-reason--culture-industry"],
          children: [
            { branchLabel: "Social Convention & Critique", color: "var(--error)",
              nodes: ["institutional-theory-of-art", "instrumental-reason--culture-industry"] },
            { branchLabel: "Naturalistic & Environmental", color: "var(--success)",
              nodes: ["evolutionary-aesthetics", "environmental-aesthetics"] }
          ]
        }
      ]
    },
    scorecard: {
      rowHeader: "Aesthetic Position",
      cols: [
        "form-of-beauty", "aesthetic-subjectivism", "the-sublime",
        "institutional-theory-of-art", "evolutionary-aesthetics"
      ],
      rows: [
        { slug: "aesthetic-realism--formalism", cells: {
          "form-of-beauty": ["M", "Shares the realist conviction that beauty tracks mind-independent order/structure."],
          "aesthetic-subjectivism": ["V", "Direct opposite: insists disagreements over beauty can be genuinely right or wrong."],
          "the-sublime": ["E", "Can tie sublimity to objective scale/complexity, though struggles with raw subjective terror."],
          "institutional-theory-of-art": ["V", "Rejects the claim that an artworld can declare any featureless object great art."],
          "evolutionary-aesthetics": ["E", "Can welcome evolved sensitivity as the human detector of real structural regularities."]
        }},
        { slug: "mimesis--catharsis", cells: {
          "form-of-beauty": ["E", "Plato distrusted mimesis as twice removed from Forms; Aristotle rehabilitated it as revealing universals."],
          "aesthetic-subjectivism": ["E", "Grounds artistic value in truthful representation and shared human emotional clarification."],
          "the-sublime": ["N", "Focuses on tragic pity/fear and narrative craft more than raw natural vastness."],
          "institutional-theory-of-art": ["V", "Non-representational readymades fall outside classical imitative art."],
          "evolutionary-aesthetics": ["M", "Storytelling and simulation fit neatly with evolutionary theories of cognitive rehearsal."]
        }},
        { slug: "standard-of-taste", cells: {
          "form-of-beauty": ["D", "Rejects transcendent Platonic Forms; beauty is a sentiment in the mind, not a cosmic object."],
          "aesthetic-subjectivism": ["E", "Accepts sentiment as source yet escapes pure relativism via ideal practiced critics."],
          "the-sublime": ["N", "Focuses primarily on refined discernment of beauty and artistic excellence."],
          "institutional-theory-of-art": ["E", "Values cultivated critical competence, not arbitrary gallery status-conferral."],
          "evolutionary-aesthetics": ["M", "Directly anticipates biological explanations of why human sensory constitutions converge."]
        }},
        { slug: "aesthetic-judgment--disinterested-pleasure", cells: {
          "form-of-beauty": ["D", "Shifts beauty from metaphysical perfection in objects to universalizable free play of faculties."],
          "aesthetic-subjectivism": ["E", "Distinguishes universalizable aesthetic judgment from mere private sensory gratification."],
          "the-sublime": ["M", "Kant pairs the Analytic of the Beautiful directly with the Analytic of the Sublime."],
          "institutional-theory-of-art": ["V", "Struggles when conceptual art depends on theory/context rather than disinterested form."],
          "evolutionary-aesthetics": ["V", "Directly challenged: evolutionary aesthetics argues beauty is deeply linked to adaptive interests, not pure disinterest."]
        }},
        { slug: "the-sublime", cells: {
          "form-of-beauty": ["E", "Breaks classical harmony/proportion by finding grandeur in the boundless and terrifying."],
          "aesthetic-subjectivism": ["E", "Combines intense felt emotion with striking cross-human convergence before vastness."],
          "the-sublime": ["M", "Anchor category: awe, wonder, and exhilaration provoked by overwhelming scale or power."],
          "institutional-theory-of-art": ["D", "Shows powerful aesthetic experience occurs wholly outside galleries and artworld decrees."],
          "evolutionary-aesthetics": ["E", "Explored empirically as awe signaling vast environments, danger, and small-self perspective."]
        }},
        { slug: "play-drive", cells: {
          "form-of-beauty": ["E", "Reimagines beauty not as static eternity, but as living harmony of form and feeling."],
          "aesthetic-subjectivism": ["E", "Ties aesthetic play to universal human flourishing rather than arbitrary whim."],
          "the-sublime": ["N", "Complements sublimity by focusing on harmonious freedom and creative balance."],
          "institutional-theory-of-art": ["E", "Centers art on intrinsic non-instrumental play rather than institutional labeling."],
          "evolutionary-aesthetics": ["M", "Aligns strongly with biological studies of mammalian and human play as creative exploration."]
        }},
        { slug: "apollonian-and-dionysian", cells: {
          "form-of-beauty": ["D", "Rejects calm bloodless Platonic ideals; art thrives on raw tension between form and frenzy."],
          "aesthetic-subjectivism": ["E", "Grounds art in deep existential and psychological drives, not trivial personal likes."],
          "the-sublime": ["M", "Dionysian ecstasy and terror deeply echo the boundary-shattering power of the Sublime."],
          "institutional-theory-of-art": ["D", "Treats sterile academic artworld definitions as missing art's vital tragic power."],
          "evolutionary-aesthetics": ["E", "Resonates with embodied music, ritual, and collective effervescence in human evolution."]
        }},
        { slug: "aesthetic-definition-of-art", cells: {
          "form-of-beauty": ["E", "Secularizes beauty into the broader capacity of artifacts to afford aesthetic experience."],
          "aesthetic-subjectivism": ["E", "Grounds art in publicly accessible aesthetic qualities of the work."],
          "the-sublime": ["M", "Easily includes sublime artworks intended to provoke intense aesthetic awe."],
          "institutional-theory-of-art": ["V", "Direct rival: struggles to classify anti-aesthetic conceptual pieces and Duchampian readymades."],
          "evolutionary-aesthetics": ["M", "Harmonizes well: art across cultures is crafted to engage human aesthetic capacities."]
        }},
        { slug: "environmental-aesthetics", cells: {
          "form-of-beauty": ["E", "Rediscovers objective natural order in ecosystems rather than transcendent Platonic Forms."],
          "aesthetic-subjectivism": ["E", "Often argues scientific/ecological knowledge deepens and corrects naive scenic preferences."],
          "the-sublime": ["M", "Wild landscapes, storms, and deep nature are primary modern sites of Sublime awe."],
          "institutional-theory-of-art": ["D", "Proves vast realms of aesthetic value exist completely outside human art institutions."],
          "evolutionary-aesthetics": ["M", "Directly connects evolved habitat/biophilia preferences with ecological appreciation."]
        }},
        { slug: "instrumental-reason--culture-industry", cells: {
          "form-of-beauty": ["D", "Rejects timeless escapist beauty when used to mask real social alienation."],
          "aesthetic-subjectivism": ["E", "Warns that 'personal taste' is often manufactured by commercial algorithms and mass media."],
          "the-sublime": ["N", "Values disruptive, autonomous art that refuses easy commercial digestion."],
          "institutional-theory-of-art": ["M", "Sharply critiques how institutional/market power manufactures artistic status for profit."],
          "evolutionary-aesthetics": ["E", "Explains how the Culture Industry hijacks evolved human pleasure triggers as supernormal stimuli."]
        }}
      ]
    }
  }
};
