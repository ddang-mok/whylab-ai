# University laboratory experience: phases 13–15

This is an engineering walkthrough against five representative second-/third-year EEE tasks, source review, automated browser checks and screenshot inspection. No students were recruited or observed. It is not evidence of measured task success, learning gains or usability with assistive technology users.

## Representative tasks

| Task | Friction found | Change and validation target |
| --- | --- | --- |
| First RC experiment | Feature catalog competed with the starting action; no explicit circuit-to-experiment entry. | Dashboard asks what the learner is working on and offers upload, supported RC practice and continuation. Screenshot review caught guidance displacing these actions on mobile; the shared selector now follows the three entry points, with its explanation opt-in. Safety recommendation stays visible; RC learning links to preparation. Browser journey follows the actual RC route. |
| Schematic to breadboard | Schematic was separated vertically from the interactive board; identifying a role did not provide a schematic-to-net action. | Desktop split view, mobile stacking, IN/OUT/GND selection only with present/distinct modeled mappings, native pressed state, visible schematic node markers and existing connected-hole highlighting. Scaled SVG labels were enlarged after visual review. No suggested exact hole coordinates. Existing full assembly test covers same-node correction, source and probe placement. |
| Instrument configuration | Terminology and effect on physics versus display required inference. | Contextual Volts/div, Time/div, Trigger and Probe Attenuation explanations, with relevant settings still functional. Optional guidance changes introductory disclosure, never physics or safety. |
| Unexpected result | Analysis and separate controlled investigations lacked a direct contextual handoff. | RC reading / DC current-limit practice links and same-experiment tutor context link at analysis. Practice is explicitly not automatic diagnosis. Existing investigations preserve predictions, controlled trial history, progressive hints and revised reasoning. |
| Bilingual experiment | New authored-note field initially lacked a reliable explicit localized label; recommended safety path could obscure saved experiment continuation. | Explicit localized field label; authored notes persist unchanged across language and reload. Validated continuation now independently resumes a stored experiment while safety recommendation remains separate. Browser journey compares identical simulated readings and raw experiment storage across language switching. |

## Design and content boundaries

- Foundation and application are freely switchable guidance preferences, not academic-year placement, access tiers or alternative physics.
- New notes are authored by learners and are not graded. The principle comparison is learner requested, not an invented AI assessment.
- `whylab.guidance.v1` stores only `{version: 1, level}`. `whylab.circuit-reasoning.v1.<experimentId>` stores only `{version: 1, answer}`. Neither replaces or migrates learning/experiment/breadboard/tutor/report storage. Missing/corrupt preferences fall back; storage write failures are disclosed.
- Previous numeric prediction validation, experiment configuration/run snapshots, instrument controls, deterministic calculations and safety rules are preserved. Quantitative predictions are still required before runs. Only RC and DC numerical engines are used.
- Breadboard highlighting follows existing connectivity and role-distinctness checks. It validates the selected mapping's modeled net, not the whole circuit or any physical breadboard. Full wiring checks remain required. Central gap and explicitly split rails are teaching assumptions; actual boards differ.
- Pre-Lab Preview retains uncertainty and student confirmation before supported simulation handoff. No new file extraction or inferred physical wiring is claimed.
- Live-mains instructions, PE bypass, physical safety approval, authentic unverified hardware ranges and fabricated observations remain prohibited. Guidance never hides existing safety warnings.

## Remaining limitations and next phase

- Conduct moderated sessions with actual second-/third-year students, including international students; observe starting an RC task, mapping nodes, correcting a placement, explaining probe mismatch and resuming a bilingual session. Record task completion, errors, time, and explanations without collecting unnecessary personal data.
- Recruit keyboard/screen-reader users; automated WCAG checks are a subset of accessibility evaluation. Arrange independent bilingual educational/safety editorial review.
- Breadboard and experiment activities retain independent records; topology is not automatically imported into the numerical experiment, and qualitative notes are not automatically inserted into archived reports. Existing quantitative predictions and reflection remain authoritative for those records.
- Existing source-verification gaps and live AI deployment restrictions remain; no manufacturer verification, live provider smoke test or public deployment was performed in these phases.
- The full-size virtual breadboard still requires panning within its bounded region on narrow screens; arrow-key navigation and focus hints remain available. Touch usability needs participant validation.
- Generalized upload interpretation remains uncertain and is not equipment safety inspection. Unsupported circuits have no newly invented simulation.

Execution evidence and visual-review details are recorded in PROGRESS.md.
