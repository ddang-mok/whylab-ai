# WhyLab Smart Laboratory Dashboard

이 폴더는 ChatGPT Sites로 배포한 WhyLab 대시보드의 독립 실행 소스입니다. 저장소 루트의 기존 Next.js 교육 앱과 별도로 실행합니다.

공개 사이트: https://whylab-lab-20261205.smkim981007209868.chatgpt.site

## 실행

Node.js 20 이상이 필요합니다. 추가 패키지 설치나 API key는 필요하지 않습니다.

```sh
cd standalone/whylab-dashboard
npm start
```

브라우저에서 http://127.0.0.1:3003 을 여세요. npm을 쓸 수 없다면 `node preview.mjs`로 실행합니다. 종료는 Ctrl+C입니다.

## 검증

```sh
npm run build
npm test
```

npm 없이도 `node check-site.mjs`와 `node --test test.mjs monitor.test.mjs`로 같은 검증을 실행할 수 있습니다. 빌드는 파일 연결·JavaScript 문법을 확인하며, 테스트는 계산·판정·추천 조건을 확인합니다.

## 기능과 데이터

- 6개 좌석·24대 장비의 상태와 기준 차이 기록
- 동일 조건의 시간 변화, 측정 이력, 허용 기준선, 작업 전후 비교
- 자리 선택부터 실험 보고서까지 6단계 안내
- 합성 예시와 실측 구분, 원래 측정값 보존
- 브라우저별 localStorage 저장. 실제 장비 연결·자동 교정·AI 호출·공유 DB는 없습니다.

`dist/`는 직접 작성한 HTML·JavaScript·CSS 소스입니다. 생성된 빌드 파일이 아니므로 Git에 포함합니다. 기존 Sites 프로젝트 ID·배포 압축파일·개인 측정 기록은 포함하지 않았습니다. 이 폴더의 인터페이스는 현재 한국어이며, 루트 앱의 한영 기능과는 독립적입니다.

## English

This is the standalone source snapshot of the WhyLab laboratory dashboard published on ChatGPT Sites. It runs independently of the repository's existing Next.js teaching application. The dashboard interface is currently Korean; the original application's bilingual interface remains unchanged.

Requires Node.js 20+. Run `npm start` (or `node preview.mjs`) and open http://127.0.0.1:3003. No dependency installation or API key is required. Validate with `npm run build` and `npm test`, or the equivalent Node commands above.

The app records reference deviations for 24 instruments at six seats, separates measurement conditions and synthetic data, preserves original readings, and compares measurements before and after corrective actions. Browser-local data does not synchronize across devices. It does not connect to or automatically calibrate real instruments, call AI, or use a shared database.

The hand-written `dist/` directory is application source, not generated build output. Sites project bindings, archives, credentials, and personal measurement records are excluded.
