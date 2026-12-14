<!-- Current development is GitHub/local only. Deployment references below are historical evidence, not active instructions. Retired deployment URLs have been removed. -->

## Current submission update — 2026-11-28

The owner authorized submission preparation and an optional Preview deployment. Application commit74460e0 is pushed and its exact Vercel deployment is Ready. Authenticated note/save/locale smoke checks passed; anonymous access is authentication-blocked. Original PDF01/02 are now available and9 original-input/offline-API checks passed locally. Inline PDF display failed in controlled browser captures; live AI remains BLOCKED. Public repository visibility, participant facts, final video and Devpost posting remain pending. See [current readiness](docs/SUBMISSION_READINESS.md) and [validation](docs/FINAL_VALIDATION.md). Earlier statements below are preserved historical records, not the current task scope or a rollback of owner authorization.

---

# WhyLab AI — 새 Codex Cloud 작업 인수인계

작성일: **2026-11-27, Asia/Seoul**. 목표는 **이미 배포된 오프라인 Preview의 실제 원격 기능 검증**입니다. 새로운 배포·프로덕션 전환·공개 AI 활성화·main 병합을 하지 마세요.

## 1. 새 작업에서 선택할 저장소와 브랜치

- Repository: **`ddang-mok/whylab-ai`**
- **새 작업에서 선택할 브랜치: `chore/cloud-handover-20261127`**
- 기존 배포 기능 브랜치: `feat/phase16-19-real-world-readiness-20261126`
- 배포 기준 전체 SHA: **`8ec78c3927488b0fa04faa29a18c9b2523e802c8`**
- Phase16–19 구현 커밋: `a33ab9130b50fe7a7c4db632b9c20845bebc948a` — 배포 기준 SHA의 조상임을 실제 Git으로 확인했습니다.

이번 시작 시 `git ls-remote origin refs/heads/feat/phase16-19-real-world-readiness-20261126`가 정확히`8ec78c3927488b0fa04faa29a18c9b2523e802c8`을 반환했습니다. **앱 구현은 GitHub에 Push되어 있습니다.** `main`의 원격 HEAD는 초기 커밋`2a6d4b656a960e41142fdf1a4253ba7b41dfc890`이므로 main을 최신 앱으로 착각하지 마세요.

새 인수인계 브랜치는 배포 기준 SHA에서 분기해, 남아 있던 `PROGRESS.md`·`docs/REAL_WORLD_READINESS.md` 변경과 이 문서를 보존합니다. **앱 코드·과학 모델·테스트·의존성·저장소 계약·Vercel 설정은 배포 커밋과 같습니다.** 별도 Vercel 배포 명령은 실행하지 않으며, 검증 대상은 기존 Preview URL과 보고된 배포 커밋 그대로입니다. Git 연동 서비스의 자동 동작/CI는 별도로 관찰하지 않았습니다.

문서 자신의 커밋 SHA는 하드코딩하지 않습니다. 새 작업에서 `git rev-parse HEAD`와 다음 명령의 SHA가 일치하는지 확인하세요. 최종 커밋/Push 결과는 이 작업의 최종 응답에서도 보고합니다.

```sh
git status --short --branch
git rev-parse HEAD
git ls-remote origin refs/heads/chore/cloud-handover-20261127
```

GitHub 문서 위치: <https://github.com/ddang-mok/whylab-ai/blob/chore/cloud-handover-20261127/HANDOVER.md>

## 2. 기존 Vercel Preview — 재배포하지 말 것

| 항목 | 값 / 근거 |
| --- | --- |
| Team / Project | **MOKSTUDIO / whylab-ai** |
| Dashboard | <[retired deployment URL]> |
| Preview URL | **<[retired deployment URL]>** |
| Environment / Status | **Preview / Ready — 사용자 제공 정보** |
| 배포 브랜치 / 커밋 | 사용자 제공: `feat/phase16-19-real-world-readiness-20261126` / `8ec78c3` |
| 독립적인 원격 기능 PASS | **아직 없음 — 현재 클라우드 네트워크에서 차단됨** |

Ready는 배포 제어면의 사용자 보고이며, 홈페이지·언어·회로·저장·API 동작의 원격 PASS를 의미하지 않습니다. 공개 URL 검증에 `VERCEL_TOKEN`이나 Vercel 프로젝트 연결을 선행 조건으로 요구하지 마세요. 온라인 AI는 의도적으로 꺼 둔 상태입니다.

