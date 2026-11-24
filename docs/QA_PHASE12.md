# Phase 12 UX, localization and accessibility review

Review date: 2026-11-24 (Asia/Seoul). Scope: existing application after Phase 10/11; no new product capability or deployment.

## Review matrix

The committed Playwright suite `tests/e2e/bilingual-qa.spec.ts` visits 15 representative routes in Korean and English at exactly 390, 768 and 1440 px: 90 route/language/viewport combinations. Routes include landing, dashboard, six-lesson safety academy, pre-lab checklist, instrument safety hub, instrument academy, virtual lab/bench/breadboard, RC experiment, troubleshooting, upload preview, reflection, tutor and references. The existing suite separately covers all 33 implemented English destinations, four instrument-specific safety modules, eight investigations and complete RC/DC workflows.

Every matrix visit checks successful navigation, the document language, visible page heading and language control, absence of page errors, document-width containment, and axe-core WCAG 2.0 A/AA plus 2.1 AA rules. Six dark-theme routes in each language add 12 scans: 102 final automated accessibility scans. No rules or elements are excluded from axe. Large breadboards intentionally scroll inside their labelled keyboard-accessible region; the page itself must not overflow. Mobile primary navigation is intentionally horizontally scrollable and gives a visible explanation.

## Problems fixed

- **Tiny safety diagram text:** the old SVG scaled a 13-unit concept label down to roughly 6 screen pixels on a 390px viewport. Replaced the redundant SVG label map with responsive selectable concept cards using 14px text, wrapping, clear focus and a checkmark/step number in addition to color. The concept explanations, quizzes and normalized AC/RMS illustration remain available. Mobile AC illustration labels are enlarged and right-aligned axis captions stay within the figure.
- **Excessive keyboard tab stops:** the 1,764 breadboard hole buttons each participated in Tab navigation. Each board now has one roving tab stop; arrow keys move spatially, Home/End move within a row, Enter/Space select and Tab leaves for the other board or subsequent controls. Right/left arrows stop at row edges. Pointer selection and keyboard focus update the entry point without altering electrical topology or persisted learning data. Both language instructions explain this behavior.
- **Font-dependent missing icons:** the English environment rendered literal diagonal-arrow glyphs in journey cards/footer as missing-character squares. Lucide SVG arrows now provide the same visible cue without a font dependency; decorative icons are hidden from assistive technology.
- **Color-only waveform distinction:** input/unloaded-theory curves now use dashed purple lines while output/loaded curves remain solid green, with matching bilingual captions and accessible descriptions. Coordinate arrays and readings are unchanged; instrument regression checks assert the line styles and measurement invariance.
- **Untranslated secondary UI copy:** centralized 49 English-only labels previously left in Korean pages, including section eyebrows, workflow stages, simulated-reading labels, DMM functions and wire-method options. Standard instrument names, units, equations and the brand tagline remain shared. Removed English prefixes from two Korean-owned captions. The build gate now rejects uncatalogued English JSX text leaves and conflicting meanings for duplicate canonical sources.
- **Hydration interaction race:** one affected-test rerun exposed that a server-rendered supply slider could accept an edit before React attached handlers, then reset to its initial reading during hydration. The instrument bench now disables native controls until the client has mounted, with a localized legend and busy state. New tests hold back JavaScript, verify disabled SSR controls, release hydration, then verify a working 6 V change in both languages.
- **QA selector ambiguity:** the new meter-warning assertion initially also matched native `<output>` status elements. The test now identifies the localized measurement-warning accessible name exactly. The hydration test checks native disabled attributes/descendant inputs, and the upload test follows the translated Korean link. Responsive chart tests await ResizeObserver settling at the unchanged viewport-width limit. No application behavior was weakened to make tests pass.

## Localization and safety review

The 1,617-entry centralized catalogs retain identical keys and interpolation placeholders. The build gate checks missing/empty translations, referenced IDs and unexpected Korean fallback in English resources. Native language labels, standard instrument names/abbreviations and student-authored text intentionally retain their own spelling. No scientific equations, identifiers, settings, numerical values or storage schemas changed in this phase.

Reviewed both language versions of all six basic safety lessons, concepts, scenario choices and explanations; four instrument-safety modules and their risk/rationale scenarios; seven checklist items; and deterministic warning/result labels. Incorrect quiz alternatives are deliberately incorrect options, not operational advice. The review confirms:

- Separate 110 V and 220 V lessons; nominal categories never replace nameplate ranges or imply compatibility.
- Both categories remain hazardous. RMS is distinguished from instantaneous/peak values; lab DC output does not imply safety.
- L is a line conductor, N a neutral that can carry current and is not guaranteed safe to touch, and PE provides fault protection. Neither N nor a signal reference replaces PE. Chassis/reference isolation is not assumed.
- Input/output, probe, accessory and measurement-category ratings remain distinct. OFF does not establish absence of stored energy.
- Unknown ratings/references, damage and uncertain understanding request further information or instructor review. Checklist/quiz completion and no modeled warning never certify equipment or authorize practical work.
- No live-mains probing, outlet rewiring, protective-earth bypass or high-voltage practical procedures are introduced.

The tutor regression exercises English and Korean questions/hints on a real recorded virtual RC run, preserves student answers and response IDs across switching/reload, and checks honest offline labeling. Existing provider/schema/grounding tests cover invented measurements, unsupported specifications/references, missing context and provider/rate-limit failure. Numerical evidence remains server-recomputed; online API behavior in tests is mocked, not a successful live provider call.

## Reproduction and evidence

```sh
npm ci --cache /workspace/.npm-cache
npm run check:i18n
npm run typecheck
npm test
npm run build
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e
```

Build first and keep port 3000 free: Playwright starts/stops the production server. Omit the cache option outside the managed workspace; use Playwright-installed Chromium when a system path is unavailable. The project has no configured lint script; no lint result is claimed.

The matrix writes full-page dashboard/safety/instrument/upload captures at mobile/desktop sizes into ignored `test-results` folders and attaches them to Playwright results. Images are generated evidence, not pixel-diff baseline tests. Representative final captures are also retained under `/tmp/whylab-phase12/` for this workspace session. Consult PROGRESS.md for final executed counts and inspected images.

## Limits and next phase

Automated axe results and keyboard/browser checks do not establish full WCAG conformance. Actual NVDA/VoiceOver/TalkBack testing, zoom/assistive-technology combinations, Firefox/WebKit, real touch devices and independent bilingual university-student/editorial evaluation remain follow-ups. No custom modal dialog currently exists, so a modal focus-trap flow is not claimed. Dense scientific visualizations and the large breadboard retain explicit text alternatives/internal scrolling rather than becoming simplified fake controls.

Live OpenAI tutoring/image analysis and authentic manufacturer specification verification remain untested/unverified as previously documented. No credentials, privacy policy, quotas, model physics, safety decisions or learning storage were changed. Recommended next work: student and assistive-technology usability trials, independent bilingual scientific/safety review, then secure online-provider and deployment-readiness validation with shared quotas before enabling online features.


## Final executed results

Strict TypeScript validation, all 130 unit tests across 18 files, the 1,617-entry translation gate, production build and the complete 89-test Chromium suite passed. The 90-route matrix and 12 dark-theme visits completed 102 axe scans with zero detected violations. Both four-instrument tests additionally check all three requested widths, settings/readings/curve invariance and translated warnings. All ten representative captures under `/tmp/whylab-phase12/` were opened for visual inspection. These screenshots and test results are workspace artifacts, not committed binaries. No lint command is configured; live providers and actual assistive-technology trials remain unrun.
