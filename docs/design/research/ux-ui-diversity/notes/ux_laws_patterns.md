# UX laws, heuristics and flow patterns for Inceptor agents (checklist-ready rules)

Research notes for the dedalo (designer), prometeo (planner), forja (implementer) and centinela (validator) sub-agents. Sources accessed 2026-12-04. Rule IDs (e.g. `SRCH-03`) are proposals so specs and reviews can cite rules by ID. Anything in **Cited Findings** comes from the linked source. Anything in **Inferences** is my derivation, turning those findings into checkable rules. Quotes are short fragments. NN/g, Baymard and lawsofux text is copyrighted (licences are covered in section 7), so these notes paraphrase it.

---

## 1. Nielsen's 10 usability heuristics (current NN/g wording), severity ratings, and how a heuristic evaluation is run

### Takeaway
The 10 heuristics have not changed in substance since 1994. NN/g refined the definitions in a 2020 update, and the page was last reviewed on 30 Jan 2024. Each heuristic translates into properties you can check on a screen. NN/g's method: 3–5 evaluators work independently, each makes two passes (learn, then critique) in 1–2 hours, and each finding is recorded as issue → violated heuristic → fix. Severity (0–4) is rated in a separate step afterwards, independently by each rater, using the mean of about 3 raters. Severity weighs frequency, impact and persistence, plus market impact.

### Cited Findings

**Heuristic definitions (NN/g "10 Usability Heuristics for User Interface Design")**. Published 24 Apr 1994 by Jakob Nielsen. A 2020 update added explanation and examples and "slightly refined the language of the definitions". The page credits Kate Moran and Feifei Liu with the updated names, descriptions and examples. Last reviewed 30 Jan 2024. NN/g says the heuristics "have remained relevant and unchanged since 1994." — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#1 Visibility of System Status**: "The design should always keep users informed about what is going on," "through appropriate feedback within a reasonable amount of time." Tips: communicate state, inform users before any action with consequences, and give feedback as fast as possible. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#2 Match Between the System and the Real World**: "The design should speak the users' language." "Use words, phrases, and concepts familiar to the user, rather than internal jargon." "Follow real-world conventions, making information appear in a natural and logical order." Tip: use research to learn users' terminology and mental models. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#3 User Control and Freedom**: users "need a clearly marked 'emergency exit' to leave the unwanted action" "without having to go through an extended process." Tips: support undo and redo, and make Cancel or exit labelled and easy to find. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#4 Consistency and Standards**: "Users should not have to wonder whether different words, situations, or actions mean the same thing." "Follow platform and industry conventions." Tip: keep internal consistency (within the product family) and external consistency (with industry conventions). — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#5 Error Prevention**: "the best designs carefully prevent problems from occurring in the first place." "Either eliminate error-prone conditions, or check for them" "and present users with a confirmation option before they commit to the action." Tips: prevent high-cost errors first, and prevent slips with constraints and good defaults. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#6 Recognition Rather than Recall**: "Minimize the user's memory load by making elements, actions, and options visible." "The user should not have to remember information from one part of the interface to another." Tip: offer help in context. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#7 Flexibility and Efficiency of Use**: "Shortcuts — hidden from novice users — may speed up the interaction for the expert user" "so that the design can cater to both inexperienced and experienced users." Tips: provide accelerators (keyboard shortcuts, gestures) and offer personalization and customization. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#8 Aesthetic and Minimalist Design**: "Interfaces should not contain information that is irrelevant or rarely needed." "Every extra unit of information in an interface competes with the relevant units of information" "and diminishes their relative visibility." — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#9 Help Users Recognize, Diagnose, and Recover from Errors**: "Error messages should be expressed in plain language (no error codes), precisely indicate the problem," "and constructively suggest a solution." Tip: use clear error visuals and offer a shortcut that fixes the error. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- **#10 Help and Documentation**: "It's best if the system doesn't need any additional explanation." Documentation may still be needed. Tips: make help searchable, present it in context, and list concrete steps. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)

**How a heuristic evaluation is run (NN/g "How to Conduct a Heuristic Evaluation")**
- "Ideally, three to five people should independently evaluate the same interface." Evaluators must not see each other's findings until their own evaluation is complete. Afterwards, findings are clustered (affinity diagram) and the team discusses where it agrees and disagrees. — [NN/g](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/)
- Two passes. The first goes through the task "just to learn" the system. The second goes "back through the task a second time" looking for violations. Each evaluator takes about 1–2 hours, timeboxed. — [NN/g](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/)
- Record the issue, the heuristic it violates, and optionally a recommended fix, one observation per row. Keep the scope narrow for a first evaluation (one task, section, user group or device). — [NN/g](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/)
- Limitations: a heuristic evaluation cannot replace user research, and a violation is not automatically a problem. NN/g's example is a hamburger menu on mobile, which violates recognition over recall but can be a reasonable tradeoff. Heuristics are guidelines, not strict rules. — [NN/g](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/)
- This how-to article prioritises by team discussion, not formal severity scores. The formal scale is in a separate article. — [NN/g](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/)

**Severity ratings (NN/g, Nielsen)**
- Scale: **0** "I don't agree that this is a usability problem at all". **1** "Cosmetic problem only: need not be fixed unless extra time is available on project". **2** "Minor usability problem: fixing this should be given low priority". **3** "Major usability problem: important to fix, so should be given high priority". **4** "Usability catastrophe: imperative to fix this before product can be released". — [NN/g](https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/)
- Factors: frequency (how often the problem occurs), impact (how hard it is to overcome) and persistence (whether it is a one-time problem or users keep hitting it). Market impact is assessed separately. — [NN/g](https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/)
- A single evaluator's severity ratings are unreliable, so use the "mean of a set of ratings from three evaluators". Collect ratings after the evaluation sessions, through a list of all found problems, with each evaluator rating "independently of the other evaluators". — [NN/g](https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/)

### Inferences
**Checkable rules per heuristic (`HEU-x`):**
- `HEU-1` Every user action that can take more than about 1 s shows a pending state. Every async mutation ends in a visible success or failure state. The current location is marked in navigation. Unsaved, offline and saving states are visible. (The thresholds are in section 9.)
- `HEU-2` No visible label, heading or message uses internal identifiers: DB column names, enum keys, HTTP codes, stack text or product-team jargon. Lists follow a natural order (chronological, or the local address order), not the storage order.
- `HEU-3` Every modal, drawer and multi-step flow has a visible Cancel or Close control and a Back control that keeps entered data. Destructive or bulk actions offer Undo where technically possible (see `FLOW-DEL`).
- `HEU-4` The same action has the same label, icon and position everywhere. Standard conventions hold: logo links home, search sits at the top, and browser shortcuts are not overridden.
- `HEU-5` Illogical inputs are blocked by constraints, for example disabled past dates for a future booking. Defaults are the most likely value. Irreversible, high-cost actions get a specific confirmation.
- `HEU-6` No screen needs information the user saw on a previous screen and cannot see now. Recent items and recent searches are shown where users return to them. Options are visible, not typed from memory.
- `HEU-7` Each frequent task has an accelerator (shortcut, bulk action, saved filter). No task can be done only through an accelerator.
- `HEU-8` Every element on a screen supports that screen's primary task. Rarely used options sit behind progressive disclosure (see `STAGE-04`).
- `HEU-9` Errors use plain language, sit next to their source, name the problem precisely, keep the user's input and suggest a fix (see `COPY-ERR`).
- `HEU-10` Help is contextual, at the point of need, and also searchable. Help gives concrete steps.

**Evaluation protocol for an AI validator (`HEU-EVAL`), adapted from the NN/g method:**
- Run 3–5 isolated evaluation passes, for example separate sub-agent invocations with different personas (first-time, returning, power user, keyboard-only, mobile). None sees the others' output until it is done. Then de-duplicate and cluster the findings.
- Each pass walks the flow twice: first to learn it, then to critique it.
- Record per finding: {screen/route, element, heuristic or law ID, observation, evidence (screenshot or DOM selector), proposed fix}.
- Rate severity 0–4 in a separate step, by at least 3 independent raters, and take the mean. Each rater states frequency, impact and persistence.
- Proposed gating mapping: a mean severity of 4 or more gives REJECTED (`RETRY_FORJA`). Severity 3 must be fixed before release, or the waiver must be recorded in the spec. Severities 1–2 are logged.
- Allow a deliberate, documented violation when the spec justifies the tradeoff, as with NN/g's hamburger-menu example.
- State in every report that heuristic review does not replace testing with real users.

### Gaps
- The current NN/g pages give no percentage of problems found by n evaluators. The often-quoted 1990s figures (one evaluator finds about 35%, five find about 75%) were not verified in this session.
- I found no published research validating LLM agents as heuristic evaluators. Treat `HEU-EVAL` as an untested adaptation.

---

## 2. Laws of UX (lawsofux.com, Jon Yablonski): one concrete design rule per law

### Takeaway
lawsofux.com lists 30 laws and principles. The definitions describe how people behave. Turning them into design rules takes interpretation, so most rules below are inferences. The ones with concrete numbers come from cross-referenced primary sources: Doherty's 400 ms, Baymard's limit of 10 suggestions on desktop and 4–8 on mobile, NN/g's two-level limit for progressive disclosure, and WCAG's 24 px minimum target size. No licence was found on the site, so paraphrase it and do not copy it.