## 3. 완료된 구현 — GitHub 소스에 포함됨

현재 소스의 레지스트리, 라우트, 회로 전달/측정 기록 계약과 관련 테스트를 확인했습니다. 아래는 **구현 및 과거 로컬 검증 완료 범위**이며, 이번 원격 웹사이트 검사 PASS 목록은 아닙니다.

| 영역 | 구현된 내용 / 주요 위치 |
| --- | --- |
| 기본 학습 UI | 홈·대시보드·안전·계측기·가상 실험·문제 탐구·성찰·보고서. 실험 중심 진입, 자유로운 안내 수준 선택, 단계별 안내와 고급 설정 펼침. `src/components`, `src/lib/learning` |
| 한·영/사용성 | next-intl 중앙 메시지, 언어 선택·새로고침·사용자 작성문·수치 보존, 테마와 반응형/키보드 지원. `src/lib/i18n`, `src/i18n` |
| 안전교육 | 별도110V/220V 개념, L/N/PE, 장비별 안전 시나리오와 pre-lab 체크. 결정론적 경고이며 실물 안전 승인 아님. `src/lib/safety*`, `/safety` |
| 가상 계측기 | DC Power Supply·Oscilloscope·Digital Multimeter·Function Generator의 교육용 제어와 시뮬레이션 표시. 실제 계측기 연결/SCPI 없음. `src/components/virtual-instruments.tsx`, `src/lib/virtual-instruments` |
| 물리 실험/탐구 | RC 저역통과·DC 옴의 법칙/CV·CC, 소스/부하·프로브·취득/표시 분리, 측정 오류 조사. `src/lib/experiments`, `src/lib/simulation`, `src/lib/investigations` |
| Breadboard Tutor | 노드 하이라이트, 소자/점퍼/가상 프로브, 단계별 조립, 연결·동일 노드·단락·열림 등 결정론적 검사. `src/lib/breadboard`, `src/components/breadboard-tutor.tsx` |
| Pre-Lab/Phase16 | PDF·이미지 원본 보기, 수동 노드/값/소스 수정·확인, 파일 SHA/그래프 리비전, 불확실성 표시, 정상 지원 RC만 계산·분리된 보드로 전달, 변경 시 오래된 결과 무효화. `src/lib/circuit-import`, `/prelab` |
| My Lab Memory/Phase17 | 장비별 로컬 기록, 원본 값/실제·시뮬레이션·합성 등 출처·단위/기능·조건/기준 구분, JSON 병합/내보내기/삭제/복구, 동시 덮어쓰기 방지, 제한적인 통계/추정. `src/lib/memory`, `/memory` |
| 성찰/보고서 | 실험 문맥에 근거한 오프라인 질문, 사용자 작성문 보존, 원본 출처와 연결된 측정 기록 성찰. 서버 AI 어댑터/엄격한 계약은 구현되어 있으나 실제 서비스 호출은 별도 미검증. `/reflection/tutor`, `/reflection/memory`, `/reports` |
| Phase18–19 | 독립 수학/통계 검증과 경계 결함 수정, 기존 기능 회귀 QA, 주요 작업 우선·선택적 설명·가독성/모바일 개선. `src/lib/audit`, `tests/e2e`, 상세 문서 참조 |

자세한 구현/검증 기록: [단계 요약](docs/PHASE_16_19_SUMMARY.md), [통합 QA](docs/FINAL_INTEGRATION_QA.md), [회로 가져오기](docs/CIRCUIT_IMPORT_PIPELINE.md), [측정 기억](docs/MY_LAB_MEMORY.md), [최종 UX](docs/STUDENT_FIRST_FINAL_UX.md).

## 4. 미완료·미검증·지원 한계

