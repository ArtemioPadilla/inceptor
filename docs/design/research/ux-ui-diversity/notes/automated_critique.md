# Automated UI/UX critique that a coding agent can run on its own output

Scope: VLM/LLM heuristic evaluation, learned aesthetic/usability scorers, screenshot-and-iterate loops, deterministic design linting, and distinctiveness/homogenisation metrics, aimed at an Inceptor `design-critique` step (Playwright screenshots at several viewports and themes → rubric critique → feedback to forja). Research date: 2026-12-04. Every paper is dated by its arXiv submission or venue. "Proven" means a number from the cited paper. "Plausible" items are under **Inferences**.

Source-confidence note: arXiv papers, the OneRedOak agent, the Anthropic blog and docs, Project Wallace and the AIM repo were fetched in this session. Some links are classic bibliographic references or standards pages that were not fetched (WCAG Understanding pages, web.dev CLS, Claude vision docs, Hasler–Süsstrunk, Reinecke 2013, Ngo 2003, Lindgaard 2006, DreamSim, Vendi Score, OKLab). These are marked **[not fetched]**, so the writer can weigh them.

---

## 1. What the research says about LLM/VLM UI critique (methods, what improved accuracy, agreement with experts, limitations)

### Takeaway
Out-of-the-box LLM/VLM critique of UIs is weak. About half the issues it reports are accurate, it agrees poorly with experts, and it is near chance on absolute "which design is better" judgments. The measured improvements come from five things: (a) a guideline/rubric in the prompt, (b) retrieved few-shot examples of expert critiques, (c) visual prompting with coordinates or patches for localization, (d) splitting generation and localization or rephrasing into separate calls, and (e) aggregating several samples or comparing pairs with order control. Repeated rounds of the same critic on a revised design measurably lowered its accuracy in one study.

### Cited Findings