### Cited Findings
**Definitions** (paraphrased from the lawsofux.com index) — [Laws of UX](https://lawsofux.com/)
- **Aesthetic-Usability Effect**: people tend to see attractive designs as more usable.
- **Choice Overload**: many options overwhelm people (the paradox of choice).
- **Chunking**: information is broken into pieces and grouped into meaningful wholes.
- **Cognitive Bias**: systematic thinking errors that shape perception and decisions.
- **Cognitive Load**: the mental effort needed to understand and use an interface.
- **Doherty Threshold**: productivity rises when system and user respond to each other in under about 400 ms.
- **Fitts's Law**: the time to reach a target depends on its distance and size.
- **Flow**: a state of energised focus while absorbed in an activity.
- **Goal-Gradient Effect**: motivation grows as people get closer to a goal.
- **Hick's Law**: decision time grows with the number and complexity of choices.
- **Jakob's Law**: users expect your site to work like the sites they already know.
- **Law of Common Region**: elements inside a clearly bounded area are seen as grouped.
- **Law of Proximity**: nearby objects are seen as belonging together.
- **Law of Prägnanz**: ambiguous or complex images are perceived in their simplest form.
- **Law of Similarity**: similar-looking elements are seen as a group.
- **Law of Uniform Connectedness**: visually connected elements are seen as more related.
- **Mental Model**: a person's simplified internal picture of how a system works.
- **Miller's Law**: working memory holds about 7 ± 2 items.
- **Occam's Razor**: among equally good explanations, prefer the one with the fewest assumptions.
- **Paradox of the Active User**: people start using software right away and do not read manuals.
- **Pareto Principle**: roughly 80% of effects come from 20% of causes.
- **Parkinson's Law**: a task expands to fill the time available.
- **Peak-End Rule**: experiences are judged mostly by their peak and their end.
- **Postel's Law**: be liberal in what you accept and conservative in what you send.
- **Selective Attention**: people focus on the subset of stimuli tied to their goals.
- **Serial Position Effect**: people remember the first and last items in a series best.
- **Tesler's Law** (conservation of complexity): some complexity cannot be removed, only moved.
- **Von Restorff Effect**: among similar items, the one that differs is remembered.
- **Working Memory**: the system that temporarily holds and manipulates information for a task.
- **Zeigarnik Effect**: unfinished or interrupted tasks are remembered better than finished ones.

**Doherty Threshold detail**: comes from Walter J. Doherty and Ahrvind J. Thadani, *IBM Systems Journal*, 1982. It set the response-time target at 400 ms, replacing the earlier 2-second standard. The page's takeaways: give feedback within 400 ms, use perceived-performance techniques, progress bars make waits more tolerable even when imprecise, and a deliberate delay can increase perceived value and trust. — [Laws of UX: Doherty Threshold](https://lawsofux.com/doherty-threshold/)

**Primary-source evidence that gives specific laws concrete thresholds:**
- Fitts: WCAG 2.2 SC 2.5.8 *Target Size (Minimum)* (Level AA) requires pointer targets of at least 24×24 CSS px, with stated exceptions. — [W3C WCAG 2.2 Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). NN/g recommends touch targets of at least "1 cm by 1 cm" for steppers. — [NN/g](https://www.nngroup.com/articles/input-steppers/)
- Hick / Choice overload: show at most 10 autocomplete suggestions on desktop and 4–8 on mobile, because "choice paralysis" sets in beyond that. — [Baymard](https://baymard.com/blog/autocomplete-design)
- Pareto / Hick: progressive disclosure should put frequently needed features up front, base the split on frequency-of-use data, and stay within 2 levels. — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)
- Jakob / Mental model: "Follow platform and industry conventions" (heuristic #4). "Use words, phrases, and concepts familiar to the user" (heuristic #2). — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- Miller / Working memory: "The user should not have to remember information from one part of the interface to another" (heuristic #6). — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- Proximity: avoid spacing that puts a label equally close to two fields. Short related fields (City, State, Zip) may share a row. Split unrelated topics into labelled groups. — [NN/g](https://www.nngroup.com/articles/web-form-design/)
- Common region: mega menus work as "Big, two-dimensional panels divided into groups". Use a strong visual border, because subtle drop shadows are not enough for low-vision users. — [NN/g](https://www.nngroup.com/articles/mega-menus-work-well/)
- Goal-gradient (counter-evidence): GOV.UK cites a Carer's Allowance study in which removing a 12-step progress indicator had no effect on completion rates or times. GOV.UK advises testing without a progress indicator first, and showing "Question X of Y" only if the total can be counted reliably. — [GOV.UK Design System](https://design-system.service.gov.uk/patterns/question-pages/)
- Paradox of the active user: NN/g found that deck-of-cards tutorials did not improve task performance. — [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Postel: date fields should accept multiple separators (dashes, spaces, slashes, dots) and ignore leading zeros. — [NN/g](https://www.nngroup.com/articles/date-input/)
- Tesler: Baymard recommends that the system absorb complexity through automatic address lookup, automatically applied eligible discounts, and billing defaulting to the shipping address. — [Baymard](https://baymard.com/blog/checkout-flow-average-form-fields)
- Von Restorff / Selective attention: error indicators must be "noticeable, redundant, and accessible", never colour or animation alone. — [NN/g](https://www.nngroup.com/articles/error-message-guidelines/). Indicators add clutter, so use them sparingly. — [NN/g](https://www.nngroup.com/articles/indicators-validations-notifications/)
- Flow: modal notifications interrupt and block the task, so reserve them for action-required information. Passive information goes in non-modal UI. — [NN/g](https://www.nngroup.com/articles/indicators-validations-notifications/)
- Cognitive load / Chunking: GOV.UK "one thing per page", asking one question per page so users focus on one answer. — [GOV.UK Design System](https://design-system.service.gov.uk/patterns/question-pages/)
- Cognitive bias (default bias): in a 2005 Cornell study, 42% clicked the top search result. When the top two were secretly swapped, the new top result still got 34%. — [NN/g, The Power of Defaults](https://www.nngroup.com/articles/the-power-of-defaults/)
- Serial position (navigation): items below the fold in long vertical menus can be missed, so put less important items at the bottom. — [NN/g](https://www.nngroup.com/articles/vertical-nav/)

### Inferences
One checkable rule per law (`LAW-x`):

| ID | Law | Rule an agent can check on a screen or flow |
|---|---|---|
| `LAW-FITTS` | Fitts | Interactive targets are at least 24×24 CSS px (WCAG 2.5.8 AA); 44×44 px is the goal for primary and touch targets. The primary action sits near where the user's attention or pointer already is, e.g. the submit button directly under the last field, not far right. Destructive targets are not adjacent to frequent targets. |
| `LAW-HICK` | Hick | Any single decision point shows at most about 7 primary options, or more only if they are grouped and labelled. Longer lists are searchable or filterable. One visually dominant primary action per view. |
| `LAW-JAKOB` | Jakob | Global patterns follow web conventions: logo at top-left links home, search at the top, cart or account at the top-right, underlined or obviously styled links. Deviations must be justified in the spec. |
| `LAW-MILLER` | Miller | Do not use "7±2" as a hard item limit. Use it as a reason to chunk: long numbers or codes are displayed grouped (e.g. `1234 5678`), and lists longer than about 7 items are grouped under headings. |
| `LAW-DOHERTY` | Doherty | Every interaction gives visible feedback within 400 ms. If the real work takes longer, show an optimistic update or a pending state (see `PERF-x`). |
| `LAW-TESLER` | Tesler | Each flow states who absorbs the unavoidable complexity. The default is the system: lookup, autofill, smart defaults, inference from earlier answers. No field asks for data the system already has. |
| `LAW-AESTH` | Aesthetic-usability | Polish is not evidence of usability. Test reviews must assess task completion, not visual appeal. Visual polish must not hide unresolved severity ≥3 issues. |
| `LAW-PEAKEND` | Peak-end | The last screen of every key flow (success, confirmation, receipt) is designed on purpose: what happened, what happens next, and a next action. The most emotionally intense moment (error, payment) gets extra care, such as a recovery path and kept input. |
| `LAW-VONR` | Von Restorff | Exactly one element per view uses the "stand-out" treatment, normally the primary CTA. Distinction never relies on colour alone (WCAG 1.4.1). Do not make ads or promos the most distinctive element, because users learn to ignore them. |
| `LAW-SERIAL` | Serial position | The most important navigation items and list items go first, the second most important go last, and the least important go in the middle or at the bottom of long menus. |
| `LAW-ZEIG` | Zeigarnik | Incomplete user tasks (drafts, partially filled profiles, unfinished set-up) are surfaced on return with a "resume" affordance. Do not invent false incompleteness (e.g. a "profile 80% complete" nag for optional data), because that is a dark pattern under ETHICS.md. |
| `LAW-GOAL` | Goal-gradient | Show progress only when the total is known and stable ("Step 2 of 4"). Do not add progress bars by default: GOV.UK found no effect from one. Never fake head-starts that misrepresent real progress. |
| `LAW-POSTEL` | Postel | Inputs accept common variants (spaces in card and phone numbers, any date separator, mixed case email) and normalise them silently. Output (displayed values) uses one consistent format. |
| `LAW-PROX` | Proximity | Each label is closer to its own field than to any other field. Groups have more spacing between them than within them. Help and error text touch their field. |
| `LAW-SIM` | Similarity | Elements with the same function share the same style (all links look alike, all destructive buttons look alike). Elements with different functions never share a style. |
| `LAW-REGION` | Common region | Related controls that must be read together sit in one bounded container (card, fieldset, panel) with a visible border or background. Use a shadow alone only where contrast is sufficient. |
| `LAW-CONNECT` | Uniform connectedness | Sequential steps (steppers, timelines, breadcrumbs) are visually connected with lines or dividers. Unrelated items are not connected. |
| `LAW-PRAG` | Prägnanz | Icons and illustrations use simple, recognisable shapes. Each icon-only button has a visible or tooltip label. Avoid layered decorative shapes behind data. |
| `LAW-OCCAM` | Occam | Before adding an element, the spec states which task it serves. Remove any element no task needs. Prefer the design with fewer components when two are equally good. |
| `LAW-PARETO` | Pareto | The primary screen exposes the roughly 20% of features used about 80% of the time, decided by usage data or task analysis. The rest sits at most one level deeper (progressive disclosure, 2 levels max). |
| `LAW-PARK` | Parkinson | Shorten tasks with `autocomplete` attributes, saved details and defaults. Never add artificial countdown timers to pressure decisions (an ETHICS.md concern). |
| `LAW-CHOICE` | Choice overload | Option sets of more than about 10 (plans, filters, suggestions) get a recommended or default choice, comparison help, or filtering. Pricing pages show 2–4 plans, with one highlighted as recommended. That number is an inference and was not verified. |
| `LAW-CHUNK` | Chunking | Long forms are split into labelled sections or pages. Long text uses headings and lists. Long numbers are displayed grouped. |
| `LAW-CLOAD` | Cognitive load | One primary task per screen. No screen needs the user to compute, convert or remember. Show totals, units and converted values. |
| `LAW-FLOW` | Flow | No modal or interruption appears during a task unless the user must act. Toasts and passive notifications never steal focus. |
| `LAW-SELATT` | Selective attention | Critical information is not styled like ads or banners and is placed in the user's task path (next to the field or button concerned), not in a sidebar. |
| `LAW-WM` | Working memory | Information needed for a decision is on the same screen as the decision: compare views, summaries before submit, selected filters visible. |
| `LAW-MENTAL` | Mental model | Labels and structure come from user vocabulary, gathered by card sorting or research. The spec lists the user's terms versus internal terms. |
| `LAW-ACTIVE` | Paradox of the active user | No flow depends on users reading instructions first. Help is contextual and skippable (see `STAGE-x`). |
| `LAW-BIAS` | Cognitive bias | Defaults and ordering are chosen for user benefit (ETHICS.md). Exploiting a default (pre-selected upsells, most expensive option as the default) fails review. |

### Gaps
- No open licence was found on lawsofux.com pages, and the About page was not fetched. Treat the text as all-rights-reserved and paraphrase it.
- The per-law "Takeaways" for laws other than Doherty were not fetched. The table's rules are derivations, not Yablonski's wording.
- The underlying studies behind Zeigarnik, goal-gradient and peak-end were not fetched. Their applicability to UI completion rates is not verified here. GOV.UK's null result on progress indicators suggests goal-gradient effects in forms are weaker than often claimed.
- Modern working-memory research (e.g. estimates of about 4 chunks) was not fetched. The caution against a "7±2 hard cap" is an inference.

---

## 3. Adapting the UI to the user's stage (first-time, returning, power user)

### Takeaway
Evidence favours designs that are usable without onboarding. Deck-of-cards tutorials did not improve performance in NN/g's research. The core screen should serve novices, and depth should be revealed progressively (at most 2 levels). Empty states should teach and link to the first task. Accelerators should be "readily available, yet easy to ignore" and never the only path. Personalisation and customisation are add-ons to a sound base design, not fixes. Most web users never become experts in a given site, so the novice path stays primary unless the product is used daily.

### Cited Findings
**Novice vs expert**
- Heuristic #7: shortcuts "hidden from novice users" may speed up experts, "so that the design can cater to both inexperienced and experienced users." — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- Web users "rarely learn enough about any given site to become true expert users." Learnability for novices should stay the main goal, but loyal daily users and mission-critical web apps justify expert features. Nielsen suggests "training wheels" interfaces (simple for casual visitors, more powerful for loyal users) and usability tests that "study users over time". The article dates from February 2000. — [NN/g, Novice vs. Expert Users](https://www.nngroup.com/articles/novice-vs-expert-users/)
- Paradox of the Active User: people start using software right away and do not read manuals. — [Laws of UX](https://lawsofux.com/)

**Accelerators for power users (NN/g "UI Accelerators")**
- "Accelerators should be additional, alternate ways to accomplish a task." "Those users who never discover the accelerator should be able to complete the same task in another way." — [NN/g](https://www.nngroup.com/articles/ui-accelerators/)
- Accelerators should be "readily available, yet easy to ignore". Show shortcuts inline (right-aligned in menus, styled differently from the label) or in tooltips. Tooltips fail for non-mouse users. A cheat sheet in Help is a last resort. — [NN/g](https://www.nngroup.com/articles/ui-accelerators/)
- "Start with the most used actions and introduce additional accelerators gradually". Use contextual hints after the user has performed the action the standard way, one action per hint. — [NN/g](https://www.nngroup.com/articles/ui-accelerators/)
- Prioritise frequently repeated tasks. Keep shortcuts consistent and do not override well-known ones (copy, paste, select all, print). Always give success feedback and provide undo or confirmation. Novices "can be overwhelmed if accelerators appear too early". Experts may benefit from customised accelerators. — [NN/g](https://www.nngroup.com/articles/ui-accelerators/)
- Command palettes (Cmd/Ctrl+K): the search found only vendor and practitioner sources, no controlled studies. Claimed benefits are feature discoverability by typing and learning shortcuts that are displayed next to commands. Claimed failure mode: users abandon a palette whose search is not fast and accurate. — [Retool](https://retool.com/blog/designing-the-command-palette); [Superhuman](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/); [UX patterns guide](https://outdraw-academy.gitbook.io/ux-patterns/command-palette). An academic paper argues that shortcuts become hard to remember as the number of commands grows. — [Hendy et al., GI 2010 (UBC)](https://www.cs.ubc.ca/~joanna/papers/GI2010_Hendy.pdf)

**Progressive disclosure (NN/g)**
- It "defers advanced or rarely used features to a secondary screen". Staged disclosure (wizards) suits tasks that split into steps with little interaction between them. — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)
- Show everything users frequently need on the initial display. "The primary list can't contain too many options". "The initial display can't contain confusing features". Base the split on task analysis, field studies, frequency-of-use data and testing. — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)
- Designs deeper than 2 levels "typically have low usability because users often get lost". "It must be obvious how users progress", with a label that "sets clear expectations". — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)

**Onboarding evidence (NN/g, mobile app onboarding)**
- Onboarding adds interaction cost, strains memory, and "may not improve performance". NN/g found that deck-of-cards tutorials did not improve task performance. — [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Justified when the app needs user information to start (e.g. account creation), when functionality depends on personal context, or when features are unique or unfamiliar. Test a prototype without onboarding first, and add onboarding only if it improves success. — [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)
- "Instructional onboarding should not be used to supplement poor design." If a deck-of-cards is used: few cards, one concept per card, highly visible skip. Coach marks are nice-to-have and should be timely and unobtrusive. Interactive walkthroughs suit complex or unfamiliar workflows. — [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Avoid feature-promotion onboarding on first launch. Use contextual help once a feature becomes actionable. Promote truly new features to existing users, but do not repeat familiar ones, because that "trains users to ignore onboarding". — [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Visual customisation (themes) belongs in Settings, not onboarding. Content customisation (e.g. choosing a language) is acceptable at launch if brief, with an explanation of why and a skip option. — [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)

**Empty states as onboarding (NN/g)**
- Three functions: communicate system status, increase learnability and feature discovery, and provide direct pathways for key tasks. "Do not default to totally empty states." — [NN/g](https://www.nngroup.com/articles/empty-state-interface-design/)
- "Tell the user what could be displayed, and how to populate the area with that content". Provide links that start the populating task. Offer several starting paths where useful, as in Loggly's choice between adding log sources and exploring demo data. Do not show "No records" while content is still loading. Show a progress indicator instead. — [NN/g](https://www.nngroup.com/articles/empty-state-interface-design/)

**Personalisation vs customisation (NN/g)**
- Personalisation is done by the system. Customisation is done by the user. Personalisation is limited by the computer's "ability to guess what each user needs" and can feel unsettling. Customisation has low uptake ("most users are not interested in doing the work required to tweak the user interface") and a higher interaction cost. — [NN/g](https://www.nngroup.com/articles/customization-personalization/)
- They "should not be used as a fix for a broken site". Build "a tight base-level design" first. Customisation suits users who know their goals. Personalisation suits users who cannot articulate their needs among large amounts of information. Review personalised content regularly. — [NN/g](https://www.nngroup.com/articles/customization-personalization/)
- Users rarely use customisation features, so "the default experience is what most people get". — [NN/g, The Power of Defaults](https://www.nngroup.com/articles/the-power-of-defaults/)

**Returning-user state preservation (adjacent evidence)**
- Infinite-scroll lists that send users back to the top after a detail page break refinding. Preserve scroll position. — [NN/g](https://www.nngroup.com/articles/infinite-scrolling-tips/)
- Filters should still be applied after a user opens a product and presses Back. About 20% of e-commerce sites fail to keep applied filters visible. These figures come from a summary of Baymard's research, and its detail is behind the Premium paywall. — [Baymard product-list research collection](https://baymard.com/blog/current-state-product-list-and-filtering)

### Inferences
**Stage model and rules (`STAGE-x`).** The spec should name which stages each screen serves.
- `STAGE-01` Stage is derived from data the product already has (account age, item count, last visit, feature-usage counts), not asked through a "Are you a beginner?" question. A quiz is acceptable only for content customisation, with a skip option.
- **First-time, before sign-up (anonymous)**
  - `STAGE-02` No welcome carousel or tutorial deck before value is visible. The first screen shows the product's core object or action.
  - `STAGE-03` Account creation is deferred until it is needed to save or complete something. Baymard found 18% of US shoppers abandoned because a site required an account (see `FLOW-CHK`).
- **First-run (new account, no data)**
  - `STAGE-04` Every collection view has a designed empty state with: (a) a status line saying the area is empty, not loading; (b) one sentence on what will appear here; (c) a primary button that starts the populating task; (d) optionally "Try with sample data" or import. Never show a blank region or "No records" while loading.
  - `STAGE-05` Onboarding, if any, has at most 3 steps (an inference; NN/g says "few"), one concept per step, a visible Skip on every step, and it never teaches what the UI could make obvious. Coach marks are triggered by context (first time the feature is actionable), not all at once.
  - `STAGE-06` Ask only for set-up data the first session needs: language, the content scope that changes results, or the account. Themes and notification preferences belong in Settings.
- **Returning user**
  - `STAGE-07` The home or dashboard for returning users leads with "continue where you left off": the last opened items, drafts and incomplete tasks, plus recent searches in the search zero state (see `SRCH-ZERO`).
  - `STAGE-08` State is preserved across navigation: filters, sort, scroll position, tab, form drafts. Back returns to the same list position with the same filters.
  - `STAGE-09` "What's new" messaging appears only for genuinely new features, once, can be dismissed, and is never repeated.
- **Power user**
  - `STAGE-10` Frequent actions have keyboard shortcuts shown inline in menus and tooltips (styled secondary to the label). Shortcuts never override browser or OS standards. Every accelerated action is also reachable through visible UI.
  - `STAGE-11` Lists and tables support multi-select bulk actions, saved views or filters, and density settings.
  - `STAGE-12` If a command palette (Cmd/Ctrl+K) is provided: it searches both navigation and actions, shows each command's shortcut, responds within about 100 ms per keystroke (see `PERF-01`), and is announced by one contextual hint, not an onboarding step. Treat it as an accelerator, never the only path.
  - `STAGE-13` Hints for accelerators appear after the user does an action the slow way several times ("Tip: press E to edit"), one hint per action, dismissible, and they stop permanently after dismissal.
- **Cross-stage**
  - `STAGE-14` Progressive disclosure has at most 2 levels. The disclosure control's label names what it reveals ("Advanced shipping options", not "More").
  - `STAGE-15` Personalisation never removes or reorders primary navigation. Adaptive changes are limited to content slots (recommended, recent) and are explainable ("Because you viewed…"). Users can reset customisation. The adaptive-menu research behind this rule was not fetched; it is an inference from NN/g's notes that personalisation guesses wrong and can unsettle users.

**Inceptor mapping (inference):** HydrationCanary and FeedbackFAB already exist. Stage detection could live in a Nano Store (`userStage`) fed from auth context, which follows CLAUDE.md's ban on React Context across islands. Use `useClientPreference` so a stage-dependent UI renders a stable server default and does not cause hydration mismatches.

### Gaps
- I found no primary research (NN/g or Baymard) specifically on "resume where you left off" or "recently viewed" for returning users in SaaS. The rules are inferred from heuristic #6, the Zeigarnik effect and state-preservation findings.
- No controlled research on command palettes was found. Only vendor and practitioner posts exist. CHI and UIST work on command selection was not reached.
- NN/g's onboarding article is about mobile apps. Applying it to web SaaS is an inference.
- The NN/g novice/expert article is from 2000. NN/g's newer material on intermediate users was not fetched.

---

## 4. Search UX: search box, autocomplete, zero state, zero results, filters, mobile

### Takeaway
Search needs a visible type-in box at the top, wide enough for a typical query, searching the whole site by default. Autocomplete should show at most 10 suggestions on desktop and 4–8 on mobile, highlight the predicted part, support full keyboard navigation, give scope suggestions a distinct style, and only suggest queries that return results. Zero-results pages fail on about half of sites, and they must offer next steps, not just "check your spelling". Showing recent and popular searches when the field is focused is common practice, but I found no primary usability research behind it.

### Cited Findings
**Search box**
- Put search at the top of the page, usually upper right (upper left works nearly as well). On homepages, search should be a "type-in field and not a link". Changing useit.com from a search link to a box increased search use by 91%. The article dates from 2001. — [NN/g, Search: Visible and Simple](https://www.nngroup.com/articles/search-visible-and-simple/)
- The box should be "wide enough to contain the typical query". The mean query length was 2.0 words. Advanced search does not belong on the homepage; offer it from the results page. — [NN/g](https://www.nngroup.com/articles/search-visible-and-simple/)
- Scope: users often overlook scoped search. Default the scope to the whole site, state the active scope at the top of results, give one-click widening (especially on zero results), and suggest narrowing when there are too many results. — [NN/g](https://www.nngroup.com/articles/search-visible-and-simple/)
- Success fell with each attempt in an e-commerce study: 51% on the first query, 32% on the second, 18% on the third. Almost half of users whose first search failed gave up immediately. — [NN/g](https://www.nngroup.com/articles/search-visible-and-simple/)
- Keep the search box continuously visible, not hidden in a mega menu. — [NN/g](https://www.nngroup.com/articles/mega-menus-work-well/)

**Autocomplete / autosuggest**
- 80% of e-commerce sites offer autocomplete (72% in 2014). Only 19% get every implementation detail right. — [Baymard](https://baymard.com/blog/autocomplete-design)
- Show at most 10 suggestions on desktop and 4–8 on mobile. — [Baymard](https://baymard.com/blog/autocomplete-design)
- Highlighting: emphasise the predicted part, not the characters the user typed. — [Baymard](https://baymard.com/blog/autocomplete-design). NN/g refines this: when suggestions complete the end of the query, highlight the suggested characters. When suggestions contain the typed text anywhere, highlight the typed text so users can see where it fits. — [NN/g](https://www.nngroup.com/articles/site-search-suggestions/)
- Keyboard: Up and Down move through suggestions, Return submits the focused one, and the list loops from last to first. Copy the focused suggestion into the field so users can keep editing it. — [Baymard](https://baymard.com/blog/autocomplete-design)
- Scope suggestions (e.g. "in Furniture") need a unique style (italics, colour or indent) so they are distinct from query suggestions. — [Baymard](https://baymard.com/blog/autocomplete-design); [NN/g](https://www.nngroup.com/articles/site-search-suggestions/)
- Avoid inline scrollbars and let the list grow to its natural size. Shade the active row. Dim the page background while the list is open. Use title case, not all caps. On mobile, cut competing elements (ads, sticky buttons, chat icons) and use adequate tap targets. — [Baymard](https://baymard.com/blog/autocomplete-design)
- Product suggestions and trending searches can visually overpower query suggestions, so limit extra content. — [Baymard](https://baymard.com/blog/autocomplete-design)
- "Make sure every suggested query actually has good, relevant results". Suggestions that lead to zero or irrelevant results are "worse than unhelpful". — [NN/g](https://www.nngroup.com/articles/site-search-suggestions/)
- Users picked a suggestion in 23% of instances where suggestions appeared (31/136). Suggestions also show what the site offers, and some users leave if a product never appears as a suggestion. "On smaller devices, just offer simple text search suggestions." — [NN/g](https://www.nngroup.com/articles/site-search-suggestions/)
- Enriched suggestions (with images or products) were used 7 times in 60 encounters (search-result summary of NN/g's enriched-suggestions article, not fetched directly). — [NN/g](https://www.nngroup.com/articles/enriched-site-search-suggestions/)

**Zero state on focus (recent, popular, trending): weak evidence**
- A practitioner article (UX Magazine) recommends always showing recent queries in the zero state. — [UX Magazine](https://uxmag.com/articles/best-practices-designing-autosuggest-experiences)
- Algolia's Autocomplete supports `openOnFocus` and a recent-searches plugin. This is vendor implementation guidance, not a usability finding. — [Algolia docs](https://www.algolia.com/doc/ui-libraries/autocomplete/guides/adding-recent-searches)
- Amazon and Walmart show trending or recent queries only after the user clicks the search bar. — [California Management Review (Berkeley), 2025](https://cmr.berkeley.edu/2025/10/when-the-search-bar-knows-what-you-want/)
- Google drew criticism for showing recent searches under its homepage box automatically, without a click. — [Search Engine Land](https://searchengineland.com/google-home-page-search-box-now-shows-recent-searches-default-287154)
- Baymard's free articles describe autocomplete's value as guiding query creation and teaching domain terms, not acting as a cluttered mini results page. Baymard's guidelines on search history are behind its Premium paywall. — [Baymard](https://baymard.com/blog/autocomplete-design)

**Zero-results pages (Baymard)**
- Nearly 50% of sites fail to offer effective recovery from zero-results searches. Search tips ("check spelling") are rarely read and give users a reason to leave. — [Baymard](https://baymard.com/blog/no-results-page)
- Five recovery strategies: (1) related categories, ideally with a relevant filter applied; (2) alternative or simplified queries, each previewing its top 3–5 results, auto-running the revision if only one alternative has results and saying so; (3) personalised items such as recently viewed; (4) contact options (phone, chat), because these users are a "high-risk group" for abandonment; (5) popular or trending products and categories. Combine several strategies. — [Baymard](https://baymard.com/blog/no-results-page)

**Filters and facets**
- Filters exclude items. Faceted navigation is a set of filters covering every dimension of the content. Facets cost far more to build and maintain, and they add interaction cost, so confirm users need them first. — [NN/g, Filters vs. Facets](https://www.nngroup.com/articles/filters-vs-facets/)
- Baymard's product-list benchmark covers 344 US and EU sites and 70 weighted guidelines. 58% of desktop and 78% of mobile sites rate "mediocre" or worse. Sites that do not show an "Applied Filters" overview: 28% in one version and 32% in a later version (the figures differ between versions). — [Baymard benchmark summary](https://baymard.com/blog/ecommerce-product-lists-report-and-benchmark); [Baymard](https://baymard.com/blog/current-state-product-list-and-filtering)
- Data tables: filters should be "discoverable, quick, and powerful", with a clear indication when filters are active. — [NN/g](https://www.nngroup.com/articles/data-tables/)

### Inferences
Checklist (`SRCH-x`):
- `SRCH-01` If the product has more than about 50 content items or more than one content type, search is a visible text input in the global header on every page. It is not just an icon. On mobile, an icon that expands into a full-width field is acceptable.
- `SRCH-02` On desktop the input is at least about 27 characters wide. This number is unverified (see Gaps); the verified rule is "wide enough for the typical query". Its placeholder describes the scope, e.g. "Search projects and docs", and is not the only label (an `aria-label` or visible label exists).
- `SRCH-03` The default scope is everything. Any scoped search shows the scope as a removable chip inside or next to the input, and the results page offers "Search all instead".
- `SRCH-ZERO` **Zero state (focus, empty query).** Inference, chosen because there is no primary study. Show a panel only if it has content, in this order: recent searches (up to 5, each removable, plus "Clear history", stored on the device or account with privacy disclosure); then popular or trending searches or top destinations (up to 5). Never open the panel on page load, only on user focus or click. Show nothing if both lists are empty. First-time users see popular items, returning users see recent items first. This applies `HEU-6` (recognition over recall).
- `SRCH-04` Autocomplete appears after the first 1–2 characters (inference). It shows at most 10 rows on desktop and 4–8 on mobile, has no inner scrollbar, and returns updates within about 100–300 ms of typing (see `PERF-01`).
- `SRCH-05` Every query suggestion returns at least one relevant result. Suggestions are generated from the index or real query logs and filtered by result count.
- `SRCH-06` Highlighting: for prefix completions, bold the completed suffix. For mid-string matches, bold the typed substring.
- `SRCH-07` Rows are grouped by type with headers when mixed (Suggestions, Scopes or categories, Items, Actions). Query suggestions come first. Rich item rows are at most 3–4 on desktop and omitted on mobile.
- `SRCH-08` Full keyboard and ARIA combobox behaviour: Up and Down move, the list wraps, Enter submits the highlighted row or else the raw query, Esc closes and then clears, the highlighted text is mirrored into the input, and `aria-activedescendant` is used. Base UI's Combobox or Autocomplete primitives are candidates; check their versions in the repo.
- `SRCH-09` The results page repeats the query in an editable box, shows the result count, shows the active scope and filters as removable chips, and has "Clear all".
- `SRCH-10` **Zero-results page** contains at least 3 of: the query echoed with a spelling or alternative suggestion ("Did you mean"); simplified or alternative queries with result counts; links to relevant categories or sections; recently viewed or popular items; a contact or "request this" path. It never contains only tips.
- `SRCH-11` When the search was scoped or filtered, the zero-results page offers a one-click "remove filters" or "search everywhere", with the expected count if possible.
- `SRCH-12` Filters: show counts per value and hide or disable values that would return 0 (inference; Baymard's detail is paywalled). Applied filters are shown in an overview bar. Filter state is in the URL so Back and refresh keep it. On mobile, filters open in a sheet with a "Show N results" button.
- `SRCH-13` Before building facets, the spec names the user task each facet serves. Do not ship facets that fewer than about 5% of users use; this threshold is an inference.

### Gaps
- No primary research (NN/g or Baymard free content) was found that quantifies the benefit of recent or popular searches on focus. Baymard's history guidelines are paywalled. `SRCH-ZERO` rests on heuristic #6 plus industry practice.
- The often-cited NN/g figure of 27 characters for box width was not found in the fetched 2001 article. The current NN/g source for it was not located, so treat 27 as unverified.
- Baymard's figures on misspelling tolerance, search query types and mobile search were not fetched; much of that is Premium.
- Optimal debounce or latency for autocomplete has no primary source here; the 100–300 ms in `SRCH-04` is an inference from section 9.

---

## 5. Input controls matched to how often and how precisely a value is entered

### Takeaway
Choose the control by three variables: how precise the value must be, how far it usually is from a sensible default, and how often it is entered. Sliders suit approximate values only. They must not be the only way to enter a value (because of WCAG dragging rules), and they are poor for older or motor-impaired users. Steppers suit small, discrete changes near a strong default. Typed text is fastest for known, precise, distant or frequently entered values (birthdates, amounts, quantities in bulk entry). Calendar pickers suit dates within about a year and date ranges. Avoid dropdowns for 2–3 options (use radios), for familiar data, and wherever typing is faster. Validate on blur, clear errors as soon as they are fixed, and keep forms single-column and short.

### Cited Findings
**Sliders**
- "Sliders work best when the specific value does not matter to the user". Exact values (age, weight, height) belong in a form field. "If picking an exact value is important to the goal of the interface, choose an alternate UI element." — [NN/g, Slider Design](https://www.nngroup.com/articles/gui-slider-controls/)
- "The wider or the denser the range selectable through a slider, the harder it is to select a precise value." Examples: Weightbot's 0.1 lb steps and random start, and Delectable's tenth-point ratings, compared with Amazon's tappable stars. — [NN/g](https://www.nngroup.com/articles/gui-slider-controls/)
- Labels must be "above or beside the slider, rather than below it", because the thumb hides them. Older users with less steady hands may struggle, so "a slider control may not be the best choice." — [NN/g](https://www.nngroup.com/articles/gui-slider-controls/)
- GOV.UK: "Avoid range sliders, or provide a non-drag method for answering". GOV.UK cites WCAG 2.5.1. — [GOV.UK Design System](https://design-system.service.gov.uk/patterns/question-pages/)
- WCAG 2.2 SC 2.5.7 *Dragging Movements* (AA): any function that uses dragging must also be achievable with a single pointer without dragging, unless dragging is essential. — [W3C WCAG 2.2 Understanding 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

**Steppers**
- Use them when there is a clear most frequent value (made the default) and most entries deviate only slightly, e.g. 1 passenger. Use them for small discrete adjustments where precision is not critical. — [NN/g, Input Steppers](https://www.nngroup.com/articles/input-steppers/)
- "Avoid this GUI control for values with large variability" (age, date of birth). "Steppers are not suitable for a large number adjustments" (1→50). "Avoid steppers for continuous quantities". "It's best to allow users to type such continuous values". — [NN/g](https://www.nngroup.com/articles/input-steppers/)
- Prefer a text-field stepper: a typeable box with ± buttons. Support long-press for continuous change and arrow keys on desktop. Touch targets should be at least "1 cm by 1 cm", spaced apart, laid out horizontally, labelled with +/−, with the unit and step shown and the button greyed out at min or max. — [NN/g](https://www.nngroup.com/articles/input-steppers/)

**Dates**
- Calendar pickers suit dates within about a year of now and date ranges (two months side by side). For distant dates such as birthdates, typing is faster. "We recommend that you allow users to type the date even if other input methods are available." — [NN/g, Date-Input Form Fields](https://www.nngroup.com/articles/date-input/)
- Scrolling (wheel) pickers on mobile are slow over many dates, so let users type. Split day/month/year dropdowns add clicks: "We advise against using this pattern." Lists of available dates are not recommended "when there are more than 10 dates available." — [NN/g](https://www.nngroup.com/articles/date-input/)
- Accept any separator and ignore leading zeros. For obvious mistakes such as month 81, do not guess; give feedback and suggest a fix. Grey out illogical dates (return before departure). Don't make users enter a date twice. Avoid shifting date ranges in departure and return pairs. For international audiences, label separate day/month/year fields or spell out month names. — [NN/g](https://www.nngroup.com/articles/date-input/)

**Dropdowns vs radios vs typing**
- Dropdowns save space and show only valid choices. Avoid them when typing is faster (US state: type "NY") and for "data that is highly familiar to your users" (birth date). Very long scrolling dropdowns hide choices. Grey out unavailable options rather than removing them. Support typing a letter to jump. — [NN/g, Drop-Down Menus](https://www.nngroup.com/articles/drop-down-menus/)
- "Use radio buttons instead of drop-downs for 2 or 3 options." List the most common value first when possible. — [NN/g, Website Forms Usability](https://www.nngroup.com/articles/web-form-design/)

**Defaults**
- Pre-populate fields when the answer is predictable, e.g. the country defaults to the event's country. Avoid arbitrary defaults such as alphabetical or first-in-list. Defaulting to the most expensive option "will cost credibility". — [NN/g, The Power of Defaults (2005)](https://www.nngroup.com/articles/the-power-of-defaults/)
- Do not ask for the same information twice in one journey. Pre-populate or carry forward answers. — [GOV.UK Design System](https://design-system.service.gov.uk/patterns/question-pages/)

**Form layout and length**
- Forms that followed NN/g's guidelines achieved 78% error-free first submissions, versus 42% for forms that violated them. — [NN/g](https://www.nngroup.com/articles/web-form-design/)
- "Present fields in a single column layout". Short related fields (City, State, Zip) may share a row. Labels go above fields on mobile and shorter desktop forms. Field width should match the expected input; 99.9% of city names are 19 characters or fewer. Avoid placeholder text as a substitute for labels. "Limit the form to only 1 or 2 optional fields". Avoid Reset and Clear buttons. Don't make users guess password rules. Remove arbitrary format rules. — [NN/g](https://www.nngroup.com/articles/web-form-design/)
- Mark optional fields with "(optional)" and never mark mandatory fields with asterisks. Allow "I do not know" where that is a valid answer. — [GOV.UK Design System](https://design-system.service.gov.uk/patterns/question-pages/)
- Hint text should be one short sentence with no links. Screen readers read all of it on focus. — [GOV.UK Design System](https://design-system.service.gov.uk/patterns/question-pages/)
- Atlassian: avoid placeholder text and never use it for critical information. Every interactive element needs a visible, accessible label. — [Atlassian Design (content standards, via search summary)](https://atlassian.design/foundations/content)

**Inline validation timing (Baymard)**
- 31% (or 32% in another part of the same article) of benchmarked sites have no inline validation. — [Baymard](https://baymard.com/blog/inline-form-validation)
- Validate after the user leaves the field (`onblur`). Fixed-length inputs (postcode, phone, card number, CVC) can validate once they reach the correct length. Do not flag a field on first focus or before the user has typed. — [Baymard](https://baymard.com/blog/inline-form-validation)
- Once a field shows an error, re-validate on every keystroke and remove the error as soon as the input is valid. This matters most for interdependent fields such as password confirmation. — [Baymard](https://baymard.com/blog/inline-form-validation)
- Positive inline validation (a checkmark) reassures users. Inline validation "does not entirely replace" validation on submit. — [Baymard](https://baymard.com/blog/inline-form-validation)
- NN/g agrees: "Avoid prematurely displaying errors", but give real-time guidance for error-prone inputs. — [NN/g](https://www.nngroup.com/articles/error-message-guidelines/)

**Checkout forms (Baymard)**
- In 2024 the average checkout had 11.3 form fields (11.8 in 2021, 12.7 in 2019) and 5.1 steps, but "most sites need only 8 form fields". Fields matter more than steps. — [Baymard](https://baymard.com/blog/checkout-flow-average-form-fields)
- Use one full-name field: 42% of test participants typed their full name into "First Name". Put Address Line 2 behind a link (30% paused at it) and the coupon field behind a link. Default billing to the shipping address. Delay account creation until the confirmation step (84% of sites don't). Offer address lookup. — [Baymard](https://baymard.com/blog/checkout-flow-average-form-fields)
- The average cart abandonment rate is 70.22%, from 50 studies between 2006 and 2025. Reasons, excluding people "just browsing": extra costs 40%, slow delivery 20%, distrust of the site with card details 19%, forced account creation 18%, checkout too long or complicated 17%, errors or crashes 17%, total cost not visible up front 12%. Better checkout design could increase conversion by up to 35.26%. — [Baymard](https://baymard.com/lists/cart-abandonment-rate)

### Inferences
**Control-selection matrix (`INPUT-MATRIX`)**, the frequency rule the user asked for:

| Value profile | Example | Use | Avoid |
|---|---|---|---|
| Approximate, bounded, occasional set-up (exact value doesn't matter) | volume, price-range filter, "how often to email me" | Slider with live value label above the thumb **plus** a typeable field or discrete buttons (WCAG 2.5.7) | Slider alone; slider for exact values |
| Small integer near a strong default, occasional | guests, bedrooms, seats (1–10) | Text-field stepper (typeable, ±, min/max, default = most common) | Dropdown of 1–50; plain stepper for big jumps |
| Precise number entered often or quickly (bulk, repeated data entry, power users) | quantities in an order grid, amounts, durations | Plain text input (`inputmode="decimal"` or `"numeric"`), keyboard-first, Tab order, optional ↑/↓ arrow-key increments, paste support | Sliders, wheels and steppers as the only method; pickers that need the mouse |
| Known distant date | birthdate, document issue date | Three labelled typed fields (day/month/year) or a single typed field that accepts any separator | Calendar picker only; split dropdowns; year wheel |
| Near-term date or range | booking, scheduling, report range | Calendar picker with typing allowed, illogical dates disabled, and preset ranges (Today, Last 7 days) for frequent users | Typing only with no format hint |
| Time of day, occasional | alarm or reminder set-up | Wheel or picker acceptable on mobile, plus typing | Wheel for frequent entry |
| 2–3 mutually exclusive options | delivery speed, plan | Radio buttons (or a segmented control), all visible, recommended option first or pre-selected only if it helps the user | Dropdown |
| 4–~10 options | category, role | Radios (if space) or a native select | Custom dropdown with no type-to-jump |
| Many known values (>~15) | country, timezone, US state | Combobox with type-ahead, likely values first (geo-IP or locale default) | Long scrolling dropdown with no typing |
| Free text with format | phone, card, postcode, IBAN | Single text field, lenient parsing (`LAW-POSTEL`), grouping applied on display, correct `autocomplete` and `inputmode` | Rigid input masks that block paste or reject spaces; split fields |

- `INPUT-01` The spec states, for every input, its precision need (exact or approximate), its typical distance from the default, and its frequency (set-up once, occasional, repeated). The control must match the matrix, or the spec must record why it doesn't.
- `INPUT-02` Every slider has a non-drag alternative (typed field, ± buttons or a click on the track), keyboard arrows, and a visible current value above or beside the thumb. Sliders are never used for exact values.
- `INPUT-03` Every stepper is typeable, shows min, max and unit, disables ± at its limits, has touch targets of at least 44 px (inference from "1 cm"), and supports arrow keys and long-press.
- `INPUT-04` Every date input accepts typing. Pickers grey out invalid dates. Ranges keep the start date fixed while the end date is chosen. The format is shown as a hint (e.g. "For example, 27 3 2007"), not as a placeholder only.
- `INPUT-05` Defaults are the most common, safe and cheapest-for-the-user value. No pre-selected paid add-ons or consent boxes (ETHICS.md).
- `INPUT-06` Forms are single column. Labels are above fields and visible after typing (placeholders are never labels). Optional fields are marked "(optional)" and there are at most 2 of them. Required fields are not marked with asterisks. Field width hints at the expected length.
- `INPUT-07` Validation timing: validate on blur, or when a fixed-length input is complete. After an error, re-validate on input and clear it immediately when fixed. Show a positive checkmark on fields users often get wrong. Validate everything again on submit, with an error summary.
- `INPUT-08` Never ask for data the system already has or can derive (address lookup, city from postcode, billing = shipping). A full-name field is preferred unless a hard requirement exists.
- `INPUT-09` On mobile, set the correct `type`, `inputmode` and `autocomplete` on every field (`email`, `tel`, `one-time-code`, `postal-code`, `cc-number`). Inference from Tesler and Parkinson; the attributes are standard HTML.
- `INPUT-10` For repeated entry (power-user grids), the whole entry loop works by keyboard alone: Enter or Tab advances, Esc reverts the cell, and pasting multiple rows is supported.

**Inceptor mapping (inference):** the stack uses react-hook-form and zod. Set `mode: 'onTouched'`, which validates on blur and then on change after the first error, matching Baymard's timing rule. Base UI's NumberField is the natural text-field stepper. If its Slider is used, pair it with an input. Verify that these components exist in `src/components/ui/`.

### Gaps
- The NN/g slider article does not cover tick marks or pairing a slider with a text field. The pairing rule comes from WCAG 2.5.7 plus GOV.UK.
- I found no primary study directly comparing entry speed of wheel pickers versus typed fields by frequency of use. The frequency rule ("type for repeated entry") is inferred from NN/g's notes that typing is faster for distant dates and continuous values, and from heuristic #7.
- No primary research on input masks was fetched. NN/g's forms article does not cover masks. The "no rigid masks" rule is an inference from Postel's law and NN/g's "remove arbitrary formatting rules".
- The year of Baymard's abandonment survey is not stated on the page. Its "17% complexity" figure links to a dataset labelled March 2026, while the article is dated June 2024, so the year is unclear.

---

## 6. Flow playbooks (do/don't rules per flow)

### Takeaway
The flows that most often need deliberate design: sign-up and onboarding, authentication, settings, empty, loading and error states, notifications, destructive actions and undo, list paging, navigation, tables and dashboards, checkout, and help. Each has primary-source rules that an agent can check. Pricing pages and dashboards have the weakest evidence in this session.

### Cited Findings
**Sign-up and multi-step forms (GOV.UK)**
- Ask one question per page, using the question as the page heading (as `<legend>` or `<label>`). Ask only for information you need; a "question protocol" helps. Every question page has a back link at the top, a heading and a "Continue" button (not "Next"), left-aligned. Don't break the browser Back button except for one-time actions such as payment. — [GOV.UK Question pages](https://design-system.service.gov.uk/patterns/question-pages/)
- Check answers: show one check-answers page just before confirmation for small to medium transactions, or one per section for large ones (test this). Each section gets a "Change" link with hidden text for screen readers. After a change, return the user to check answers, asking any new questions the change creates first. Skipped optional questions show "Not provided". The submit button names the action, e.g. "Send your claim form" or "Accept and send". GOV.UK says this increases confidence and reduces errors. — [GOV.UK Check answers](https://design-system.service.gov.uk/patterns/check-answers/)

**Authentication**
- Password requirements should be visible while the user creates the password. A link to the rules is not enough, and placeholders are not suitable. (From search-result excerpts; the full article was not fetched.) — [NN/g, Password Creation](https://www.nngroup.com/articles/password-creation/)
- Nielsen argued for showing passwords in clear text as users type, because masking causes login failures. NN/g also says security sometimes has to win. — [NN/g Alertbox, Stop Password Masking](https://www.nngroup.com/articles/stop-password-masking/)
- Baymard: overly strict password rules mainly hurt later sign-in and password reset. — [Baymard](https://baymard.com/blog/password-requirements-and-password-reset). Baymard has a guideline on a "show password" feature (Premium). — [Baymard guideline 665](https://baymard.com/guidelines/665-show-password-feature). GOV.UK's show-password toggle (2021) is a `type="button"` button, not a checkbox, so keyboard users don't submit the form by accident. It is progressively enhanced and hidden without JavaScript. A hidden `aria-live` region announces only "shown" or "hidden", never the password itself, and `aria-controls` links the button to the input. — [GOV.UK Technology blog, 19 Apr 2021](https://technology.blog.gov.uk/2021/04/19/simple-things-are-complicated-making-a-show-password-option/)

**Settings and customisation**
- Users rarely customise, so the default experience is what most people get. — [NN/g](https://www.nngroup.com/articles/the-power-of-defaults/)
- Visual customisation belongs in Settings, not onboarding. — [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Advanced or rarely used settings go to a secondary level (2 levels max) with a clear disclosure label. — [NN/g](https://www.nngroup.com/articles/progressive-disclosure/)

**Empty, loading and error states**: see `STAGE-04` and section 9. Do not show "No records" while loading. — [NN/g](https://www.nngroup.com/articles/empty-state-interface-design/). Use error messages only for problems with input. Ineligibility, missing permission and service failures get a page explaining what happened and what to do next. — [GOV.UK Error message](https://design-system.service.gov.uk/components/error-message/)

**Notifications (NN/g)**
- Indicators are contextual, conditional and passive. Validations are contextual and action-required. Notifications are system events not triggered by the user's immediate action, and are either contextual or global, and either action-required or passive. — [NN/g](https://www.nngroup.com/articles/indicators-validations-notifications/)
- Action-required notifications may be modal. Passive ones are non-modal (badge, corner popover, toast). A toast "would be a bad way to implement an error message". Notifications must carry enough context to be understood on their own. Use them for relevant system events, not ads. — [NN/g](https://www.nngroup.com/articles/indicators-validations-notifications/)

**Destructive actions, confirmation and undo (NN/g)**
- Confirm only actions with serious consequences, especially irreversible ones. Overuse makes people click through ("if you cry wolf too many times…"). For rare, very dangerous actions, require a deliberate step such as typing a word. — [NN/g, Confirmation Dialogs](https://www.nngroup.com/articles/confirmation-dialog/)
- Be specific about what will happen rather than asking "Are you sure?". Use outcome-named buttons ("Delete file" and "Keep file", not Yes and No). Don't make the affirmative button the default. Undo is the stronger safeguard: "try your best to offer undo". Choose confirmations by severity and frequency of the action. — [NN/g](https://www.nngroup.com/articles/confirmation-dialog/)
- Don't place a destructive button nearer the fields than the submit button. Avoid Reset and Clear buttons. — [NN/g](https://www.nngroup.com/articles/web-form-design/)

**Paging: pagination, load more, infinite scroll (NN/g)**
- Infinite scroll suits browsing "homogeneous items with no particular task or goal in mind" (feeds). Avoid it when users look for a specific item, compare items, or only check the top results, and when many users have low bandwidth or use assistive technology. — [NN/g](https://www.nngroup.com/articles/infinite-scrolling-tips/)
- Problems: lost position after Back, a false sense of having reached the end, an unreachable footer, keyboard and screen-reader burden, SEO. Fixes: preserve scroll position, use a Load More button, show progress (items viewed of total), use the ARIA `feed` role, and keep pagination as a valid option. — [NN/g](https://www.nngroup.com/articles/infinite-scrolling-tips/)

**Navigation (NN/g)**
- Vertical (left) navigation scales to broad or growing information architectures (e.g. 13 top-level items). Horizontal navigation saves space but tends to push teams into too few, generic labels. More than 7–9 top-level categories is acceptable if planned for. Users look at the left half of the screen about 80% of the time. — [NN/g, Left-Side Vertical Navigation](https://www.nngroup.com/articles/vertical-nav/)
- Front-load keywords and left-align labels. Use text labels, not icons alone; icon-only is acceptable only for daily-use apps with labels shown by default. Don't hide desktop navigation behind a hamburger. Don't duplicate navigation as both a bar and a hamburger. — [NN/g](https://www.nngroup.com/articles/vertical-nav/)
- Mega menus suit large sites. Show everything with no scrolling, group options from card sorting, show each choice once, and avoid widgets more complex than a click. On hover, open after the pointer rests 0.5 s and render within 0.1 s; close after the pointer has been outside for 0.5 s. Handle diagonal movement. Link each top item to an accessible HTML page. Use a strong border. — [NN/g, Mega Menus](https://www.nngroup.com/articles/mega-menus-work-well/)
- Keep global navigation out of dropdown boxes on desktop. — [NN/g](https://www.nngroup.com/articles/drop-down-menus/)

**Tables (NN/g)**
- Four tasks: find records, compare data, view, edit or add a single row, and act on records. Freeze header rows and columns when the table exceeds the screen. Make the first column a "human-readable record identifier". Order columns by importance and keep related ones together. Allow hiding and reordering columns, and show when some are hidden. Indicate active filters. Make sorting easy. — [NN/g, Data Tables](https://www.nngroup.com/articles/data-tables/)
- Edit inline only in narrow tables. Prefer a non-modal side panel over modal pop-ups, which hide adjacent rows. Use accordions with caution. Use checkboxes for batch actions, with controls above or below the table, and offer Select All. — [NN/g](https://www.nngroup.com/articles/data-tables/)

**Checkout**: see section 5 (fields, abandonment reasons, guest checkout, delayed account creation). — [Baymard](https://baymard.com/blog/checkout-flow-average-form-fields); [Baymard](https://baymard.com/lists/cart-abandonment-rate)

**Help and feedback**
- Heuristic #10: help should be searchable, in context and step-based. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- Contextual tips at the moment of need beat up-front tutorials. — [NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)
- Atlassian: an error message "informs them what to do next". — [Atlassian Design, Error messages](https://atlassian.design/foundations/content/designing-messages/error-messages)

### Inferences
Playbook rules (`FLOW-x`). Each line is checkable on a screen or flow.

**`FLOW-SIGNUP` Sign-up and onboarding**
- Do: allow use before an account where possible. Ask for an account at the moment of value ("Save your project"). Sign-up asks for at most email plus a password or passkey, or SSO; everything else comes later. Use one question per page for long or complex onboarding. End with check answers for anything with consequences. The success screen names the next step (`LAW-PEAKEND`).
- Don't: forced tours, more than 3 onboarding screens, asking for data with no stated reason, asterisk-marked required fields, a "Next" button on question pages (GOV.UK uses "Continue").

**`FLOW-AUTH` Authentication**
- Do: show password rules before and during typing, with live met or unmet state. Offer a show-password toggle that is a labelled button reachable by keyboard. Allow paste and password managers (`autocomplete="current-password"` / `"new-password"`). Make "Forgot password" reachable from the password field. Error copy does not reveal whether an account exists, unless the product decides otherwise in its spec.
- Don't: rules hidden behind a link or placeholder, CAPTCHA before the first failure, session timeouts that lose form data with no warning.
- Note: the paste, password-manager and account-existence rules are inferences. NIST SP 800-63B was not fetched.

**`FLOW-SETTINGS` Settings**
- Do: put common settings on the first level, grouped and labelled by user goal, with advanced settings behind one clearly labelled disclosure. Show the current value of every setting. Saving behaviour is explicit (auto-save with a "Saved" indicator, or one Save button per page). Destructive settings (delete account, transfer ownership) are separated in a "Danger zone" with a specific confirmation.
- Don't: theme or preferences steps in onboarding, settings deeper than 2 levels, toggles whose label or state is ambiguous.

**`FLOW-STATES` Empty, loading, error and partial states**: every data-bound component specifies 5 states: loading, empty (first-run), empty (no results for the current filter), error, and success with data. Optionally a sixth: partial or stale (offline). An error state says what failed, keeps the user's data, and offers retry or a next step. The component's spec includes all states, and the `/showcase` page shows them.

**`FLOW-NOTIF` Notifications**
- Do: classify each message as indicator, validation or notification, and as passive or action-required, before choosing UI. Passive goes in a toast or badge (`role="status"`, no focus steal, at least about 5 s or until hover or focus ends; the duration is an inference). Action-required goes in an inline banner or modal. Errors go next to their source, never only in a toast. Each notification is understandable on its own and links to its object.
- Don't: marketing in system notification channels, stacking more than 3 toasts, or auto-dismissing anything that contains an action the user must take (inference, related to WCAG 2.2.1 timing).

**`FLOW-DEL` Destructive actions**
- Do: for reversible deletes, act immediately and show "Deleted. Undo" (soft delete with a grace period). For irreversible or high-impact deletes, use a confirmation that names the object and its consequence, buttons labelled with verbs ("Delete project" or "Cancel"), with no default focus on the destructive button. For catastrophic actions (deleting a workspace or data for many users), require typing the object name.
- Don't: "Are you sure?" with Yes and No buttons, confirming routine actions, a destructive button placed where the primary button usually is.

**`FLOW-PAGING` Lists**
- Pagination: for goal-directed search results, comparison, and anything users return to.
- Load More: for mixed browsing that still needs a reachable footer.
- Infinite scroll: only for feeds. Must preserve scroll position on Back, show a count when known, and use `role="feed"`.
- Every list's URL encodes page, filters and sort.

**`FLOW-NAV` Navigation**
- Do: horizontal top navigation for up to about 7 top-level items in a content or marketing site. Left vertical navigation for apps and dashboards or growing information architectures. Text labels with front-loaded keywords. A visible active state. Breadcrumbs for hierarchies deeper than 2 levels. Mega menus only for large catalogues, using NN/g's 0.5 s and 0.1 s hover timings plus click activation.
- Don't: hamburger menus on desktop, icon-only navigation in infrequently used apps, the same navigation in two places, navigation inside `<select>` elements.

**`FLOW-TABLE` Tables and dashboards**
- Do: a sticky header, an identifier in the first column, numbers right-aligned with tabular figures (inference; standard typesetting, not in the NN/g article), sortable columns with a visible sort indicator, visible active-filter chips, row selection with bulk actions, row editing in a non-modal side panel, and a column-visibility menu. Dashboards lead with the 3–5 metrics tied to user goals, each with a comparison (period or target) and a clear unit (inference; no dashboard source fetched).
- Don't: modal editing that hides context, more than about 2 inline actions per row (use an overflow menu), charts without units or time range.

**`FLOW-CHK` Checkout and transactional flows**
- Do: show total cost including fees early (12% abandon over this, 40% over extra costs). Guest checkout. Account creation offered on the confirmation page. 8 or fewer fields where possible. A single name field. Billing defaults to shipping. Coupon field and Address Line 2 behind links. Address lookup. Trust signals near payment fields (19% distrust). Errors kept inline with data preserved.
- Don't: surprise fees at the last step, forced registration, distracting navigation during payment.

**`FLOW-PRICING` Pricing pages** (inference only): every plan shows price, billing period and the currency, including tax. Compare features in a table with consistent rows. Highlight one recommended plan. Plan CTAs use verbs ("Start free trial"). Annual and monthly toggles show both prices honestly. Never pre-select the most expensive plan (NN/g's defaults warning, ETHICS.md).

**`FLOW-HELP` Help and feedback**: contextual help (an info toggletip next to the field) for any term or field that users get wrong in testing. A searchable help centre linked from the global navigation. Error and empty states link to the relevant help article. FeedbackFAB (already in Inceptor) is reachable on every page but doesn't cover primary CTAs.

### Gaps
- Pricing pages: no NN/g or Baymard primary source was fetched. `FLOW-PRICING` is unsupported inference.
- Dashboards: no primary source was fetched beyond NN/g's data tables article. The dashboard rules are inference. The repo's `dataviz` skill and `docs/component-guidelines/data.md` may cover this.
- Authentication: NIST SP 800-63B (paste, composition rules) was not fetched. NN/g's password-creation article was seen only as search excerpts.
- Toast duration and stacking limits have no primary source here.
- I found no primary research comparing top and side navigation for task performance beyond NN/g's vertical-navigation article.

---

## 7. Research-backed design-system pattern libraries and their licences

### Takeaway
The GOV.UK Design System is the strongest freely reusable source of research-backed flow patterns (question pages, check answers, error messages). Its docs are licensed under OGL v3, which requires attribution, and its code under MIT. USWDS is public domain in the US and CC0 worldwide, with exceptions for fonts. NN/g and Baymard are copyrighted: link to them and paraphrase, and note that Baymard's detailed guidelines are paywalled. I could not verify licences for lawsofux.com, Polaris content guidelines or Atlassian content.

### Cited Findings
- GOV.UK Design System pages: content is available under the Open Government Licence v3.0 "except where otherwise stated", © Crown copyright. — [GOV.UK Design System footer](https://design-system.service.gov.uk/patterns/question-pages/)
- GOV.UK Frontend: the codebase (including sample code in the documentation) is MIT-licensed. The documentation is © Crown copyright under OGL v3. — [alphagov/govuk-frontend README](https://github.com/alphagov/govuk-frontend)
- OGL v3 allows copying, adapting and commercial use. The licensee must acknowledge the source with the attribution statement the Information Provider specifies, or the default statement "Contains public sector information licensed under the Open Government Licence v3.0." where none is specified. — [The National Archives, OGL v3](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)
- GOV.UK's research-backed patterns used in this document: one thing per page, back link plus "Continue", optional fields marked rather than asterisks, sliders avoided, check answers, error message wording and templates, and error tracking. — [Question pages](https://design-system.service.gov.uk/patterns/question-pages/); [Check answers](https://design-system.service.gov.uk/patterns/check-answers/); [Error message](https://design-system.service.gov.uk/components/error-message/)
- USWDS: code written by GSA staff and contractors is public domain by default. — [USWDS website policies](https://designsystem.digital.gov/about/website-policies-notices/). LICENSE files derived from USWDS say: public domain in the US, copyright waived worldwide under CC0 1.0. Exceptions include Public Sans (SIL OFL 1.1) and Roboto Mono (Apache 2.0). The canonical LICENSE file was not fetched; this comes from mirrors. — [USWDS-derived LICENSE (mirror)](https://unpkg.com/cob-uswds@1.0.25/LICENSE.md)
- Baymard: most detailed guidelines (e.g. #359 autocomplete query suggestions, #665 show password) are behind Premium. Free articles give summaries and statistics. — [Baymard guideline 359](https://baymard.com/guidelines/359-autocomplete-query-suggestions)
- Atlassian content guidance is public in parts. Some content pages may be restricted to employees (search-result note). — [Atlassian Design: content](https://atlassian.design/foundations/content)
- Polaris: the old content-guideline URL `polaris-react.shopify.com/content/actionable-language` now 301-redirects to `shopify.dev/docs/api/polaris`. The content guidance could not be retrieved at its old address. — [Polaris (redirect target)](https://shopify.dev/docs/api/polaris)
- lawsofux.com: the pages fetched showed no licence or copyright statement. — [Laws of UX](https://lawsofux.com/)

### Inferences
- `LIC-01` Inceptor may adapt GOV.UK pattern guidance text into `docs/patterns/` if each adapted file carries the OGL v3 attribution line and a link to the source page. GOV.UK Frontend code snippets may be reused under MIT with the licence notice. GOV.UK branding and the crown logo must not be copied; this is an inference, since OGL excludes logos and crests, but that clause was not verified in this session.
- `LIC-02` USWDS text and code can be adapted freely, but check the package's own LICENSE, especially for fonts.
- `LIC-03` NN/g, Baymard, lawsofux, Atlassian and Polaris text must not be copied into the repo. Rules should be original paraphrases with a citation URL, and short quotes kept minimal.
- `LIC-04` Choice of patterns: GOV.UK suits form-heavy, transactional and civic flows. Its rules (one thing per page, "Continue") were validated on government services with infrequent users. For daily-use SaaS, GOV.UK itself allows grouping questions "when user research shows it helps", and the spec should say which mode applies.

### Gaps
- The canonical USWDS LICENSE.md was not fetched (only mirrors).
- The OGL clause excluding logos and crests was not verified in this session.
- Polaris and Atlassian licence terms for content guidelines were not determined.
- Material Design 3 guidance on states was not fetched.

---

## 8. Microcopy and UX writing rules that measurably help

### Takeaway
The best-supported rules: buttons name the outcome with a verb ("Delete file", "Send your claim form", not Yes, No or OK). Error messages are placed at the field and in a summary, use plain language with no codes, say what happened and how to fix it, keep the user's input, and avoid blame, "please", "sorry", "invalid" and "oops". There are different messages for empty, too long and wrong-format inputs. Track which errors users see. Direct A/B evidence for individual microcopy rules is thin in free sources; the strongest measured figure is NN/g's 78% versus 42% error-free submissions for guideline-compliant forms overall.

### Cited Findings
- Confirmation buttons should name the outcome ("Delete file" and "Keep file") instead of Yes and No. Generic "Are you sure?" prompts give users nothing to evaluate. — [NN/g](https://www.nngroup.com/articles/confirmation-dialog/)
- Atlassian: when an error message offers a choice, use imperative verbs such as "Save", "Remove" or "Create" in the call to action, rather than vague terms such as "OK". — [Atlassian Design, Error messages](https://atlassian.design/foundations/content/designing-messages/error-messages)
- Splunk style guide: button labels of 1–2 words, at most 4, starting with a verb when longer than one word. — [Splunk Style Guide, Button labels](https://help.splunk.com/en/splunk-style-guide/ui-text-guidelines/button-labels). Elastic EUI: don't use Yes, OK or Confirm when a verb phrase works. — [Elastic EUI writing examples](https://eui.elastic.co/pr_8099/new-docs/docs/guidelines/writing/examples)
- GOV.UK: the submit button should say what it does ("Change your tax details", "Send your claim form"). The question-page button says "Continue", not "Next". — [GOV.UK Check answers](https://design-system.service.gov.uk/patterns/check-answers/); [GOV.UK Question pages](https://design-system.service.gov.uk/patterns/question-pages/)
- NN/g's 12 error-message guidelines. **Visibility:** close to the source; noticeable, redundant and accessible indicators (not colour alone); severity matched to impact (modals only for severe errors); not shown prematurely. **Communication:** human-readable language; concise and precise; constructive advice; positive tone with no blame and no jokes. **Efficiency:** guard against likely mistakes; preserve input; offer one-action fixes; briefly educate. Plus a bonus: mitigate total failure with novelty, rarely. — [NN/g](https://www.nngroup.com/articles/error-message-guidelines/)
- GOV.UK error messages: place them next to the field and in an error summary at the top. Add a hidden "Error:" prefix for screen readers. Don't clear fields. Use the same text in the summary and at the field. Reuse the label's wording. Avoid "forbidden", "illegal", "you forgot", "prohibited", "please", "sorry", "valid", "invalid" and "oops". Avoid generic messages ("An error occurred", "This field is required"). Write different messages for empty, too long, too short, disallowed characters and wrong format. Use instructions for empty fields ("Enter your first name") and descriptions for invalid ones ("Name must be 35 characters or less"). Track how often each error is shown. — [GOV.UK Error message](https://design-system.service.gov.uk/components/error-message/)
- Heuristic #2: use the user's words, not internal jargon. Heuristic #9: plain language, no error codes, a precise problem and a constructive solution. — [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)
- Hint text: one short sentence with no full stops and no links. — [GOV.UK Question pages](https://design-system.service.gov.uk/patterns/question-pages/)
- Mega-menu labels: start with the most information-carrying word, and prefer base verbs ("shop") over gerunds ("shopping"). — [NN/g](https://www.nngroup.com/articles/mega-menus-work-well/)
- Forms that followed NN/g's guidelines (including error-message and label rules) achieved 78% error-free first submissions, versus 42%. — [NN/g](https://www.nngroup.com/articles/web-form-design/)

### Inferences
Checklist (`COPY-x`):
- `COPY-BTN-1` Every button label starts with a verb and names the result (verb + object where ambiguous: "Create project", "Send invite"). It is at most about 4 words. No bare "OK", "Yes", "No", "Submit" or "Confirm" when a specific verb exists. Exceptions: "Continue" on GOV.UK-style question pages, and "Cancel" or "Close" for dismissal.
- `COPY-BTN-2` In confirmation dialogs, the primary button repeats the verb in the title ("Delete project?" → "Delete project") and the secondary button is "Cancel" or "Keep project".
- `COPY-ERR-1` Each field error has the structure [what is wrong or what to do] + [how to fix it], uses the field's label wording, and has one message per failure type: empty → "Enter {label}". Wrong format → "{Label} must be like {example}". Too long → "{Label} must be {n} characters or less". Out of range → "{Label} must be between {a} and {b}".
- `COPY-ERR-2` Banned in error copy: error codes shown alone, "invalid", "illegal", "forbidden", "oops", "please", "sorry", "you forgot", and exclamation marks. A system error may include a reference code for support, after a plain-language explanation.
- `COPY-ERR-3` System and permission errors (not input errors) get a full-page or inline state explaining what happened, whether the data is safe, and what to do next (retry, contact, go back). They are never shown as field errors or toasts only.
- `COPY-ERR-4` The same message text appears in the error summary and at the field. The summary links focus to the field.
- `COPY-EMPTY` Empty-state copy is: [what goes here] + [how to add it], with a verb CTA ("Create your first invoice").
- `COPY-HINT` Hints are one sentence with no links, placed between the label and the input, and referenced with `aria-describedby`.
- `COPY-LANG` Spec copy decks list the user's terms. Labels never expose system nouns that users have not seen elsewhere.
- `COPY-TRACK` Error displays are logged as analytics events (error ID and field), so copy can be improved, as GOV.UK recommends.

**Inceptor mapping (inference):** zod schemas can hold per-failure messages that follow `COPY-ERR-1` (`.min(1, 'Enter your email address')`). Centinela could lint UI strings for the banned-word list in `COPY-ERR-2` and for bare "OK" or "Submit" button labels.

### Gaps
- No free, primary A/B data was found on the effect of verb labels versus generic labels, or on specific error wording on conversion. The 78% versus 42% figure covers all form guidelines together.
- Polaris content guidelines (actionable language) could not be fetched because of the redirect.
- Atlassian's own button-label rules were not found publicly. Splunk and Elastic are secondary analogues.

---

## 9. Performance perception (Doherty, skeletons vs spinners, optimistic UI) and motion for orientation

### Takeaway
Use Nielsen's limits: 0.1 s feels instant, 1 s keeps the flow of thought, and 10 s is the limit of attention. Doherty's 400 ms target for the conversational pace of an interaction sits between them. Show nothing for loads under 1 s. Use a skeleton for full-page loads and a spinner for a single module between about 2 and 10 s. Use a percent-done progress bar over 10 s. Optimistic UI (React 19's `useOptimistic`) gives instant feedback and reverts automatically on failure, but it needs a visible error path. Motion should mostly last 100–400 ms: about 100 ms for toggles, 200–300 ms for modals, and 500 ms or more feels slow. Exits should be shorter than entrances, entrances use ease-out, and frequently repeated animations should be the shortest.

### Cited Findings
- 0.1 s feels instantaneous, and "no special feedback is necessary except to display the result". At 1.0 s the flow of thought is uninterrupted. At 10 s attention is lost: "percent-done progress indicators should be used for operations taking more than about 10 seconds." — [NN/g, Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
- Doherty threshold: under about 400 ms. Origin: Doherty & Thadani, *IBM Systems Journal*, 1982, replacing a 2-second standard. Perceived-performance techniques and progress bars help even when imprecise. — [Laws of UX](https://lawsofux.com/doherty-threshold/)
- Under 1 s, skeletons and spinners aren't necessary. Between about 2 and 10 s, use a spinner for a single module (a video or a dashboard card) and a skeleton for full-page loads. Over 10 s, use a progress bar ("requires an explicit estimation of duration"). For uploads, downloads and conversions, use a progress bar. — [NN/g, Skeleton Screens](https://www.nngroup.com/articles/skeleton-screens/)
- Skeleton types: static (most common, mirrors the layout), animated (pulse or shimmer, which may distract or cause accessibility problems) and frame-display (header and footer only, not recommended, because users may assume the page is broken). Flashing skeletons on fast loads feel jarring. Skeletons "do not replace performance optimization". — [NN/g](https://www.nngroup.com/articles/skeleton-screens/)
- Don't show "No records" while loading. Use a progress indicator. — [NN/g](https://www.nngroup.com/articles/empty-state-interface-design/)
- React 19 `useOptimistic`: "lets you optimistically update the UI". The optimistic value renders only while an Action is pending, and when the Action ends, the real `value` renders. On failure the UI reverts to the previous value, and you can catch the error to show a message. Pending state can be derived with `optimistic !== value` or `useTransition`. Pitfall: calling the setter outside an Action or Transition warns and reverts. — [react.dev, useOptimistic](https://react.dev/reference/react/useOptimistic)
- Animation durations: most animations should last 100–500 ms. About 100 ms for simple feedback (checkboxes, toggles) feels immediate. 200–300 ms for substantial changes such as a modal. 100–400 ms in most cases, with 400 ms "very slow", reserved for big movements on large screens. "At 500ms, animations start to feel like a real drag". Entrances should be slightly longer than exits (e.g. 300 ms in, 200–250 ms out). "The more frequent the animation, the more subtle and shorter". Ease-out entrances help the eye predict where an element stops. Animation provides feedback and prevents disorientation. — [NN/g, Animation Duration](https://www.nngroup.com/articles/animation-duration/)
- Hover-triggered menus: open after a 0.5 s rest and render within 0.1 s. — [NN/g](https://www.nngroup.com/articles/mega-menus-work-well/)
- WCAG 2.2 SC 2.3.3 *Animation from Interactions* (AAA): motion animation triggered by interaction can be disabled, unless it is essential. — [W3C WCAG 2.2 Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)

### Inferences
Checklist (`PERF-x` / `MOTION-x`):
- `PERF-01` Direct-manipulation feedback (press states, toggles, typing, autocomplete updates) appears in 100 ms or less. Any user action gets visible acknowledgement within 400 ms (Doherty).
- `PERF-02` Loading indicators: show none if the result usually arrives in under 1 s. Delay the indicator by about 300–500 ms so it doesn't flash on fast loads (inference from NN/g's "flashing skeletons" caution). Use a static skeleton matching the final layout for full-page or route loads. Use a spinner in a single component or card. Use a determinate progress bar with an estimate or step count for anything likely to exceed 10 s, and for uploads and exports.
- `PERF-03` No frame-only skeletons. Skeleton shapes match real content dimensions to avoid layout shift. Shimmer or pulse animation is turned off under `prefers-reduced-motion`.
- `PERF-04` Optimistic UI is used for low-risk, high-frequency, usually successful mutations (like, rename, reorder, toggle, add to list). It is not used for payments, irreversible deletes or anything with server-side validation that often fails. Every optimistic update has an explicit failure path: revert, then an inline or toast error with Retry, keeping the user's input. With `useOptimistic`, the setter is called inside `startTransition` or an Action prop.
- `PERF-05` Never show an empty or "no results" state while a request is in flight. Skeleton or loading comes first, then empty.
- `PERF-06` Long-running jobs (above about 10 s) continue in the background with a notification on completion (passive or action-required, see `FLOW-NOTIF`). Users can leave the page.
- `MOTION-01` Duration tokens (proposal): `instant` 100 ms (toggles, checkboxes, hover), `fast` 150–200 ms (dropdowns, tooltips, exits), `base` 250–300 ms (modals, drawers, page-level enter), `slow` 400 ms (large-screen travel, max). Nothing above 500 ms except deliberate, non-blocking illustration.
- `MOTION-02` Entrances use ease-out and exits use ease-in. Exits are about 20–30% shorter than entrances.
- `MOTION-03` Motion serves orientation or feedback: show where an element came from (a drawer from its edge, a modal from its trigger), where it went (an item flying to a cart or list), or that something changed. Decorative motion on frequent interactions fails review.
- `MOTION-04` All non-essential motion respects `prefers-reduced-motion` (WCAG 2.3.3), replacing movement with a fade or no animation. Use the `motion/react` `MotionConfig reducedMotion="user"` setting or the CSS media query, and read the preference via `useClientPreference` to stay hydration-safe (CLAUDE.md).
- `MOTION-05` The more often an animation repeats per session, the shorter and subtler it is. Hover previews have an intentional delay (about 0.5 s, from NN/g's mega-menu timing) to avoid flicker.

### Gaps
- No primary user research (NN/g or Baymard) on optimistic UI was found. The rules come from React's API semantics and heuristics #1, #3 and #9.
- NN/g's companion article on the purpose of animation (orientation and continuity) was not fetched. The orientation rules in `MOTION-03` are inference.
- The skeleton-screen thresholds in NN/g's article (spinner or skeleton between about 2 and 10 s) leave the 1–2 s band ambiguous. `PERF-02` uses a delayed indicator to cover it, which is an inference.
- Current Core Web Vitals thresholds (INP and LCP) were not fetched. The repo's `docs/perf-playbook.md` and the `cloudflare:web-perf` skill may already cover them.