| 항목 | 상태 / 경계 |
| --- | --- |
| 실제 원격 Preview UI/API/로그 | **BLOCKED / NOT TESTED**. 아래 네트워크 버전 차이를 해결한 뒤 기존 URL에서 검증 필요. |
| 실제 AI 비전 호출/자동 연결 추론 정확도 | **BLOCKED**. 인증된 실제 공급자 추론 성공 증거 없음. 수동 입력/모의 응답은 실제 이미지 인식이 아님. 현재 오프라인 MVP 검증에는 필요하지 않음. |
| 공개/서버리스 온라인 AI | **BLOCKED**. 공유 원자적 요청 제한/예산, 배포 인증·개인정보·안전·실제 공급자 검증 필요. Vercel 안전 게이트 유지. |
| 실제 물리 측정 검증 | **REAL DATA REQUIRED**. 승인된 작업자의 원본 Vin/Vout·시간·장비 ID·소스/프로브/조건 자료 없음. 합성값·이론값을 실측으로 대체하지 않음. |
| 임의 고장 회로의 수치 파형 | 미지원. W1 등 잘못된 연결은 정상 RC 결과를 차단하며 고장 파형을 만들어내지 않음. |
| 제조사별 진짜 장비 사양 | 기존33개 모델별 사실은 미검증. UI는 generic teaching profile이며 제조사 정품 기능/인증/보증으로 설명하지 않음. |
| 측정 기록을 직접 문맥으로 쓰는 실시간 AI | 미구현. Memory 성찰은 명시적인 오프라인 경로. |
| 실제 학생 참여 사용성·실물 기기/보조기술 시험 | 수행하지 않음. 자동 접근성 검사/뷰포트 시험을 사람 대상 시험이나 인증으로 주장하지 않음. |

## 5. 검증 결과와 증거 수준

| 검증 | 기록된 결과 / 시점·한계 |
| --- | --- |
| 과거 전체 로컬 gate | **TypeScript·ESLint·번역2,043개·203단위 테스트/29파일·프로덕션 빌드·135Chromium 테스트 PASS**. 커밋된 이전 보고서 및 대화의 실제 실행 기록. **이번 인수인계에서 재실행한 결과 아님.** |
| 실제 PDF 로컬 수동 경로 | 과거 실제 두 PDF 선택/원본 바이트·수동 정상/W1 검증 및 한·영/화면 조합 시험 기록. 자동 AI 인식 성공으로 해석하지 않음. |
| 현재 원격 접속 | 실제 홈페이지와 세션 API 요청이 **curl56 / 프록시CONNECT403 / 최종HTTPS000**. Vercel/앱403이나 로그인 오류, 예상 오프라인503을 관찰한 것이 아님. |
| Remote UI·언어·반응형·업로드·RC·Memory | **BLOCKED** — 앱 렌더링/인터랙션 전 연결 차단. 로컬 PASS를 원격 PASS로 바꾸지 않음. |
| GitHub Actions | 마지막 실제 조회는 `api.github.com` Forbidden. 원격 CI 결과 미확인; 로컬 테스트와 구분. |
| 이번 인수인계 검증 | 실제 원격 Git SHA·구현 커밋 조상 관계·현재 diff·문서 링크/일관성·보존/민감정보 검토·Push 후 원격 SHA 확인. 문서 작업이므로 앱 전체 테스트를 반복하지 않음. |

현재 작업공간에는 `node_modules`가 없고 이전 임시 로그/스크린샷/첨부파일 경로가 없습니다. 기존 보고서의 `/tmp/...` 경로를 새 작업에서 존재하는 증거로 간주하지 마세요. 소스/테스트 코드는 Git에 보존되어 있고 새 실행은 별도로 기록해야 합니다.

## 6. 가장 먼저 해결할 환경 문제

환경 이름은 **`whylab-ai`**입니다. 사용자는 Preview 도메인 추가와 Publish를 완료했습니다. 최신 설정은 게시 버전 끝자리`6b085ae24ee8819caed2be43b49a3db9`를 기준으로 하며 정확한 Preview 호스트를 포함합니다.

이 채팅 실행 환경은 여전히 이전 source version 끝자리`6b042a33d708819c9561b62a0af35b28`을 보고했습니다. spec/observed revision`6`, current/enforced 상태지만 추가 허용 호스트 목록은 비어 있습니다. **새 게시 설정과 현재 실행 인스턴스가 다름**이 관찰됐습니다. Publish를 또 하거나 올바른 초안을 다시 쓰라고 요청하지 마세요.

새 작업에서:

