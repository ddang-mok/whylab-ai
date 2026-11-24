# Student-first interface

Phase 10 refines the existing learning application. Physical models, safety rules, tutor contracts, provider behavior and versioned storage formats are unchanged.

## Design system

The student interface uses shared light/dark color tokens, readable 16 px body copy, larger labels and captions, calm rounded cards, consistent form fields, and clear primary/secondary actions. Normal-sized core text/accent tokens target at least 4.5:1 contrast against the main surfaces. Focus states use a separate visible outline. Reduced-motion preferences disable decorative transitions/animations. Numerical readings retain units and tabular formatting.

The design keeps important safety and simulation warnings visible. Lengthy instrument assumptions are available through native expandable details. Native details also explain engineering terms and why a setting matters; they work with keyboard and touch rather than depending on hover-only tooltips. Controls remain functional and visible. This is not a claim of a complete WCAG audit or validation with screen-reader users.

## Navigation and learning path

The seven-step journey is Safety → Circuit Understanding → Breadboard → Instruments → Virtual Experiment → Result Analysis → Reflection. Each entry points to implemented functionality; analysis links to controlled troubleshooting investigations, while each integrated experiment retains its own analysis stage. Upload analysis retains the existing honest offline/online distinction.

The main menu follows this sequence and adds direct breadboard access. Only the longest matching route is marked current, so `/lab/breadboard` does not highlight two menu entries. Mobile navigation scrolls within the menu. The skip link moves keyboard focus to the main region.

## Dashboard and real progress

A read-only projection of existing records supplies the next learning action: safety fundamentals first, then an in-progress integrated experiment, a partially assembled board or circuit understanding. It does not claim to know the most recent action if no timestamp exists. The student can also start a new RC/DC experiment or upload circuit material directly.

Progress now explicitly counts **six successful safety lessons plus three recorded experiment completions** (the original DC activity and the two integrated experiments). Old completion IDs are preserved; unknown/duplicate IDs do not inflate the count. The denominator changes from seven to nine to include previously omitted integrated experiments, and the existing safety browser assertion was updated accordingly. This is a scoped completion indicator, not overall mastery, a grade or safety clearance.

Separate cards count actual RC/DC run snapshots and student-written reflection notes. Running a simulation does not automatically count as completing its reflection. Page visits, component placements and AI text are never invented completions. Recent notes link back to the existing complete notebook. Experiment records are read through existing validators and never rewritten by the dashboard.

## Instrument and experiment workspaces

Each instrument provides its objective, current configuration, a focused 'why' question, visible settings and separate simulated readings. Oscilloscope controls are grouped into display, trigger and measurement interpretation; generator controls separate waveform and loading/output. Per-control explanations distinguish physical changes, measurement changes and display-only changes. Desktop keeps visualization alongside settings; smaller viewports stack the cards. Errors and dynamic warnings remain visible.

Integrated experiments retain all stage gates and run invalidation rules. A concise stage instruction makes the immediate learner task clear without changing prediction, configuration, analysis or reflection behavior.

## Breadboard and upload interaction

Breadboard zoom (100/125/150%) increases the actual interactive board, not a decorative image. Connectivity, coordinates and calculations are unchanged. Arrow keys focus adjacent holes; Enter/Space perform the existing selection. Highlights use visible outlines and `aria-pressed`, with a textual same-node list. The board remains horizontally scrollable within its own region on mobile; not every column is visible simultaneously.

Upload has a visible select → compare → continue sequence and a clearer file chooser/review area. Pending authentication/analysis shows an indeterminate progress element tied to the real request. It does not invent percentages or claim that a failed request extracted a circuit. Existing student confirmation, uncertainty and instructor-review behavior is preserved.

## Verification limits

Automated tests check real record projection/resume, existing journeys, keyboard navigation, zoom, upload busy states, light/dark core token contrast, reduced-motion mode and overflow at 390/820/1440 px. They supplement, not replace, student usability sessions, assistive-technology review and a full WCAG audit. Existing manufacturer verification and live OpenAI validation remain outstanding; this UI phase does not change those statuses.