**Duan et al., "Generating Automatic Feedback on UI Mockups with LLMs" (CHI 2024; arXiv Mar 2024)**
- Method: a GPT-4 Figma plugin. It sends a condensed JSON tree of the Figma layers (text, names, types, position, size, colour, font), not a screenshot. A multimodal screenshot model tested at the time performed "considerably worse". GPT-4 runs at temperature 0. Guideline sets were Nielsen's 10 heuristics, CrowdCrit visual design principles, Duan's 5 semantic-grouping guidelines, and custom guidelines. — [arXiv HTML 2403.13139](https://arxiv.org/html/2403.13139)
- The pipeline makes two calls: (1) evaluate against the guidelines and return violations, (2) rephrase each violation as constructive advice. A single combined call was rejected because formatting was inconsistent and fix guidance was dropped. Dismissed suggestions stay in context and the model reflects on why they were wrong (Reflexion-style). — [arXiv HTML 2403.13139](https://arxiv.org/html/2403.13139)
- Prompt ablation on 12 UIs, counted as helpful/total violations:
  - complete prompt: 38/63
  - one call: 31/62
  - general "give UI feedback" prompt with no heuristics: 24/57
  - no heuristics: 14/50
  - Other models: GPT-3.5-16k 23/228 (it applied one rule to every element), Claude 2 1/7, PaLM 2 3/12.
  - Explicit guidelines roughly doubled the helpful output. — [arXiv HTML 2403.13139](https://arxiv.org/html/2403.13139)
- Accuracy on 51 UIs with 3 raters: 52% accurate, 19% partially accurate, 29% not accurate. 49% were rated helpful or very helpful. Inter-rater κ was only 0.112 for accuracy and 0.100 for helpfulness. "Aesthetic and Minimalist Design" was the worst-performing guideline. — [arXiv HTML 2403.13139](https://arxiv.org/html/2403.13139)
- Against 12 human experts (6 per UI, 12 UIs):

  | Metric | GPT-4 | Average expert |
  |---|---|---|
  | Precision | 0.603 | 0.829 |
  | Recall | 0.380 | 0.336 |
  | F1 | 0.466 | 0.478 |

  Of 100 ground-truth violations, 9% were found by GPT-4 only, 29% by both, and 62% by humans only. So GPT-4 matches one expert on F1 but has lower precision and is far less complete than a panel. — [arXiv HTML 2403.13139](https://arxiv.org/html/2403.13139)
- Iterative use: accuracy fell from 52% to 39% and "helpful" fell from 47% to 33% in later rounds, even in cases where the UI visibly improved. 7 of 12 designers preferred one-shot use. — [arXiv HTML 2403.13139](https://arxiv.org/html/2403.13139)
- Failure modes:
  - over-applying guidelines (12/12 participants), e.g. demanding labels on universal icons or flagging intentional choices
  - repeating the same comment across every element of a type (6/12)
  - JSON-only blind spots (8/12): false overlaps from bounding boxes that don't overlap visually, and missed visual centre alignment
  - vague suggestions because the rephrasing call didn't see the UI (5/12)
  - "guideline switching" after a dismissal, citing another rule for the same issue
  - missed global, high-level problems
  - Designers valued feedback linked to elements and citing a guideline. — [arXiv HTML 2403.13139](https://arxiv.org/html/2403.13139)

**UICrit (Duan et al., UIST 2024; arXiv Jul 2024)**
- Dataset: 3,059 critiques with quality ratings on 983 mobile UIs, from 7 experienced designers. — [arXiv 2407.08850](https://arxiv.org/abs/2407.08850)
- Rating scales: learnability and efficiency on a 5-point scale; aesthetics, usability and overall quality on a 10-point scale.
- Each critique has a bounding box and follows Sadler's format (expected standard → gap → how to close it). Each screen has a task description. — [arXiv HTML 2407.08850](https://arxiv.org/html/2407.08850)
- Method: Gemini Pro Vision. Few-shot examples were selected by random, visual-similarity, CLIP-semantic, task, or joint visual+task similarity, using 2, 4 or 8 shots.
- Localization variants (mean IoU): screenshot only 0.004, screenshot with grid 1.1e-5, numbered patches 0.222, coordinates printed on the image edge 0.186. The authors chose coordinates because patches produced non-rectangular boxes. Critique and localization ran as separate calls because one combined call improved boxes but lowered critique quality. — [arXiv HTML 2407.08850](https://arxiv.org/html/2407.08850)
- Results (valid = 1, partially valid = 0.5, invalid = 0):
  - zero-shot 0.31
  - few-shot + visual prompting 0.48 (the headline "55% increase", p = 5e-4)
  - human critiques 0.75
  - Average rank: 2.6 / 2.1 / 1.3.
  - Experts preferred few-shot over zero-shot 67% of the time and human critiques over the pipeline 81% of the time. Expert agreement κ = 0.29 for ratings and 0.55 for rankings.
  - Only 776 of 5,927 raw Gemini comments (13.1%) were valid. — [arXiv HTML 2407.08850](https://arxiv.org/html/2407.08850)

**Iterative visual prompting for critique (Duan, Cheng, Hartmann, Li; arXiv Dec 2024, v2 May 2025)**
- Gemini-1.5-pro and GPT-4o iteratively refine both the comment text and the bounding boxes, with few-shot examples tailored to each step.
- Experts generally preferred it to the baseline, and it "reduced the gap from human performance by 50%" on one rating metric. The abstract gives no IoU numbers. — [arXiv 2412.16829](https://arxiv.org/abs/2412.16829)

**UIClip (Wu et al., UIST 2024; arXiv Apr 2024)**
- A CLIP model fine-tuned to score a screenshot and its description for design quality and relevance.
- Training data: JitterWeb has 2.3M synthetic examples from about 300k crawled pages, with programmatic design defects injected (over 99.9% of the data is synthetic). BetterApp has 892 designer-rated pairs from 12 designers, with Krippendorff α = 0.37. — [arXiv HTML 2404.12500](https://arxiv.org/html/2404.12500)
- Pairwise "which is better designed" accuracy: UIClip 75.12%, GPT-4V 51.58% (refusing about 10%), LLaVA 54.59%. LVLMs were "often around the level of random guessing". Injected-defect detection reached 87.1%. UIClip itself dropped to 57.89% on real app screens, against 67.65% on LLM-generated screens. — [arXiv HTML 2404.12500](https://arxiv.org/html/2404.12500)
- UIClip generates no text. It scores the screenshot against prompts like "ui screenshot. poor design. bad text sizing. login screen." for defect classes drawn from CRAP (contrast, repetition, alignment, proximity) and surfaces the classes that score above a threshold.
- Limitations: no localization, single screenshots only, one scalar score. Release was "planned", with no repo link in the paper. — [arXiv HTML 2404.12500](https://arxiv.org/html/2404.12500)

**MLLM as a UI Judge (Luera et al., arXiv Oct 2025)**
- Setup: 30 UIs, 9 factors (Ease of Use, Clarity, Visual Hierarchy, Memorable, Trust, Intuitive, Aesthetic Pleasure, Interesting, Comfort), 500 MTurk raters (9,296 retained responses). Models were Claude 3.5 Sonnet, GPT-4o and Llama-3.2-11B. Each prompt ran 10 times and the median was taken. — [arXiv HTML 2510.08783](https://arxiv.org/html/2510.08783v1)
- Absolute 1–7 ratings: exact-match accuracy 35–38%, ±1 accuracy 72–77% (Claude best at 77%), Pearson 0.69–0.73.
  - Models overestimate Ease of Use (Claude 6.89 vs human 6.21) and underestimate Interesting (Claude 5.10, GPT-4o 4.73 vs human 5.82).
  - Comfort and Ease of Use correlations are near zero or negative (Comfort: Claude −0.12, GPT-4o −0.29).
  - Trust and Visual Hierarchy means were within 0.25–0.5 of humans. — [arXiv HTML 2510.08783](https://arxiv.org/html/2510.08783v1)
- Pairwise: Claude 59.98%, GPT-4o 59.60%, Llama 52.96%. Best on "Interesting" (Claude 78.49%), near chance on Ease of Use and Comfort. Accuracy rises with the human score gap, to about 93% (Claude) and 90% (GPT-4o) on clearly different pairs.
  - The paper's section 5.1 quotes conflicting numbers (48% and 40%).
  - The authors' verdict: "UI testing approximators, not replacements". — [arXiv HTML 2510.08783](https://arxiv.org/html/2510.08783v1)

**WiserUI-Bench (Jeon et al., arXiv May 2025; ACL 2026 Main)**
- 300 real A/B-test UI pairs with empirically winning variants. — [arXiv 2505.05026](https://arxiv.org/abs/2505.05026)
- 13 MLLMs scored 50–60% raw accuracy, but consistent accuracy (correct in both orders) was near or below the 25% random baseline for most:

  | Model | Raw accuracy | Consistent accuracy | Notes |
  |---|---|---|---|
  | Claude 4.5 Sonnet | 56.83 | 32.33 | |
  | GPT-5.1 | 58.50 | 33.33 | |
  | GPT-4o | 60.11 | 30.11 | |
  | o1 | 57.17 | 15.56 | picks the second image 97.78% of the time |

  — [arXiv HTML 2505.05026](https://arxiv.org/html/2505.05026v5)
- Reasoning strategies:
  - Self-Refine hurt: Claude 3.5 consistent accuracy fell from 24.22 to 20.44.
  - One round of multi-agent debate helped: +8.89 points for GPT-4o, +5.78 for Claude 3.5, mostly by reducing position bias.
  - Three debate rounds fell back to zero-shot level. — [arXiv HTML 2505.05026](https://arxiv.org/html/2505.05026v5)

**Design2Code (Si et al., arXiv Mar 2024)**
- 484 real webpages. Metrics:
  - Block-Match, Text (Dice), Position, and text Colour (CIEDE2000)
  - CLIP-ViT-B/32 similarity on screenshots with text inpainted
- Models "mostly lag in recalling visual elements … and generating correct layout designs". — [arXiv 2403.03163](https://arxiv.org/abs/2403.03163); [HTML](https://arxiv.org/html/2403.03163v3)
- Self-revision (the model sees its own render and revises) gave only minor gains: GPT-4V Block-Match 87.6 → 88.8, Position 80.2 → 81.1. It gave none for Gemini, and the human pairwise evaluation found no substantial gain for GPT-4o.
- Humans judged about 49% of GPT-4V pages exchangeable with the original and about 64% better designed.
- A logistic regression on the automatic metrics predicted human win/lose with 79.9% accuracy. Text similarity had a negative coefficient, because humans weight high-level visual effect. — [HTML](https://arxiv.org/html/2403.03163v3)

**UICoder (Wu et al., NAACL 2024; arXiv Jun 2024)**
- An open LLM self-generates UI code. Compilers filter out failing code, a multimodal model scores and de-duplicates the rest, the model is fine-tuned on the result, and the loop repeats.
- It beat all downloadable baselines and approached proprietary models. This is the automated generate → judge → filter pattern at dataset scale. — [arXiv 2406.07739](https://arxiv.org/abs/2406.07739)

**UXAgent (CHI EA 2025; arXiv Feb 2025)**
- LLM persona agents plus a "universal browser connector" simulate thousands of users on a live site. Outputs are qualitative (interviewing an agent about its reasoning), quantitative (action counts) and video.
- The only evaluation was a heuristic review by 5 UX researchers, with no accuracy numbers. — [arXiv 2502.12561](https://arxiv.org/abs/2502.12561)

**PerceptUI (arXiv Jun 2026)**
- Persona-conditioned MLLM "synthetic users" that answer interface questions with rationales. They are trained with contrastive reflection fine-tuning and then reflective prompt evolution on failure traces.
- The abstract claims "human-level realism" but gives no numbers. Treat as unverified. — [arXiv 2606.05697](https://arxiv.org/abs/2606.05697)

### Inferences
- **What improved accuracy, ranked by evidence:**
  1. Explicit guidelines or a rubric in the prompt: about 2.7× more helpful findings than no heuristics in Duan 2024 (38 vs 14).
  2. Retrieved few-shot expert critiques plus coordinate-based visual prompting: +55% comment quality in UICrit.
  3. Separate calls for detect, localize and rephrase: shown in both Duan papers.
  4. Order-swapped pairwise judging, or a single debate round: WiserUI.
  5. Multi-sample median: the MLLM-judge protocol.

  Self-refine/self-revision of a critique or render has small, null or negative effects (Design2Code, WiserUI, Duan iterative decay).
- **Where a VLM critic is most trustworthy:** relative comparisons of clearly different designs; Visual Hierarchy, Trust and Interesting/distinctiveness ranking; catching text and wording issues ("catching subtle errors, improving text"). It is least trustworthy for absolute scores, Ease of Use, Comfort, subtle pixel alignment, and predicting behavioural outcomes such as conversion.
- **Proposed rubric, built only from dimensions with evidence behind them:**
  - **Visual hierarchy and focal point** (MLLM-judge factor; CRAP contrast)
  - **Alignment and grid** (CRAP alignment). Delegate measurement to deterministic lint; the VLM only flags gross issues.
  - **Proximity and grouping** (CRAP proximity; Duan semantic grouping)
  - **Repetition and consistency** (CRAP repetition; token adherence via lint)
  - **Typography scale and pairing** (UIClip "bad text sizing"; Anthropic frontend-design typography)
  - **Colour and contrast** (deterministic first)
  - **Clarity and learnability of the primary task** (UICrit learnability; Nielsen)
  - **Efficiency** (UICrit)
  - **Trust and credibility**
  - **Distinctiveness/"Interesting" vs the template.** Judge this pairwise against a baseline screenshot of the unmodified Inceptor template, because pairwise accuracy is highest on "Interesting" (78%).
  - Each finding should follow Sadler's three parts (standard → gap → fix) plus a selector, viewport, theme and severity.
- **Cost:** VLM critique needs an Anthropic API key, or runs inside the Claude Code session at no extra infrastructure. UIClip needs the model weights. It is a ViT-B/32-scale CLIP, probably CPU-feasible for a handful of screenshots, but weight release could not be confirmed. UXAgent-style simulated users are expensive (many agent runs) and unvalidated, so they are not suited to every PR.

### Gaps
- Exact per-technique ablations in UICrit beyond the headline (shots × selection strategy) were only partly visible. The last ~19k characters of the HTML were not read.
- Could not verify Sketch2Code (arXiv 2410.16232), WebSight (HF, arXiv 2403.09029) or Prototype2Code (arXiv 2405.04975) in this session. These IDs are leads from memory, not verified facts. FigmaEval (arXiv 2611.32321, Nov 2026) and a 2025 Berkeley tech report ([EECS-2025](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/31646.html)) surfaced in search but were not read.
- No CHI/UIST/DIS 2025–2026 paper was found measuring Claude 4.x-class models on expert-annotated UI critique. The newest numbers for Claude come from WiserUI-Bench (Claude 4.5 Sonnet) and MLLM-judge (Claude 3.5 Sonnet).
- UIClip public weights and code: the paper says "plan to release". Current availability was not confirmed.

---

## 2. Known VLM weaknesses in judging UIs and mitigations

### Takeaway
VLMs are imprecise about geometry (overlap, counting, small separations, localization IoU near 0 without visual scaffolding). They are near chance on absolute quality, strongly position-biased in pairwise tasks, prone to over-applying rules and inventing issues, and compress score variance. Mitigations with evidence: coordinate or patch overlays, crops of separated regions, DOM plus screenshot, element-referenced structured output, multi-sample aggregation, order-swapped pairwise comparison, and routing anything measurable to deterministic code.

### Cited Findings
- **Low-level geometry (BlindTest, "VLMs are blind", arXiv Jul 2024):**
  - 7 trivial tasks: circle overlap, line intersections, circled letter, counting.
  - 4 VLMs averaged 58.07%; Claude 3.5 Sonnet was best at 77.84% (humans 100%).
  - Failures concentrate where shapes overlap or sit close together, across resolutions. Accuracy is near 100% when elements are widely separated.
  - Linear probes show the encoder holds the information but the LM fails to decode it. — [arXiv 2407.06581](https://arxiv.org/abs/2407.06581)
- **Localization:** UI critique boxes have IoU 0.004 from a raw screenshot and 1.1e-5 with a grid overlay. Numbered patches reach 0.222 and edge coordinates 0.186. — [UICrit HTML](https://arxiv.org/html/2407.08850)
- **Hallucinated or over-applied issues:**
  - Only 13.1% of raw Gemini critiques were valid. — [UICrit HTML](https://arxiv.org/html/2407.08850)
  - GPT-4 over-applied guidelines (12/12 designers), repeated comments per element type, and switched guidelines after a dismissal. — [Duan CHI'24 HTML](https://arxiv.org/html/2403.13139)
  - Anthropic's own Claude Code guidance warns: "A reviewer that's asked to find problems will always find *something*. If you fix every finding, you end up with extra abstraction layers…" and recommends scoping the review ("skip style"). — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- **Absolute judgement near chance:** GPT-4V scored 51.58% on pairwise design-quality preference against designer labels. — [UIClip HTML](https://arxiv.org/html/2404.12500)
- **Position bias:** o1 picks the second image 97.78% of the time. Consistent accuracy falls to about 15–35% for every model tested, including Claude 4.5 Sonnet at 32.33%. — [WiserUI HTML](https://arxiv.org/html/2505.05026v5)
- **Score compression and bias:** models produce less variance than humans, overrate Ease of Use, underrate Interesting/Aesthetic Pleasure/Comfort, and are only 35–38% exact on a 1–7 scale. The protocol used 10 samples and the median. — [MLLM-judge HTML](https://arxiv.org/html/2510.08783v1)
- **Structure-only input misses visual facts:** the JSON-tree input flagged overlaps that weren't visible and missed visual centre alignment. A screenshot-only multimodal model was worse still at the time (early 2024). — [Duan CHI'24 HTML](https://arxiv.org/html/2403.13139)
- **Image downscaling [not fetched]:** Claude's vision docs state that large images are downscaled. Historically the long edge was capped at about 1568 px, which makes full-page screenshots lossy for small text. Verify the current limit for the model in use. — [Claude vision docs](https://docs.claude.com/en/docs/build-with-claude/vision)
- **Iteration decay:** critique quality fell across successive rounds on improving designs (accuracy 52% → 39%). — [Duan CHI'24 HTML](https://arxiv.org/html/2403.13139)

### Inferences
Mitigation protocol for Inceptor's critic, each step tied to the evidence above:
1. **Never send a full-page screenshot.** Capture viewport-sized tiles (e.g. 1440×900, 768×1024, 375×812) and crops of each landmark (`header`, `main > section`, `footer`), each under the model's downscale threshold. This follows BlindTest (separation and resolution matter) and the downscale note.
2. **Screenshot plus DOM digest together.** Send a compact JSON list of visible elements: stable id, role, text snippet, bbox, computed font-size/weight/colour/bg. Ask the model to reference findings by that id. This fixes Duan's JSON blind spots and the VLM's localization failures (IoU ≈ 0). Element ids replace the model's own bounding boxes.
3. **Optional overlay:** draw numbered boxes (Set-of-Mark style) on the screenshot. This is the analogue of UICrit's best-scoring "numbered patches" condition.
4. **Structured output schema:** `{dimension, element_id, viewport, theme, severity: blocker|high|medium|nit, standard, gap, fix, confidence}`. Cap at N findings per dimension. Explicitly list "do not flag" conventions (universal icons without labels, intentional brand choices) to counter over-application.
5. **Self-consistency:** run k = 3 samples, keep findings that recur in ≥2 (by element id + dimension), take the median of any scores.
6. **Pairwise with order swap for judgements** (distinctiveness vs the template, before/after a fix). Count a "win" only if it is consistent in both orders, otherwise "tie". This is the WiserUI consistent-accuracy rule.
7. **Verify measurable claims with code.** If the critic says "misaligned" or "inconsistent spacing", re-check with the deterministic linter (section 4) before routing to forja. Drop the finding if it isn't confirmed.
8. **Limit rounds:** one critique → fix → one confirmation pass. Do not loop the critic to convergence. The judge's output is advisory below "high" severity.

### Gaps
- No study found that directly measures the gain from DOM + screenshot over screenshot-only for modern models (Claude 4.x/GPT-5-class) on UI critique. The recommendation is plausible, not proven.
- No numbers found on crop/zoom effects specifically for UI critique; the evidence is from BlindTest's general findings.
- The current Claude image resolution limits for 2026 models were not verified this session.

---

## 3. Practical agent loops: Anthropic guidance, Playwright/DevTools MCP, public design-review sub-agents

### Takeaway
Anthropic's guidance is to give Claude a check it can run with pass/fail output, such as "a browser screenshot next to the mockup". It also recommends demanding evidence (the screenshot or command output) and using a fresh-context, read-only reviewer sub-agent with a scoped prompt. Anthropic's Nov 2025 frontend-design post names "distributional convergence" as the reason unguided output looks generic. The best-known public design-review sub-agent (OneRedOak) is a Playwright-MCP checklist across 3 viewports with Blocker/High/Medium/Nit triage.

### Cited Findings
- **Pass/fail checks:** "Give Claude something it can run that comes back pass or fail. Once it has that, it can keep going on its own". The listed checks include "A browser screenshot next to the mockup". Also: "ask Claude for *evidence*: the command it ran and its output, or the screenshot". `/verify` has Claude "build and run the app and look at the result", which "catches the kind of problem that tests and typechecks miss". — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- **Independent review:**
  - "A fresh reviewer does help, because it hasn't seen your reasoning".
  - A custom sub-agent in `.claude/agents/` restricted to `tools: Read, Grep, Glob` is a reviewer whose inability to edit "is enforced by Claude Code rather than requested in a prompt".
  - A Stop hook (exit code 2) can force the loop until a check passes. — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- **Distributional convergence (Anthropic, "Improving frontend design through Skills", 12 Nov 2025):**
  - "Safe design choices–those that work universally and offend no one–dominate web training data". Unguided output defaults to Inter/Roboto/Arial/Open Sans/Lato/system fonts, "purple gradients on white backgrounds", minimal animation and predictable layouts. The model also re-converges on choices like Space Grotesk across generations.
  - Guidance: "Use extremes: 100/200 weight vs 800/900, not 400 vs 600"; "Dominant colors with sharp accents outperform timid, evenly-distributed palettes"; one orchestrated page-load motion over scattered micro-interactions; atmospheric backgrounds; "Vary between light and dark themes, different fonts, different aesthetics".
  - The ~400-token skill was judged only by side-by-side screenshots, with no formal metric. — [Claude blog](https://claude.com/blog/improving-frontend-design-through-skills)
- **OneRedOak `design-review` agent** (public Claude Code workflow) — [design-review-agent.md](https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/design-review-agent.md)
  - Principle: "Live Environment First" (assess the running UI before code).
  - Phases:
    0. Preparation: read the PR and diff, open the preview, 1440×900
    1. Interaction and flow: hover, active and disabled states; destructive confirmations
    2. Responsiveness: 1440 / 768 / 375 px, no horizontal scroll or overlap
    3. Visual polish: alignment, spacing, typography hierarchy, colour consistency, image quality
    4. Accessibility, WCAG 2.1 AA: keyboard, focus visibility, Enter/Space, semantics, labels, alt text, 4.5:1 contrast
    5. Robustness: invalid input, content overflow, loading, empty and error states
    6. Code health: component reuse, tokens over magic numbers
    7. Content and console errors
  - Tools: `browser_navigate`, `browser_click`, `browser_type`, `browser_take_screenshot`, `browser_resize`, `browser_snapshot` (accessibility/DOM), `browser_console_messages`.
  - Triage: [Blocker] / [High-Priority] / [Medium-Priority] / Nit.
  - Rules: "Problems Over Prescriptions" (describe impact, not the fix); screenshots as evidence; open with what works. Output is a markdown summary grouped by severity.
- **Duan CHI 2024:** a rephrasing step that didn't see the UI produced vague advice. Users valued element-linked findings and guideline citations. — [Duan CHI'24 HTML](https://arxiv.org/html/2403.13139)
- **Generate → judge → filter at scale works when the judge is automatic** (compiler plus multimodal scorer). — [UICoder](https://arxiv.org/abs/2406.07739)

### Inferences
- **Recommended Inceptor flow** (fits the dedalo → forja → centinela structure):
  1. Run a **deterministic Playwright design-lint script** in `npm test`/CI with no API key. It emits JSON.
  2. Run a **`critico`-style read-only sub-agent** (tools: Read, Glob, Grep plus Playwright MCP screenshot/snapshot/resize only, no Edit). It takes as input the dedalo spec (`docs/design/*.md`), the lint JSON, and screenshot tiles at {375, 768, 1440} × {light, dark}. It also gets a baseline screenshot of the stock template for the distinctiveness pairwise check.
  3. It outputs the structured findings from section 2 with a routing token mirroring centinela: `DESIGN_OK` / `DESIGN_RETRY_FORJA` / `DESIGN_NEEDS_HUMAN`.
  4. Blockers come only from deterministic checks. VLM-only findings are capped at "high" and must cite an element id and the spec section.
- **Review against the spec, not "find problems":** the prompt should be "compare page X against `docs/design/<spec>.md`: hierarchy, type scale, palette, spacing rhythm, distinctive elements promised by the spec; report gaps; skip personal taste". This follows Anthropic's "review against your spec" and "skip style" advice.
- **Viewports and themes:** at least 375 / 768 / 1440 (OneRedOak) plus 320 for WCAG reflow, and `emulateMedia({ colorScheme: 'dark' | 'light' })`, plus `reducedMotion: 'reduce'` for motion-safe checks. Capture after `document.fonts.ready` and with animations disabled, so screenshots are deterministic (reuse the existing visual-regression setup).
- **Cost control (fits AGENTS.md CI budget):**
  - Deterministic lint runs in CI.
  - The VLM critique runs locally inside the Claude Code session, where the key and tokens are already in use, or in CI only on PRs labelled for design. It should be a skill or sub-agent, not a CI job.
  - Roughly 6 tiles × 3 samples per page is the budget-relevant multiplier.

### Gaps
- Chrome DevTools MCP (Google, 2025) was not researched this session: its tool list (performance traces, screenshots, emulation, any Lighthouse integration) is unverified.
- Other public Claude Code design-review agents (beyond OneRedOak) and Anthropic's `/verify` internals were not examined.
- No controlled study found on how many screenshot→fix iterations help Claude on frontend tasks. Design2Code's self-revision result (minor gains) is the nearest evidence.

---

## 4. Deterministic design linting computable from DOM/CSS (Playwright + plain JS)

### Takeaway
Most of what reviewers call "polish" (type scale, spacing rhythm, palette discipline, alignment, line length, target size, overflow, layout shift, z-index sprawl) is measurable from computed styles and bounding boxes in one `page.evaluate` per viewport. These checks are cheap, deterministic, need no API key, and should be the blockers. The VLM handles only the judgement dimensions.

### Cited Findings
- **Project Wallace `@projectwallace/css-analyzer`** (MIT; Node and browser) has collectors for:
  - unique `font_sizes` (including from the `font` shorthand), `font_families`, `line_heights`
  - `colors` (unique values, formats, per-property counts)
  - `box_shadows`, `z_indexes`, `units` (spacing), at-rules/media queries, custom properties
  - specificity (min/max/mean/mode) and selector/value complexity
  - An `analyze_design_tokens()` preset bundles the token collectors. Usage: `analyze(css, { colors: colors(), sizes: font_sizes(), z: z_indexes() })`. — [GitHub projectwallace/css-analyzer](https://github.com/projectwallace/css-analyzer)
- **Project Wallace docs:** "Constyble in CI" recipe and a CSS design-tokens tool (details not on the page fetched). — [projectwallace.com/docs](https://www.projectwallace.com/docs)
- **WCAG 2.2 thresholds [not fetched; standards pages]:**
  - Target Size (Minimum) SC 2.5.8 (AA): 24×24 CSS px, or adequate spacing. — [W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
  - Target Size (Enhanced) SC 2.5.5 (AAA): 44×44. — [W3C Understanding 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)
  - Reflow SC 1.4.10: content usable at 320 CSS px width without two-dimensional scrolling. — [W3C Understanding 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
  - Visual Presentation SC 1.4.8 (AAA): line width ≤80 characters. — [W3C Understanding 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)
  - Text Spacing SC 1.4.12: no loss of content with line-height 1.5, paragraph spacing 2×, letter spacing 0.12em, word spacing 0.16em. — [W3C Understanding 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
- **CLS [not fetched]:** "good" is ≤0.1. — [web.dev CLS](https://web.dev/articles/cls)
- **axe-core [not fetched]:** best-practice rules include `heading-order`, `page-has-heading-one`, `landmark-*` and `region`. WCAG 2.2 `target-size` is a rule in recent axe-core. These are enabled via tags `best-practice` / `wcag22aa`. — [axe-core rule descriptions](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md)
- **Colour distance:** Design2Code uses CIEDE2000 for colour fidelity. — [Design2Code HTML](https://arxiv.org/html/2403.03163v3)
- **OKLab is a perceptually uniform space [not fetched]:** Euclidean ΔE_OK is a simple Node-computable distance. — [Ottosson, OKLab](https://bottosson.github.io/posts/oklab/)
- **OneRedOak's checklist** includes "design tokens over magic numbers", no horizontal scroll at 375/768/1440, content overflow, and consistent spacing and typography. — [design-review-agent.md](https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/design-review-agent.md)

### Inferences
Concrete check list. All of these run as Playwright `page.evaluate` over visible elements (`getBoundingClientRect`, `getComputedStyle`), once per viewport {320, 375, 768, 1440} × theme {light, dark}. Thresholds are proposed defaults, to calibrate on the template.

| # | Check | Computation | Proposed fail/warn |
|---|---|---|---|
| 1 | **Type-scale adherence** | Distinct computed `font-size` px over visible text nodes. Map each to the nearest token in the Tailwind v4 `--text-*` scale. | warn >8 distinct sizes per page; fail any size off-scale by >1px (catches `text-[13px]`) |
| 2 | **Font family/weight sprawl** | Distinct `font-family` first-family and `font-weight` | warn >3 families or >4 weights; flag Inter/Roboto/Arial/system as the display face if the spec asks for distinctiveness (Anthropic list) |
| 3 | **Heading ratio and hierarchy** | Sizes of h1>h2>h3 monotonic; ratio between adjacent levels ≥ ~1.125; exactly one h1; no skipped levels | fail non-monotonic or multiple h1 |
| 4 | **Spacing-scale adherence** | Collect margin/padding/gap px on visible elements; check that each is a multiple of the base unit (Tailwind `--spacing`, 4px) or in an allowed set | warn >5% off-scale values; report histogram (rhythm) |
| 5 | **Vertical rhythm between sections** | Gaps between consecutive top-level `main > *` boxes | warn coefficient of variation >0.5 among section gaps |
| 6 | **Colour count and off-palette** | Distinct computed `color`, `background-color` and `border-color` (non-transparent); convert to OKLab; match to token palette (from `global.css` custom properties) with ΔE_OK < 0.02 | warn >N distinct; fail any off-palette colour not in tokens |
| 7 | **Contrast in context** | Already covered by axe and the token-pair test. Extend to text over gradients/images by sampling screenshot pixels under the text bbox. | AA 4.5:1 / 3:1 large |
| 8 | **Alignment / edge consistency** | Cluster left edges (x) of visible block elements in `main` within ±1px. Count distinct alignment lines. Flag elements whose left edge is 1–4px off a populated line ("near miss"). | warn near-misses >0; warn >k distinct left edges at mobile |
| 9 | **Centre alignment** | For elements with `text-align:center` or flex-centred, compare the bbox centre to the parent centre | flag >2px offset (fixes Duan's JSON blind spot) |
| 10 | **Line length** | For `p`, `li`, and `dd` with >1 line: width ÷ average character width (use `ch` from a canvas `measureText('0')`), or count characters per rendered line via Range rects | warn outside 45–75ch, fail >80ch (WCAG 1.4.8 AAA) |
| 11 | **Tap target size** | Interactive elements (`a, button, [role=button], input, select, summary, [tabindex]`) bbox ≥24×24 (2.5.8). Report <44×44 at mobile as warn. Spacing exception: 24px circle non-overlap. | fail <24 without spacing |
| 12 | **Horizontal scroll / reflow at 320** | `document.documentElement.scrollWidth > innerWidth + 1`; list elements whose right edge > viewport | fail |
| 13 | **Text overflow / clipping** | Elements with `scrollWidth > clientWidth` and `overflow` hidden/clip without `text-overflow: ellipsis`. Re-run after injecting WCAG 1.4.12 text-spacing CSS. | fail on clipped text |
| 14 | **Overlap** | Pairwise intersection of visible text/interactive boxes not in a parent–child relation and not position:fixed overlays | fail on text–text overlap |
| 15 | **Layout shift** | `PerformanceObserver({type:'layout-shift', buffered:true})` sum (excluding `hadRecentInput`) during load plus a scroll | fail >0.1 (web.dev) |
| 16 | **Images** | `alt` present (axe). Rendered aspect vs `naturalWidth/naturalHeight` within 2% unless `object-fit: cover/contain`. `naturalWidth` ≥ rendered × DPR. Explicit width/height attributes (CLS). | warn distortion/upscaling |
| 17 | **Primary CTA count** | Count visible buttons/links styled as the primary variant (data attribute from the shadcn `Button` variant, or computed bg = `--primary`) within each viewport-height band | warn >1–2 primary per screenful |
| 18 | **z-index sprawl** | Distinct computed `z-index` values (also Wallace `z_indexes`) | warn >5 distinct or any >9999 |
| 19 | **Heading/landmark order** | axe `heading-order`, `page-has-heading-one`, `region` (best-practice tag) | per axe |
| 20 | **Dark-mode parity** | Run 1–19 in dark theme; flag colours that don't change between themes (hard-coded) and elements whose contrast fails only in dark | fail on dark-only contrast failures |
| 21 | **Static CSS hygiene** | Run Wallace on built CSS: unique font sizes, colours, z-indexes, `!important` count, specificity max | trend/budget, not fail |
| 22 | **Template-default fingerprint** (feeds section 5) | Record display font family, primary hue (OKLCH), radius token, hero layout signature (bbox grid of first viewport) | compare vs stock template |

- Output these as one JSON report per page×viewport×theme. Element references are a CSS path plus `data-testid` if present. The VLM critic receives the JSON, and forja can act on it directly.
- Calibrate thresholds by running on the current `/`, `/showcase` and `/dashboard` pages and accepting their numbers as the baseline budget, the same pattern as Lighthouse budgets.
- Prefer computed-style (runtime) checks over static CSS analysis for Tailwind v4. A utility present in the CSS doesn't mean it is visible on a given page. Static Wallace stats are a useful global trend metric.

### Gaps
- No peer-reviewed validation was found that these specific thresholds (e.g. >8 font sizes, near-miss alignment) correlate with expert design ratings. They are practitioner heuristics. Miniukovich-style metrics (section 6) are the closest validated relatives.
- Polypane, Stylelint plugins (e.g. stylelint-declaration-strict-value, stylelint-scales) and Figma lint plugins were not researched in this session.
- Lighthouse's own audits relevant to design (tap targets were removed from Lighthouse SEO audits in recent versions, per my recollection) were not verified.

---

## 5. Measuring visual distinctiveness / diversity between generated projects; research on homogenisation

### Takeaway
Homogenisation of LLM-generated web design is named and acknowledged by Anthropic ("distributional convergence", Nov 2025) and analysed conceptually by Shin et al. (Mar 2026). No empirical paper was found that measures it with screenshot or embedding distances. A practical metric stack combines cheap pixel and palette distances (pHash/SSIM, OKLab ΔE palette distance, a token-vector distance) with one learned perceptual embedding (CLIP/DINO/DreamSim). It is aggregated over a set with a diversity score (e.g. Vendi) and compared against the stock template.

### Cited Findings
- **Anthropic** names "distributional convergence": unguided generations sample the "high-probability center" of web training data (Inter, purple-on-white gradients, minimal motion, predictable layouts) and re-converge on new defaults like Space Grotesk. — [Claude blog, 12 Nov 2025](https://claude.com/blog/improving-frontend-design-through-skills)
- **Shin et al., "Interrogating Design Homogenization in Web Vibe Coding" (arXiv Mar 2026; UW + Microsoft Research)** is conceptual, not empirical. It reviews 63 sources (13 academic, 50 grey literature) and walks through 6 platforms. The authors say "future works could provide empirical evidence".
  - Sources of homogenisation:
    - training-data defaults (Western-centric)
    - frictionless generate-and-accept UX
    - framework defaults ("Bootstrap and Tailwind CSS already converged web aesthetics")
    - overreliance and design fixation
    - feedback loops into future training ("model collapse")
  - Mitigations ("productive friction"):
    - micro: reflective prompting and mood-board choice before generating
    - meso: "contextual anchoring", ingesting design tokens or brand guides and comparing output against them
    - macro: community style adapters plus provenance
  - None of the mitigations were evaluated. — [arXiv HTML 2603.13036](https://arxiv.org/html/2603.13036v1)
- **Related evidence in text:** prior work found that co-writing with InstructGPT increased inter-author similarity and reduced lexical and content diversity. This is cited in the abstract of a 2026 essay-homogenisation paper; secondary citation. — [arXiv 2603.21228](https://arxiv.org/pdf/2603.21228)
- **Screenshot similarity as used in benchmarks:** Design2Code uses CLIP-ViT-B/32 cosine similarity on screenshots with text inpainted (so content doesn't dominate) and CIEDE2000 for colour. CLIP similarity had a positive association with human preference (logistic coefficient 0.49, p<0.001). — [Design2Code HTML](https://arxiv.org/html/2403.03163v3)
- **UIClip** is a UI-specific CLIP whose embedding space is trained on design quality and relevance. A candidate embedding for UI similarity, but its pairwise objective hurt retrieval (MRR about 0.09–0.12 vs 0.39). — [UIClip HTML](https://arxiv.org/html/2404.12500)
- **DreamSim [not fetched]:** an ensemble of CLIP/DINO/OpenCLIP features fine-tuned on human similarity judgements, better aligned with human perceptual similarity than SSIM/LPIPS-style metrics. — [arXiv 2306.09344](https://arxiv.org/abs/2306.09344)
- **Vendi Score [not fetched]:** a set-level diversity metric, the exponential of the entropy of the eigenvalues of a similarity matrix. Interpretable as the "effective number of distinct items"; works with any kernel. — [arXiv 2210.02410](https://arxiv.org/abs/2210.02410)
- **OKLab [not fetched]:** Euclidean distance in OKLab approximates perceived colour difference and is simple to compute in plain JS. — [Ottosson](https://bottosson.github.io/posts/oklab/)

### Inferences
Proposed distinctiveness metrics for Inceptor, cheapest first:
1. **Token-vector distance (no screenshots).** Build a vector per project from `global.css`/`site-meta`:
   - display/body font families (categorical)
   - type-scale ratio
   - base spacing
   - radius
   - primary/accent/background colours in OKLCH
   - shadow style
   - motion presence
   - light/dark default

   Distance to the stock template: Hamming on categoricals plus normalised Euclidean on numerics. It catches "didn't change the defaults" with zero cost.
2. **Palette distance.** Extract the top-k (k = 5–8) colours from the 1440 light screenshot by area, weighted by area. Compute an OKLab earth-mover or Chamfer distance against the template palette. Flag when the primary hue is within ~15° of the template's or of a "convergence list" (purple/indigo-on-white, per Anthropic).
3. **Layout signature.** Downsampled bounding-box occupancy grid of the first viewport (e.g. 12×8 cells, from DOM boxes of text/media/CTA), with IoU/Jaccard vs the template. This catches the "centred hero + 3 feature cards" convergence without pixels.
4. **Pixel-level:**
   - perceptual hash (dHash/pHash) Hamming distance
   - SSIM on greyscale 256-px thumbnails
   - Both are pure Node (`sharp` + a small hash, or `ssim.js`), no GPU. Low distance means a near-clone (good for "is this just the template?"), but these are insensitive to style similarity across different content.
5. **Learned embedding:**
   - CLIP ViT-B/32 or DINOv2 small cosine on screenshots with text blurred or inpainted (Design2Code practice), or DreamSim for human-aligned similarity.
   - CPU-feasible for a few images via ONNX/transformers.js. A GPU is optional, and the model download is about 100–600 MB, so it is not for every CI run.
   - Use for the cross-project diversity report: compute a pairwise similarity matrix across N generated projects, then the Vendi Score as "effective number of distinct designs".
6. **VLM pairwise "Interesting/distinctiveness" vs the template.** Order-swapped, consistent wins only. Evidence that MLLMs rank "Interesting" best (78% pairwise).

- **Gate design:** fail only on (1) plus (3) near-identity to the template, when the dedalo spec promised a distinct direction. Report (2), (4) and (5) as trend metrics across `create-inceptor-app` outputs.
- **Homogenisation monitoring at the generator level:** periodically generate K projects from varied briefs and track the Vendi Score of embeddings, plus the frequency table of display fonts and primary hues. A rising share of one font or hue is the empirical "distributional convergence" signal the literature lacks.

### Gaps
- **No empirical study** found that measures homogenisation of LLM-generated websites with screenshot embeddings, palettes or fonts. The Shin et al. paper explicitly lacks it, and an aggregator's claim of measured "Western-centric convergence" could not be confirmed. This is an open research opportunity for Inceptor.
- No validation found that CLIP/DINO/DreamSim distances on UI screenshots track designer judgements of "distinct style" (as opposed to content similarity). Design2Code's CLIP result is about fidelity to a target, not style diversity.
- Thresholds for "too similar" (e.g. CLIP cosine > 0.9) are not established in the literature.

---

## 6. Aesthetic metrics literature (complexity, balance, symmetry, whitespace, colourfulness)

### Takeaway
Classic computational-aesthetics work shows that a small set of screenshot metrics (visual clutter/complexity, colourfulness/colour variability, symmetry, balance, whitespace, grid quality) explains roughly half the variance in perceived webpage aesthetics. These are cheap pixel or DOM computations (CPU, no API key). They are best used as trend and outlier signals, not pass/fail design verdicts.

### Cited Findings
- **Miniukovich & De Angeli, "Computation of Interface Aesthetics" (CHI 2015, honourable mention):**
  - 8 automatic GUI-aesthetics metrics, validated on 140 webpage screenshots rated on a 5-point scale.
  - Visual clutter, symmetry and colour variability were associated with aesthetics preferences.
  - The full model explained up to 51% of aesthetics ratings and 50% of complexity ratings (figures from a search summary of the paper and thesis; not read in full). — [DBLP record](https://dblp.uni-trier.de/rec/conf/chi/MiniukovichA15.html); [UniTN record](https://iris.unitn.it/handle/11572/116796); [Miniukovich PhD thesis](https://iris.unitn.it/retrieve/4428babf-9533-4673-b270-55d7adbd29f9/aesthetics_thesis_v1.2.12_final_1.pdf)
- **Miniukovich & De Angeli, "Quantification of Interface Visual Complexity" (AVI 2014):** an earlier complexity metric set. — [academia.edu](https://www.academia.edu/11396872/Quantification_of_Interface_Visual_Complexity)
- **Aalto Interface Metrics (AIM)** (MIT): an open-source service for computational GUI evaluation.
  - Stack: Python/Tornado backend, Vue frontend, Selenium + Chrome screenshots, Docker Compose.
  - Metrics are configured in `metrics.json`. Some metrics are "extremely CPU intensive" and one ships large model files. The README fetched did not list the metrics or mention a GPU. — [GitHub aalto-ui/aim](https://github.com/aalto-ui/aim)
- **Hasler & Süsstrunk colourfulness [not fetched]:** "Measuring colourfulness in natural images" (SPIE 2003). In opponent space, rg = R−G and yb = ½(R+G)−B, and M = √(σ_rg²+σ_yb²) + 0.3·√(μ_rg²+μ_yb²). It is trivial to compute from a screenshot buffer. — [DOI 10.1117/12.477378](https://doi.org/10.1117/12.477378)
- **Reinecke et al., "Predicting users' first impressions of website aesthetics with a quantification of perceived visual complexity and colorfulness" (CHI 2013) [not fetched]:** computed complexity and colourfulness from screenshots predict first-impression appeal, with demographic differences in preferred levels. — [DOI 10.1145/2470654.2481281](https://doi.org/10.1145/2470654.2481281)
- **Ngo, Teo & Byrne, "Modelling interface aesthetics" (Information Sciences, 2003) [not fetched]:** formula-based layout measures (balance, equilibrium, symmetry, sequence, cohesion, unity, proportion, simplicity, density, regularity, economy, homogeneity, rhythm, order/complexity) computed from object bounding boxes. Directly computable from DOM rects. — [DOI 10.1016/S0020-0255(02)00326-X](https://doi.org/10.1016/S0020-0255(02)00326-X)
- **Lindgaard et al., "Attention web designers: You have 50 milliseconds to make a good first impression!" (Behaviour & IT, 2006) [not fetched]:** visual-appeal judgements form within about 50 ms, which motivates screenshot-level (first-viewport) metrics. — [DOI 10.1080/01449290500330448](https://doi.org/10.1080/01449290500330448)
- **CRAP (contrast, repetition, alignment, proximity)** is the defect taxonomy UIClip uses for its suggestions, a learned counterpart to these metrics. — [UIClip HTML](https://arxiv.org/html/2404.12500)

### Inferences
- **Cheap implementations in Node + Playwright** (CPU only, no key):
  - Colourfulness (Hasler–Süsstrunk) from the screenshot via `sharp` raw pixels.
  - Whitespace ratio: the share of first-viewport area not covered by text/media/control bboxes, or pixels within ΔE of the background.
  - Visual complexity proxies: edge density (Sobel on greyscale), number of distinct leaf blocks in the first viewport, and PNG/JPEG compressed size per pixel, a well-known complexity proxy (not verified this session).
  - Ngo-style balance and symmetry from DOM bboxes, weighted by area: left/right and top/bottom area moments.
  - Grid quality: the number of distinct alignment lines (shared with lint check 8).
- **Use them as bands, not targets.** The literature reports correlations with appeal (about 50% variance explained) and demographic variation (Reinecke), not universal optima. Flag only outliers relative to the template baseline and to the dedalo spec's intent: a "dense dashboard" spec should not be penalised for complexity, while a "calm editorial" spec should flag high clutter.
- **Mapping to Inceptor's rubric:** complexity/clutter ↔ hierarchy and focal point; colourfulness ↔ palette commitment (Anthropic's "dominant colors with sharp accents"); symmetry/balance ↔ layout dimension; whitespace ratio ↔ spacing rhythm.

### Gaps
- Exact metric definitions and coefficients for Miniukovich & De Angeli 2015 and Reinecke 2013 were not read in full this session. The 51%/50% figures come from a search summary of the CHI paper and thesis.
- AIM's current metric list (expected to include colourfulness, clutter, contour congestion, white space, grid quality and saliency) was not confirmed from the repo page fetched.
- No 2023–2026 study found re-validating these classic metrics on modern Tailwind/shadcn-style sites or on LLM-generated pages. Whether they discriminate good from mediocre generated pages, which all tend to be clean and low-clutter, is unknown.