1. 최신 게시 버전의 `whylab-ai` 환경을 선택하고 저장소 브랜치로 **`chore/cloud-handover-20261127`**를 선택합니다.
2. `AGENTS.md`와 이 문서를 읽고 현재 Git 브랜치/HEAD/작업 트리를 확인합니다. `main`/`work`/초기`2a6d4b6` 체크아웃을 최종 앱으로 착각하지 마세요. 복원된 작업에 수정 파일이 있으면 보존하고 `reset --hard`, 강제 checkout, 무단 삭제를 하지 마세요. worktree는 사용자가 요청한 경우만 만듭니다.
3. `environment_status`의 현재/적용된 정책에 **`whylab-cq80f3xa6-mokstudio.vercel.app`**가 들어 있는지 확인하고, 새 연결로 다음을 요청합니다.

   ```sh
   curl -sS --max-time 25 -o /tmp/whylab-preview-home.html -w '%{http_code}\n' [retired deployment URL]
   ```

   상속 프록시/CA/TLS 검증을 유지합니다. 홈페이지 접근은 Vercel 관리 API/토큰과 별개입니다. 서비스의 실제401/로그인 리다이렉트가 나타나면 그때 정상 Preview 인증 문제로 구분하고 보호를 우회하지 마세요.
4. 접속되면 아래 원격 체크를 실행합니다. 차단되면 실제 프록시/HTTP/브라우저 증거와 해당 항목만 BLOCKED로 기록합니다.

## 7. 원격 기능 검증 순서 — 다음 작업의 본업

1. **기본/언어:** 기존 URL에서 홈·대시보드·메뉴, 한국어↔English, 같은 경로/사용자 작성문/수치/저장 상태 유지와 reload.
2. **뷰포트:**390px 모바일,768px 태블릿,1440px 데스크톱. 양 언어에서 가로 넘침·잘림·원본 PDF 보기/확대·보드 스크롤·키보드 focus를 실제로 검사하고 캡처를 직접 확인합니다.
3. **원본 PDF01/02:** 원본 보기와 명시적 수동 노드/값/소스/불확실성 검토·확인. 실제 AI 분석인 척하지 않습니다. 원본이 없으면 실제 파일 시험만 별도 BLOCKED로 둡니다.
4. **정상 RC/브레드보드:** R=1000ohm, C=1e-6F, sine100Hz/2Vpp/offset0V, 이상0ohm 소스/프로브 부하 없음에서 fc≈159.154943Hz, gain≈0.846733, Vout≈1.693466Vpp. High-Z는 명시적 QA 모델 선택이며 장비 설정을 자동 인식한 사실이 아닙니다. 확인한 값이 분리된 제안 보드로 전달되고 가상 프로브/노드와 학습 단계를 조작할 수 있어야 합니다.
5. **W1·오래된 결과:** PDF02의 W1 Vout→GND를 수동으로 확인하면 출력/기준 병합과 C 우회를 검출하고 정상 RC 결과를 차단합니다. 이미 실행한 정상 가상 그래프에 W1을 추가할 때는 counterfactual edit로 표시하고 이전 출력/열린 보드 결과를 지웁니다. 복구에는 새 검토/확인이 필요하며 고장 파형을 창작하지 않습니다.
6. **Memory:** 명확한 QA 가상 scope를 등록하고 실제 실행 화면의 시뮬레이션 Vpp를 **simulation** 출처로 저장·reload·언어 변경·filter/export합니다. 원본 값/단위/기능/메모가 유지되고 근거 없는 보정이 적용되지 않아야 합니다. 실측이 없는 상태에서 actual origin을 사용하지 마세요. 기존 학생 기록을 삭제하지 않습니다.
7. **오프라인 API/로그:** `/api/tutor/session`은 실제 응답200/`onlineAvailable:false`가 예상됩니다. 같은 앱 origin에서 빈 JSON으로 온라인 tutor/prelab POST를 점검할 경우 예상503/`ONLINE_UNAVAILABLE`은 정상 오프라인 동작입니다. 이는 기대값이며 아직 원격에서 관찰하지 않았습니다. 실제500/HTML/예외·콘솔/네트워크 오류를 별도로 남기고 토큰/쿠키를 공유하지 마세요.
8. 결과를 [실환경 보고서](docs/REAL_WORLD_READINESS.md), `PROGRESS.md`, 이 문서에 반영합니다. Ready·예상값·실제 관찰·사용자 보고·로컬 시험·원격 시험을 구분합니다.

**주의:** 현재 `playwright.config.ts`는 localhost3000과 자체 서버 시작으로 고정되어 있습니다. 임의의 `PLAYWRIGHT_BASE_URL`을 설정해도 원격 시험으로 바뀌지 않습니다. 실제 Preview 전용 URL-bound harness/설정을 검토해 실행하거나 실제 브라우저 체크를 하세요. 기존 로컬 suite를 원격 PASS로 기록하지 마세요.

## 8. 필요한 입력과 이전 로컬 파일의 한계

