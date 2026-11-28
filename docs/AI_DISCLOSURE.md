# AI disclosure

Updated2026-11-28. This disclosure separates app behavior, development assistance, mocks and simulation.

| Category | Actual status | Permitted description |
|---|---|---|
| Live circuit vision / live tutor | BLOCKED | Server adapters and contracts exist; no successful live call in this validation |
| Original PDF component/node/edge interpretation | Manual | Reviewer traced original01/02; UI records manual provenance, not AI output |
| Offline reflection | Offline deterministic practice | Local question/feedback path; not a live model response |
| Provider fixtures | Mock, tests only | Schema/error/prompt-injection fixtures; not evidence of live recognition quality |
| Circuit readings and waveforms | Deterministic simulation | Physical model computes results, never an LLM-generated measurement |
| AI-assisted development | Used | Codex supported code review/correction, test execution and documentation |

## Models and services

The repository has a server-side OpenAI SDK adapter. `.env.example` names gpt-4.1-mini as an example/default configuration and permits a separate vision model. This is configuration, **not evidence that this model was called**. Exact live provider/model/request IDs/token use/accuracy/latency are unavailable; no model quality comparison has been executed for the finished application.

No actual provider credential or qualified online configuration was available. The local session endpoint returned200 with onlineAvailable:false; same-origin tutor/prelabPOSTs returned503 ONLINE_UNAVAILABLE. Vercel disables onlineConfigured when VERCEL=1; that protection was preserved. No credentials were entered to make the demo appear online, and no paid provider usage is claimed.

AI assistant inspection of PDF renders and code during development is separate from the application's vision pipeline. The original PDFs were uploaded to the offline app and manually transcribed in tests; this does not establish application AI recognition. Files were not transmitted to an OpenAI application endpoint by those browser flows.

## Specific development contribution and review evidence

Codex identified that observation notes existed in memory JSON but were absent from the selected-record detail card. It added the existing localized label and React text rendering for selected.notes, preserved original wording/storage/scientific values, and added Korean/English regression assertions after save and language-change/reload. The retained patch is application commit74460e0a086ee5ba9e6f5a9d293a5e20b67cfdc9.

Executed machine checks:2043-message locale parity, ESLint, strict TypeScript,203 unit tests,135 existing browser tests and9 further authorized-original/API tests. The default Windows Turbopack build failed; webpack and Vercel application build succeeded. Report failures as well as passes. No claim is made that a person reviewed the patch or verified every AI-created statement; **participant human review and any other AI tool history are awaiting owner confirmation**.

## Constraints and data

Provider credentials stay server-side; no NEXT_PUBLIC secret. Online use would require separately reviewed authentication, account provisioning, consent/privacy/safety and distributed budgets before serverless activation. Those are not completed release claims. Offline records remain local to the browser; user text is not translated. No private original PDF or student record is committed. Tool assistance does not establish real equipment capability, physical safety or calibration.

Before posting, the participant must review this disclosure personally and add any other AI tools/models actually used, without replacing missing live results with mock responses.
