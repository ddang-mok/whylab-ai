# Demo video script — exactly3:30 planned timeline

English narration with Korean translation. This is a recording plan, **not a recorded or uploaded video**. The actual reading speed must be rehearsed; use the specified screen-action pauses to meet3:30. Do not claim a word-count estimate guarantees timing.

## Recording preparation

Use the tested local production app or the authenticated exact Preview74460e0. A local demo is valid; do not imply anonymous hosting works. Use an isolated QA browser profile, no personal records/accounts, no secrets or account settings. Set English first,1440px desktop, zoom100%. Use the exact original PDFs outside Git, confirm their hashes, and show each original in a separate PDF reader because the embedded viewer was blank in controlled browsers.

Prepare real UI draft states for PDF01 and PDF02 and a separate integrated RC run. Preparation is allowed, but label resumed/prepared states. If manual typing is accelerated or waiting is cut, display an explicit speed/cut label; never make manual entry look like one-click AI extraction. Do not inject fabricated results into storage. Keep the app's offline, manual and simulated notices visible. No physical circuit construction or live mains demonstration.

## Time-coded English and Korean script

### 00:00–00:20

**Actual screen/action:** Dashboard: English selected. Show project name and lab entry.

**English:** WhyLab AI is a practice workspace for electrical and electronics students. Before using real equipment, learners should understand why a circuit behaves as it does. The goal is to connect predictions, circuit connections, simulated observations, and explanations.

**한국어:** WhyLab AI는 전기·전자 학생을 위한 연습 공간입니다. 실제 장비를 사용하기 전에 회로가 왜 그렇게 동작하는지 이해하도록, 예측·회로 연결·시뮬레이션 관찰·설명을 연결합니다.

### 00:20–00:40

**Actual screen/action:** Point to offline/manual/simulation notices. Show original PDF01 in a separate reader beside the app.

**English:** This submitted release is offline. It does not perform live AI recognition. I use the original schematic and manually review its components and nodes. The numerical results come from a deterministic circuit model, not invented AI measurements or connected hardware.

**한국어:** 이번 제출 버전은 오프라인입니다. 실시간 AI 인식을 수행하지 않습니다. 원본 회로도를 보며 소자와 노드를 수동 검토하고, 수치는 AI가 만든 측정값이나 연결된 하드웨어가 아니라 결정론적 회로 모델에서 계산합니다.

### 00:40–01:10

**Actual screen/action:** Upload unchanged PDF01. Enter or reveal the actual manual review: Vin,Vout,GND; R1,C1,source; confirm. Label accelerated typing if edited.

**English:** In the first original PDF, the resistor connects input to output, and the capacitor connects output to the common reference. I confirm one kilohm, one microfarad, a one hundred hertz sine input, and two volts peak to peak. The document states an ideal zero-ohm source and no probe loading. Manual confirmation is not independent safety approval.

**한국어:** 첫 원본 PDF에서 저항은 입력과 출력을, 커패시터는 출력과 공통 기준을 연결합니다. 1킬로옴·1마이크로패럿·100헤르츠 정현파·2Vpp를 확인합니다. 원본의 이상적 0옴 소스와 프로브 부하 없음 가정을 사용하며, 수동 확인은 안전 승인이 아닙니다.

### 01:10–01:40

**Actual screen/action:** Enter an actual prediction; run reviewed RC. Show1.693466Vpp. Open the separate integrated RC run with matching explicit settings to show actual waveform; label it a separate modeled workspace.

**English:** Before running, I predict attenuation and phase lag. The supported model returns an output near one point six nine three volts peak to peak, with gain zero point eight four seven. In the separate RC experiment, matching settings show the modeled input and output waveforms. Changing display scale does not change the physical model.

**한국어:** 실행 전 감쇠와 위상 지연을 예측합니다. 지원 모델의 출력은 약 1.693Vpp, 이득은 약 0.847입니다. 별도의 RC 실험에서 동일한 설정의 입출력 모델 파형을 보여줍니다. 표시 축척은 물리 모델 자체를 바꾸지 않습니다.

### 01:40–02:05

**Actual screen/action:** Return to reviewed PDF01; prepare/open imported board; show nodes/probes; advance actual checks, enter explanation, run.