원본 PDF는 private upload여서 Git에 넣지 않았으며, 현재 새 작업공간에도 없습니다. 새 작업에서 승인된 원본을 다시 제공받거나 접근 가능한 승인 저장 위치를 사용하세요. 파일 내용/측정을 만들어 대체하지 마세요.

| 파일 | 이전 실제 원본 SHA256 |
| --- | --- |
| `WhyLab_RC_Schematic_01.pdf` | `72798ac32b1d27376e47c7d6b09b9731941658823a8b61b81355920145a54781` |
| `WhyLab_RC_Schematic_02.pdf` | `84b77f1b3235835320f3e59b1e7472e1d374c5aca2cc248641026cf11eb0a84b` |

이전 환경 재연결 후 코드가 초기`work/2a6d4b6`로 보였으나 원격에 Push된 전체 앱`8ec78c3`은 복구했습니다. 당시 **미커밋**이었던 `docs/READINESS_BLOCKERS.md`, `docs/PHYSICAL_MEASUREMENT_IMPORT.md`, `docs/VERCEL_PREVIEW_VALIDATION.md`, `docs/templates/RC_PHYSICAL_MEASUREMENTS.*` 및 임시 캡처/로그는 현재 checkout에 없으며 **원본 복원/Push 완료라고 주장하지 않습니다**. 필요한 핵심 상태/절차는 이 문서와 복구 후 갱신한 실환경 보고서에 다시 담았습니다. 현재 실제로 남은 문서 diff만 별도 브랜치에 보존합니다. 이전 환경 로컬 ZIP·경로만을 새 작업의 유일한 인수인계 수단으로 쓰지 마세요.

실측 데이터는 별도 후속 과제입니다. 실제 장비 ID/model, 측정 시간/timezone, 소스/부하·프로브/채널·측정 지점, 원본 Vin/Vout와 provenance가 필요합니다. 실제 자료가 없으면 **REAL DATA REQUIRED**를 유지하고 이론 일치/차이를 자동 교정이나 안전 인증으로 바꾸지 않습니다.

## 9. 로컬 회귀가 필요할 때만

