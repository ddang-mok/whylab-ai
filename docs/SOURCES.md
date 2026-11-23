# Instrument knowledge source ledger

## Current evidence status

**Official document verification is blocked, not complete.** On 2026-11-23, requests to www.keysight.com, helpfiles.keysight.com, docs.keysight.com and literature.cdn.keysight.com failed at the managed proxy with CONNECT 403. This does not establish that the manufacturer's documents are unavailable publicly. Runtime policy still excluded these domains after the draft save.

The network draft now adds `www.keysight.com`, `keysight.com`, `helpfiles.keysight.com`, `docs.keysight.com`, `literature.cdn.keysight.com`; existing package-manager presets are preserved. Saving the draft did not apply/publish it. Review/save environment settings and publish the environment as required by the product, then retry actual document requests before verification.

| Internal model | Public category | Discovery locator candidate (not a verified document citation) | Items |
| --- | --- | --- | --- |
| E36312A | DC Power Supply | https://www.keysight.com/us/en/product/E36312A.html | 8 |
| DSOX1204G | Oscilloscope | https://www.keysight.com/us/en/product/DSOX1204G.html | 8 |
| 34461A | Digital Multimeter | https://www.keysight.com/us/en/product/34461A.html | 10 |
| 33512B | Function Generator | https://www.keysight.com/us/en/product/33512B.html | 7 |

These candidate paths have not been validated at the origin. They must be resolved to actual official documents after access is enabled. There are **0 verified model-specific facts and 33 pending items**. Candidate URLs, user-provided constraints and general educational explanations do not prove authentic hardware capabilities. Document titles, revisions, page/section and verification dates remain null until actually reviewed. `accessedOn` on a discovery record means the recorded access-attempt date, not successful reading.

## Registry and promotion workflow

- `src/lib/knowledge/types.ts`: model-specific feature unions, specification values and verification states.
- `sources.ts`: normalized source records, currently blocked discovery locators only.
- `registry.ts`: 33 feature records, all unverified with null numeric values and dates; includes conditions and simulation limitations.
- `verification.ts`: metadata and model-constraint gate. It checks registered evidence; it does **not** fetch or independently authenticate document content.
- `glossary.ts`: 25 general Korean educational definitions, not claims of model support.
- `/references`: public source/status filter and glossary search; each instrument detail page exposes its matching fact cards.

To verify an item:
1. Read the public official user guide, datasheet, safety manual, product specification or applicable application note; verify the exact model, options, document title and revision. A search result or HTTP 200 login/challenge page is insufficient.
2. Add a source record with the actual official HTTPS URL, document title, available revision and review/access date. Use an appropriate document kind and `reviewed` only after reading it. Do not redistribute the manual.
3. Record the fact's exact `sourceSection` (page/table/section), value and units, channel/waveform/frequency/load/options dependencies, limitations, and actual verification date. For ranges preserve all operating conditions; do not combine independent maxima or family-wide options into a model claim.
4. Change that fact's discriminated state to `verified`, retain conditions and limitations, and check `hasVerifiedEvidence`. The gate requires complete metadata, matching model, valid values and an exact locator. Human/source review remains essential.
5. Update blocked-status UI/documentation and tests as appropriate; test the actual model mapping before exposing authentic controls. General learning visuals remain labelled as simplified models.

## Non-negotiable distinctions

The DSOX1204G design policy is 1 MΩ input with **no native 50 Ω toggle**, supplied by the project requirement; official documentation verification is pending. This policy is never recorded as official evidence. The verification gate rejects 50 Ω as the scope input even with otherwise complete metadata.

The 33512B output load reference, its physical source impedance, and the oscilloscope input impedance are separate facts. Mentioning a 50 Ω load reference does not create a scope input control or establish the generator's verified source impedance. All model-specific output ranges remain pending.

No manufacturer endorsement is implied. Public primary instrument names stay generic. No real instrument or SCPI connections, safety certification, live mains procedures, or proprietary manual redistribution are included.
