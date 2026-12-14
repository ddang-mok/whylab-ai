# WhyLab AI engineering rules

Mission: Don't Just Measure. Understand Why. Teach prediction, observation, explanation, investigation, and reflection; do not simply supply answers.

- Maintain equivalent Korean (ko) and English (en) UI, safety content, accessibility labels and tutoring. Keep English code, identifiers and API contracts. Use the centralized message resources and docs/I18N.md workflow; run npm run check:i18n. Never translate student-written content, storage keys, equations, units or scientific values. Language switching must preserve current routes and all learning records.
- Stack: Next.js App Router, React, strict TypeScript, Tailwind CSS, Recharts, Lucide, Vitest, Playwright, server-side OpenAI.
- Preserve existing features and user changes. Inspect before editing. Never commit keys, private documents, generated builds, or dependency directories.
- Separate deterministic physical models, visualization, and AI tutoring. Never ask an LLM to generate measurements. State units, model validity, and simplified assumptions.
- Public instrument names: DC Power Supply, Oscilloscope, Digital Multimeter, Function Generator. Internal references: Keysight E36312A, DSOX1204G, 34461A, 33512B. Verify specifications against official technical documents before implementing hardware-specific behavior. Maintain attribution; do not imply manufacturer endorsement. Unsupported controls must not be presented as authentic capabilities.
- Teach 110 V and 220 V concepts separately before L, N, PE, chassis/signal grounds, equipment input ratings, measurement safety, and instrument protection. These labels are educational categories, never replacements for nameplate ratings.
- Never certify actual equipment as safe, provide live mains wiring instructions, or recommend bypassing PE.
- MVP has no real instrument connections or SCPI control.
- Learning sequence: Safety Fundamentals → Circuit Understanding → Breadboard Practice → Instrument Configuration → Virtual Experiment → Result Analysis → AI Reflection → Learning Report. Preserve existing completion IDs and honest progress counts.
- Keep provider credentials on the server. Online tutoring/image analysis must remain disabled until authentication, limits, privacy review and safety evaluation are ready; never enable credentials as part of routine setup. Online mode must fail closed unless the reviewed single-process deployment is explicitly enabled while quotas are process-local. Do not configure external deployment integrations; use GitHub and local development unless the owner requests otherwise. Offline practice must be explicitly labelled.
- Each cloud task is isolated; use the existing checkout. Do not create worktrees unless requested.
- Use npm ci with the lockfile; on this cloud machine use --cache /workspace/.npm-cache. Run npm run lint, npm test, npm run typecheck, npm run build, and npm run test:e2e for relevant changes. Never describe skipped checks as passed.
- Maintain the implemented teaching MVP. Never claim authentic hardware profiles, pending source verification, live provider smoke validation or deployment is complete without evidence. Reports must retain source identity, original student writing and per-response online/offline provenance; never auto-link separate runs or invent missing reflections/feedback.
- Report modelRevision teaching-v1 identifies current deterministic calculations. Version/migrate deliberately before changing scientific interpretation of archived report configurations; preserve older learning namespaces.

## Student-first interaction principles
- One primary task per learning step.
- Show essential information first.
- Reveal advanced details on demand.
- Keep safety warnings and critical uncertainty visible.
- Design for university students, not children.
- Maintain Korean/English parity.
- Never confuse AI inference with verified facts.

Product priority: education through 3D virtual lab and seat-based instrument digital twins; laboratory management supports learning, not the reverse. Preserve measured, simulated and synthetic provenance. No barcode feature.
