import {syntheticPdf} from "../fixtures/pdf";
import {openLegacy} from "./helpers/import-flow";
import { test, expect } from "@playwright/test";
const image = {
  name: "circuit.png",
  mimeType: "image/png",
  buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64")
};
test("offline upload never pretends to extract, asks questions and leads to RC assembly only after learner review", async ({
  page
}) => {
  let calls = 0;
  await page.route("**/api/tutor/session", r => r.fulfill({
    json: {
      onlineAvailable: false
    }
  }));
  await page.route("**/api/tutor/prelab", r => {
    calls++;
    return r.abort();
  });
  await page.goto("/prelab");
  await page.getByLabel("회로 파일", {
    exact: true
  }).setInputFiles(image);
  await openLegacy(page);
  await page.getByLabel("회로 관찰 메모", {
    exact: true
  }).fill("저항과 무극성 커패시터가 보이나 기준 노드 확인이 필요하다");
  await openLegacy(page);
  await page.getByLabel("회로 유형", {
    exact: true
  }).selectOption("rc-low-pass");
  await page.getByRole("button", {
    name: "직접 관찰 내용으로 안내 보기",
    exact: true
  }).click();
  await expect(page.getByTestId("prelab-summary")).toContainText("학생 직접 관찰 · AI 분석 아님");
  await expect(page.getByRole("heading", {
    name: "학생이 보충할 질문",
    exact: true
  })).toBeVisible();
  await expect(page.getByRole("link", {
    name: "RC 브레드보드 학습 →",
    exact: true
  })).toHaveCount(0);
  await page.getByLabel("자료와 질문을 비교했습니다.", {
    exact: false
  }).check();
  await page.getByRole("link", {
    name: "RC 브레드보드 학습 →",
    exact: true
  }).click();
  await expect(page).toHaveURL(/\/lab\/breadboard$/);
  expect(calls).toBe(0);
});
test("PDF, unsafe inputs, missing circuit, unsupported types and mobile layout are honest", async ({
  page
}) => {
  await page.setViewportSize({
    width: 390,
    height: 844
  });
  await page.goto("/prelab");
  await page.getByLabel("회로 파일", {
    exact: true
  }).setInputFiles({
    name: "circuit.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from("<svg/>")
  });
  await expect(page.getByRole("alert", {
    name: "사전 검토 안내"
  })).toContainText("지원하지 않습니다");
  await page.getByLabel("회로 파일", {
    exact: true
  }).setInputFiles({
    name: "circuit.pdf",
    mimeType: "application/pdf",
    buffer: syntheticPdf()
  });
  await expect(page.getByRole("link", {
    name: "선택한 PDF를 브라우저에서 열기 ↗",
    exact: true
  })).toBeVisible();
  await openLegacy(page);
  await page.getByLabel("회로 관찰 메모", {
    exact: true
  }).fill("220 V 전원 종류가 불명확하다");
  await page.getByRole("button", {
    name: "직접 관찰 내용으로 안내 보기",
    exact: true
  }).click();
  await expect(page.getByTestId("prelab-legacy").getByText("강사 검토 필요", {
    exact: true
  })).toBeVisible();
  await page.getByLabel("자료와 질문을 비교했습니다.", {
    exact: false
  }).check();
  await expect(page.getByRole("heading", {
    name: "6. 가상 학습으로 이어가기",
    exact: true
  })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({
    path: "/tmp/whylab-prelab-mobile.png",
    fullPage: true
  });
});
test("online upload requires consent and failed API analysis does not fabricate a result", async ({
  page
}) => {
  await page.route("**/api/tutor/session", r => r.fulfill({
    json: r.request().method() === "GET" ? {
      onlineAvailable: true
    } : {
      csrf: "test-only"
    }
  }));
  await page.route("**/api/tutor/prelab", r => r.fulfill({
    status: 502,
    json: {
      error: "ANALYSIS_UNAVAILABLE"
    }
  }));
  await page.goto("/prelab");
  await page.getByLabel("회로 파일", {
    exact: true
  }).setInputFiles(image);
  await openLegacy(page);
  await page.getByLabel("미리보기 학습 계정", {
    exact: true
  }).fill("learner");
  await page.getByLabel("미리보기 비밀번호", {
    exact: true
  }).fill("test-only-password");
  await expect(page.getByRole("button", {
    name: "미리보기 인증",
    exact: true
  })).toBeDisabled();
  await page.getByLabel("선택한 파일 전체와 메모를 외부 OpenAI API로 전송하는 데 동의합니다.", {
    exact: true
  }).check();
  await page.getByRole("button", {
    name: "미리보기 인증",
    exact: true
  }).click();
  await page.getByRole("button", {
    name: "AI로 보이는 정보 추출",
    exact: true
  }).click();
  await expect(page.getByRole("alert", {
    name: "사전 검토 안내"
  })).toContainText("추출 결과를 만들지 않았습니다");
  await expect(page.getByTestId("prelab-summary")).toHaveCount(0);
});
test("online ambiguous candidates stay unverified and unsupported circuits do not gain fake simulators", async ({
  page
}) => {
  await page.route("**/api/tutor/session", r => r.fulfill({
    json: r.request().method() === "GET" ? {
      onlineAvailable: true
    } : {
      csrf: "test-only"
    }
  }));
  await page.route("**/api/tutor/prelab", r => r.fulfill({
    json: {
      mode: "online",
      extraction: {
        circuit: "unknown",
        components: ["resistor", "capacitor"],
        visibleValues: ["1 kΩ"],
        nodes: {
          input: false,
          output: false,
          ground: false
        },
        ambiguous: true,
        highEnergyConcern: false,
        questions: ["topology", "values"]
      }
    }
  }));
  await page.goto("/prelab");
  await page.getByLabel("회로 파일", {
    exact: true
  }).setInputFiles(image);
  await openLegacy(page);
  await page.getByLabel("미리보기 학습 계정", {
    exact: true
  }).fill("learner");
  await page.getByLabel("미리보기 비밀번호", {
    exact: true
  }).fill("test-only-password");
  await page.getByLabel("선택한 파일 전체와 메모를 외부 OpenAI API로 전송하는 데 동의합니다.", {
    exact: true
  }).check();
  await page.getByRole("button", {
    name: "미리보기 인증",
    exact: true
  }).click();
  await page.getByRole("button", {
    name: "AI로 보이는 정보 추출",
    exact: true
  }).click();
  await expect(page.getByTestId("prelab-summary")).toContainText("온라인 AI 시각 추정 · 검증되지 않음");
  await expect(page.getByTestId("prelab-summary")).toContainText("입력: 미확인");
  for (const kind of ["divider", "led-resistor"]) {
    await openLegacy(page);
    await page.getByLabel("회로 유형", {
      exact: true
    }).selectOption(kind);
    await page.getByLabel("자료와 질문을 비교했습니다.", {
      exact: false
    }).check();
    await expect(page.getByText("분압기·LED 회로는 예상 동작 안내를 제공합니다. 전용 가상 시뮬레이터는 아직 구현하지 않았습니다.", {
      exact: true
    })).toBeVisible();
  }
});