Node24/npm11, `npm ci --cache /workspace/.npm-cache`. 필요하면 기존 스크립트 `typecheck`, `lint`, `check:i18n`, `test`, `build`를 실행하고 실제 종료값을 기록합니다. 브라우저 suite는 빌드 후 포트3000이 비어 있어야 합니다. 시스템 Chromium이 있으면:

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e -- --workers=2
```

없으면 지원되는 Playwright Chromium 설치부터 확인합니다. 로컬 실행은 원격 웹사이트 검증을 대신하지 않습니다. `.env.example`은 키 없이 offline 기본값이며, 비밀값은 절대 Git/보고서/스크린샷에 남기지 않습니다.

## 10. 유지할 필수 원칙

- 결정론적 계산과 UI/취득/AI를 분리하고 수치·측정·사양·학생 문장을 창작하지 않습니다.
- `VERCEL=1`이면 process-local quota 때문에 `onlineConfigured()`가 false인 보호를 유지합니다. 이를 unset/spoof하지 마세요. 공개 온라인 AI는 별도 공유 한도·인증·개인정보·안전 검증 전까지 금지합니다.
- 한국어/영어·학습/기록 저장 계약·원본 학생 작성문과 수치·단위·출처를 보존합니다.
- 실물 mains 지침, PE 우회, 실제 기기 안전 승인, 실제 장비 연결/SCPI를 제공하지 않습니다.
- 새 배포/프로덕션/main 병합/도메인 변경은 현재 작업 범위가 아닙니다. 기존 오프라인 Preview 검증과 확인된 결함 수리에 집중합니다.

## 2026-11-28 actual Preview validation and local correction

This entry supersedes the earlier all-BLOCKED Preview snapshot only for the checks listed here. The active executor is local Windows, not a verified latest-published whylab-ai Cloud instance. The saved Cloud configuration is ready/runnable; runtime source version/policy and Cloud network access remain unverified.

- Existing Preview authenticated in the in-app browser. No redeployment, push, main merge, authentication weakening or online AI activation.
- Remote PASS within tested scope: ko/en switching and RC route/result preservation; RC prediction/configuration/run/reload; R=1000 ohm, C=1e-6 F, 100 Hz, 2 Vpp, zero-ohm source/nonloading model produced gain 0.846733, phase -32.1419 degrees and output 1.693466 Vpp. These are simulated values.
- Remote breadboard PASS: node assignment, same-node error feedback, normal R/C/source/probe assembly, modeled RC results, cutoff gain 0.707107 and phase -45.0000 degrees; counterfactual output-ground jumper removed stale results and disabled normal calculation. The QA jumper was removed afterward.
- Remote QA PDF selection/manual workflow PASS: generated QA_RC_FIXTURE.pdf (not original PDF01/02), file metadata and original link, explicit manual topology/source review, confirmation, deterministic RC run and prepared board link. A counterfactual W1 edit invalidated confirmation/results and blocked normal RC. Normal graph restored. Suggested board link creation was checked; imported board navigation/completion was not checked remotely.
- PDF limitations: embedded PDF viewer was blank in this in-app browser. Rendering success is not claimed. Original student PDFs were not available or tested. Actual AI inference BLOCKED: UI states automatic analysis unavailable, and actual session GET document displayed {"onlineAvailable":false}. No provider request or POST status was verified remotely, and no credentials were enabled.
- Remote memory PASS for save/reload/locale/filter/export: QA virtual scope, Vpp=1.693466 V, origin=simulation, no characterized reference/correction. Exported JSON contains the authored bilingual observation notes unchanged. No real measurement was fabricated or existing student record deleted.
- Remote FAIL: saved observation notes were absent from the selected-record details and offline reflection views despite appearing in exported JSON. Minimal local correction displays the selected record's notes in the memory detail card using existing localized mem_notes label, escaped React text, preserved whitespace and wrapping. Storage schema, values, units and user wording unchanged. Reflection UI was not changed.
- Remote responsive checks: 390px Korean RC screenshot and RC scrollWidth 375 <= viewport390; English memory scroll widths 375/753/1425 at 390/768/1440. Korean/English desktop/mobile screenshots inspected in tool traces. These are limited layout checks, not comprehensive accessibility/device certification.
- Remote smoke routes opened with expected headings and no detected error-page text: /dashboard, /safety, /instruments, /lab, /reflection, /reports and /memory. This is not a full remote functional regression.
- Source provenance: 229 files retrieved from dc9cb8a08007fc67321c907abb77cb331002c733 and each exact Git blob SHA verified before editing. Original main and remote branches untouched; local source snapshot has no Git checkout metadata. Review patch against this handover commit.
- Local checks: npm11.6.2 ci using unchanged lockfile PASS (261 packages); i18n2043 PASS; ESLint exit 0; TypeScript exit 0; Vitest203 tests/29 files PASS. Default Turbopack build FAIL in local Windows both inside/outside sandbox (CSS child process exited before connection); webpack build first hit sandbox EPERM, then npm run build -- --webpack outside sandbox PASS. Build command/configuration and dependency versions were not modified.
- Direct local UI verification: imported the exported QA-only record through the application's JSON import control. The selected detail card displayed the original bilingual notes with the localized heading. A subsequent screenshot/language-click attempt hit a browser-control deadline, so that attempted capture is not claimed as successful.
- Local full Playwright suite using installed Chrome and production webpack build: PASS; expected=135, unexpected=0, skipped=0, flaky=0, exit=0. Includes ko/en notes visibility assertions after save and after language switch/reload. This local suite does not establish remote AI/provider, original PDF or Cloud results.
- Fix is LOCAL ONLY. Existing Preview continues serving its previous code and still needs a separately authorized deployment to include the note display correction. No automatic deploy was triggered.

Next: review/apply the packaged patch; retry the default build in the requested Cloud environment; supply authorized original PDFs and verify PDF rendering with a supported viewer. Online AI remains disabled under existing release gates. Full remote regression and actual AI recognition remain BLOCKED.

## 2026-11-28 submission preparation — owner-authorized scope update
The owner requested preservation to GitHub, submission preparation and an optional Vercel Preview deployment. Earlier instructions in this historical document prohibiting a new deployment described the prior verification-only task. Application fix74460e0 is now preserved in submission/offline-mvp-20261128; the exact Vercel Preview is Ready and authenticated smoke checked. Anonymous access remains blocked. Original PDF01/02 now supplied and9 explicit-original/offline-API checks passed. See docs/SUBMISSION_READINESS.md and docs/FINAL_VALIDATION.md for current PASS/FAIL/BLOCKED/NOT TESTED. Public visibility and video publication are not complete. The owner deferred eligibility/roster/pre-event-work facts; do not invent them. Live AI and actual measurements remain unverified.
