# WhyLab AI hackathon demo — 3 minutes 50 seconds

Use the reviewed commit, run a production build and open a fresh demo browser at localhost or the actual preview URL. Choose Korean (or English for international students). Keep developer tools/private credentials out of view. Do not seed localStorage with completed lessons, predictions, tutor sessions or reflections. Use actual interactions; a previous student session may be resumed only if it was genuinely completed in the UI and is identified as a prior session.

The default script uses clearly labelled **offline Socratic practice**, not live AI. Vercel deliberately disables live AI until distributed quotas and deployment/privacy/safety review exist. If a reviewed single-process host has successfully completed a real provider smoke test, explain that setup and use its authenticated/consented online mode; never substitute mocks or describe the offline selector as live AI.

| Time | Screen and real action | Korean narration |
| --- | --- | --- |
| 0:00–0:20 | Homepage, tagline and learning path | “실험 결과를 얻는 것과 왜 그런 결과가 나왔는지 설명하는 것은 다릅니다. WhyLab AI는 예측·관찰·가설·검증·성찰을 연결합니다.” |
| 0:20–0:55 | Safety Academy. Show separate 110 V and 220 V lessons, then N/PE warning. Answer one actual concept check. | “두 공칭 전압 모두 위험하며 장비 명판을 대신하지 않습니다. N은 PE의 대체물이 아닙니다. 이 완료 표시는 개념 학습 기록이며 실제 장비 안전 승인이나 실험 허가가 아닙니다.” Only show the actual number completed; do not imply the other five are completed. |
| 0:55–1:20 | Instrument Academy → Oscilloscope → virtual bench. Change Volts/div and show unchanged Vpp. | “장비 이름은 일반 명칭입니다. 이 패널은 공식 장비 재현이 아닌 교육용 모델입니다. 화면 크기는 달라져도 물리 신호는 그대로입니다. 모든 읽기는 모사 값입니다.” |
| 1:20–1:55 | RC experiment: learn, enter your own gain/phase prediction and reasoning, configure, run, analyze. | “RC 전달함수로 먼저 예상하고, 설정과 함께 결과를 비교합니다. 실제 실험실 측정값이 아닌 결정적 시뮬레이션입니다. 부하와 프로브 조건도 구분합니다.” Read the actual displayed numbers; do not recite a fixed value if settings changed. |
| 1:55–2:40 | Troubleshooting case-01: predict, observe, hypothesize probe configuration, inspect, change only correction ratio, run a controlled trial, write evidence/revised explanation. | “표시 전압의 차이를 회로 변화라고 바로 단정하지 않습니다. 프로브 보정만 바꿔 물리 전압과 읽기값을 분리해 비교합니다.” The hint button is optional; do not reveal the final mechanism before recording the hypothesis/trial. |
| 2:40–3:15 | Tutor: select the actual case-01 record; create a session, submit an original observation and request one hint. | “현재 화면은 오프라인 질문 연습입니다. 실제 AI 응답으로 가장하지 않습니다. 튜터는 정답 보고서를 써 주기보다 한 번에 한 질문을 던지며, 수치는 실제로 기록한 가상 실험에서 가져옵니다.” If online is actually verified and used, point to that response's online provenance rather than using this offline narration. |
| 3:15–3:50 | Reports: choose this tutor snapshot, write your own final reflection, save, review facts/safety/trial history/offline feedback, switch language, export JSON. | “원래 예측·설정·통제 실험과 내 성찰의 출처를 구분합니다. 없는 피드백이나 성찰은 만들어 넣지 않습니다. 언어를 바꿔도 학생 원문과 수치는 보존됩니다.” |

## Preparation and fallback

Practice this script once with a timer. The six full safety lessons and both complete experiment journeys are covered by automated tests; a four-minute demo shows representative interactions and must not claim a full course was completed during the demo. The report's safety count honestly reflects what was actually done. For a slow connection, use the already-built local production server and retain the offline label. If file export/storage fails, show the explicit error instead of claiming it saved. Do not show a static screenshot as a functioning control.

Do not claim authentic manufacturer controls/ranges, live device connections, SCPI, live mains guidance, actual equipment certification, independent WCAG conformance, live OpenAI validation or a published deployment unless separately verified. The final report and assumptions/references pages make these boundaries inspectable.