**English:** The reviewed graph can prepare a separate breadboard practice layout. I inspect the connected nodes and virtual probes, explain my placement, and compare with the same ideal RC calculation. The board is a teaching model. It does not prove physical breadboard wiring or authentic instrument operation.

**한국어:** 검토한 그래프로 별도의 브레드보드 연습 배치를 준비합니다. 연결 노드와 가상 프로브를 확인하고 배치 이유를 설명한 뒤 같은 이상적 RC 계산과 비교합니다. 이는 교육용 모델이며 실제 배선이나 장비 동작 검증이 아닙니다.

### 02:05–02:35

**Actual screen/action:** Upload unchanged PDF02; original visible in external reader. Manually include W1 Vout→GND; confirm; show short/same-node feedback and absence of normal output.

**English:** The second original has an extra wire from output to ground. After I enter that connection, the validator detects merged nodes and a bypassed capacitor. It withholds the normal RC result instead of displaying a misleading waveform. This distinction is checked from manually reviewed topology; it is not successful AI fault recognition.

**한국어:** 두 번째 원본에는 출력과 접지를 잇는 추가 전선이 있습니다. 이를 입력하면 노드 병합과 커패시터 우회를 검출하고, 잘못된 정상 파형 대신 계산 결과를 차단합니다. 이것은 수동 검토 토폴로지의 검증이며 AI 고장 인식 성공이 아닙니다.

### 02:35–03:00

**Actual screen/action:** Memory: manually record the observed simulated output as simulation,Vpp,V; enter original note; save,reload and show notes.

**English:** Lab Memory keeps the original reading, units, source, and my own note. I label this value as simulation, not a physical measurement. Saving and reloading preserves the note. The final reliability fix restores its visibility in the detail card without rewriting the stored data.

**한국어:** 실험 기록에는 원본 값·단위·출처·작성 메모를 보존합니다. 이 값은 실측이 아닌 시뮬레이션으로 표시합니다. 저장하고 새로고침해도 메모가 남으며, 마지막 수정은 저장 데이터를 바꾸지 않고 상세 화면의 메모 표시를 복원한 것입니다.

### 03:00–03:20

**Actual screen/action:** Switch English↔Korean and390px desktop emulation; show same note/value; restore desktop. Display local test totals caption.

**English:** The interface supports Korean and English, including mobile layouts. My writing and scientific values stay unchanged when the language changes. Local checks passed two hundred three unit tests, one hundred thirty-five existing browser tests, and nine additional original-PDF and offline-API tests.

**한국어:** 한국어·영어와 모바일 레이아웃을 지원하며 언어를 바꿔도 작성문과 과학 수치는 유지됩니다. 로컬 단위 203개, 기존 브라우저 135개, 원본 PDF·오프라인 API 추가 9개 검사를 통과했습니다.

### 03:20–03:30

**Actual screen/action:** Close on limitations and source branch. Keep disclosure visible; do not show a fake video/public-source URL.

**English:** Live AI and real equipment remain unverified. Codex assisted development; disclosures explain that role. WhyLab helps learners practice explanations before real experiments.

**한국어:** 실시간 AI와 실제 장비는 미검증입니다. Codex가 개발을 도왔고 공개문에 역할을 설명했습니다. 실제 실험 전에 설명하는 연습을 돕습니다.

## Before publishing the recording

- Inspect the final exported duration:2–4min; target210seconds. Listen/read every claim against the actual clip.
- Verify the original files were unchanged; show manual input, normal modeled output and short-circuit block as separate evidence.
- Show actual UI interaction, not slides alone. Keep original/manually entered/simulated/live-unavailable labels legible.
- Owner confirms personal/team contribution and pre-event-work statements separately; none is invented in this script.
- Upload to YouTube/Vimeo only when the owner is ready, enable embedding and check playback without sign-in. The final video URL is still pending.

Evidence links: FINAL_VALIDATION.md, AI_DISCLOSURE.md, DEVELOPMENT_DISCLOSURE.md. The known inline-PDF-rendering failure, absent live inference and local-versus-remote test scope must stay in the description even if the short video cannot show every detail.
