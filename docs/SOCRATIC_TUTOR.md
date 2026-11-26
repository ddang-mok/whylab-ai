# Socratic reflection tutor

## Current operating state

`/reflection/tutor` connects to real local experiment run snapshots and investigation histories. Offline practice is fully usable without credentials and is prominently labelled **오프라인 연습 · 실제 AI 응답 아님**. Online integration is implemented but an actual OpenAI request has not been verified in this environment because API/authentication credentials are unset. Provider/security tests use explicit mocks; they are not evidence of a successful live provider connection.

The prior self-reflection notebook remains at `/reflection`. Integrated experiment reflection and investigation pages link directly to the tutor. The source selector only offers actual validated records; missing context prompts the learner to run an experiment, never creates fictional measurements or sessions.

## Learning method and output contract

Five stages: observation → interpretation → hypothesis → verification → reflection. Each response asks one focused question in the selected Korean or English language. Learners can answer, request successive hints or explicitly advance after answering the current stage. Feedback covers observation, theory, hypothesis, evidence and reflection using descriptive coaching prompts, not scores or academic grades. Unanswered areas remain pending. Simple misconception detection is explicitly phrased as a possibility and handles common negations; it is not a general scientific proof-checker.

**Deliberate generation constraint:** online OpenAI chooses question, hint, misconception and formative-feedback identifiers from curated bilingual Korean/English banks. It cannot return arbitrary prose, new numeric values, operating instructions, unsupported specifications or finished reports. Strict structured output plus post-validation verifies stage, hint sequence, evidence IDs and reference IDs. This is a constrained Socratic selector, not unrestricted generative chat or a report-writing service. Offline uses the same bank deterministically and always records its provenance separately.

Numerical cards are rendered from deterministic context facts, never from AI text. Model-supplied evidence/reference IDs must exist in the current server-built context. Unknown measurements, unsupported specification/reference IDs, extra output properties and invalid provider output are rejected. No raw rejected output or provider error detail is shown to students.

## Actual experiment context

The browser supplies a typed source snapshot, not theoretical/measurement values:
- RC/DC: recorded configuration, prediction and self-reflection draft.
- Investigation: original/current hypotheses, prediction and up to twenty causal tests, including their reasons.

The server validates the structure and recomputes simulation values using the existing RC/DC functions. It supplies objectives, equations, instrument settings, theory/observations, assumptions, student claims (explicitly untrusted), previous answers and investigation before/after data. Only references that pass the existing official-evidence gate are supplied. Currently that list is empty because Phase 3 official document verification remains pending. No unverified model specification is promoted for tutoring.

The selected source is frozen when a tutor session starts; rerunning an experiment requires a new tutor session for the new context. Records with more than twenty investigation tests are not silently truncated or modified; use a supported representative run/record. Requests are byte-bounded, so very long source-plus-answer contexts may fall back to offline rather than being sent partially.

## Server configuration

Offline requires no settings. To enable online use, configure server-only values using ignored `.env.local` for local development or secure server environment/secret settings:

- `OPENAI_API_KEY`, or `WHYLAB_OPENAI_API_KEY` where the conventional name is reserved. The alternative takes precedence.
- `OPENAI_MODEL`: model supporting the Responses API and strict JSON-schema outputs; default `gpt-4.1-mini`.
- `TUTOR_SESSION_SECRET`: unique random signing secret of at least thirty-two characters.
- `TUTOR_USERS_JSON`: server-only mapping of provisioned pseudonymous usernames to unique strong passwords. Usernames contain three to thirty-two letters/digits/underscores/hyphens; passwords contain sixteen to one hundred twenty-eight characters; at most one hundred configured users. Default `{}` enables no accounts. Provision values securely; never commit or send real passwords or keys in chat.
- `ENABLE_AI_REFLECTION=true` only after configuring the above and reviewing the applicable deployment/privacy settings. It remains false by default.

Signing/account data must be actual server-process secrets, not outbound-only proxy placeholders. API authentication may use the platform's supported HTTPS binding to api.openai.com. No secret uses a NEXT_PUBLIC prefix or enters browser storage/provider context.

The cloud network draft adds `api.openai.com`, preserving the five previously saved Keysight domains and package-manager presets. Saving a draft does not apply/publish it. Review/save environment settings and publish as required by the product before attempting an actual provider request. No credentials were entered or runtime flags enabled by this task.

## Authentication, privacy and limits

- Same-origin POST checks, authenticated signed HttpOnly/SameSite=Strict cookies, CSRF header and explicit transmission consent.
- Cookies are Secure in production; deploy through HTTPS and preserve the correct host/origin at the trusted reverse proxy. Local offline development does not need authentication.
- Signed stateless one-hour sessions authenticate across independently loaded route modules; changing the signing secret invalidates them. Removing a configured username also rejects its sessions. Password changes alone do not revoke already-issued sessions before expiry.
- User identity comes from the authenticated configured account. Rotating cookies cannot reset its quota.
- Fixed-window limits: ten tutor requests per account/minute, twenty per address/minute, sixty globally/minute; login limited to five/address and twenty globally/minute. Identity keys are hashed and no request bodies, credentials or provider errors are logged by the application.
- Quotas use a shared process-global map with bounded entries. **This is a single-server-process MVP**; horizontal/serverless deployment needs a shared limiter and production identity/secret management rather than assuming process memory is globally enforced. A trusted proxy should enforce header/body/connection timeouts and strip untrusted forwarding headers; global/account quotas do not depend solely on the forwarded address.
- Request body streaming is bounded at sixty-four KiB for tutor requests and two KiB for login. Input/output schemas are strict. Provider timeout is fifteen seconds, automatic retries disabled; the browser also times out online tutor requests.
- The old unstructured `/api/reflection` endpoint cannot bypass this flow: disabled returns REFLECTION_DISABLED; enabling the flag retires it with USE_TUTOR_API.

Consent explains that selected experiment/claims/conversation data is sent externally. OpenAI `store:false` requests no Responses storage; provider data processing/retention policy still applies. Students should not enter sensitive identifiers. Offline sends no experiment context to OpenAI. API failures, rate limits and invalid provider output become clearly labelled offline questions; an offline fallback is never called live AI. Current mode resets to offline after reload/failure, while historical bubbles retain their own provenance.

## Persistence and tests

`whylab.tutor.v1` stores up to twenty source-frozen sessions, thirty student answers and fifty question/hint responses per session. It preserves stage, hint progression, transcript ordering, response provenance and formative prompts. Passwords, API keys and CSRF values are not stored there. Records are browser-local, not cross-device accounts or server-side conversation archives; deletion is available. Schema/context/grounding-invalid records are isolated individually so valid neighboring sessions remain available. Restore does not rewrite the archive: malformed records produce a localized warning, and the original storage is preserved until the learner adds, updates or deletes a session. Earlier learning namespaces are untouched.

Tests cover incorrect reasoning and correct negations, missing contexts, overposted measurements, structured output attacks, unsupported references/specifications, future-stage feedback, progressive hints, API/network/error/rate-limit fallback, server SDK options/schema, authentication/CSRF/expiry/tampering, per-account quota across session rotation, separately loaded authentication modules, request byte limits, actual RC session extraction, full offline dialogue, persistence/deletion, consent UI and mobile layout. All provider interactions in automated tests are mocked. The actual credentialed live-provider smoke test remains outstanding.


Phase 11 language support: optional validated request `locale` (`ko`/`en`, default `ko`) selects question/hint/feedback language and explanatory provider context. Student answers and previous responses remain unchanged; deterministic measurements, equations and grounded reference IDs are shared. English misconception detection preserves correct negations. See [localization architecture](I18N.md). Live provider tests remain mocked, and online mode still requires explicit configuration and privacy/safety readiness.


Final integration: newly captured investigation contexts can include optional student-written hypothesis/evidence/revised explanation alongside the trial snapshot. Older contexts without these fields remain valid; missing old notes are not filled from a newer investigation. Reports preserve the selected tutor context and original student text without auto-linking another run. Vercel (`VERCEL=1`) now forces online configuration unavailable while quotas are process-local, including image/PDF analysis. Offline practice and report export remain available. See DEPLOYMENT.md and REPORTS.md.

## HTTP origin boundary (quality audit)

The browser Origin is compared with the actual HTTP Host and the request URL scheme; Next.js may use its internal bind address in request.url. Malformed hosts and cross-site origins are rejected. The application does not treat X-Forwarded-Host/Proto as an allowlist. A reviewed reverse proxy must preserve the original Host and correctly convey the external scheme through trusted ingress handling; target deployment behavior still needs a smoke test. Authentication, signed session/CSRF, quotas, consent and Vercel fail-closed controls are unchanged.
