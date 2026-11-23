import { test, expect, type Page } from "@playwright/test";
import {
  investigationCases,
  caseById,
} from "../../src/lib/investigations/registry";
import { referenceParameters } from "../../src/lib/investigations/model";
async function begin(page: Page, id: string) {
  await page.goto(`/lab/troubleshooting/${id}`);
  await page
    .getByLabel("예상 결과", { exact: true })
    .fill("공칭 조건에서 계산한 값과 표시를 예상한다");
  await page
    .getByLabel("예상한 이유", { exact: true })
    .fill("물리량과 측정·표시를 구분해 비교한다");
  await page
    .getByRole("button", { name: "예측 기록 후 관찰하기 →", exact: true })
    .click();
}
async function hypothesize(page: Page) {
  await page
    .getByRole("button", { name: "차이 비교하기 →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "원인 가설 세우기 →", exact: true })
    .click();
  await page
    .getByLabel("현재 원인 가설", { exact: true })
    .selectOption("physical");
  await page
    .getByLabel("현재 가설의 이유", { exact: true })
    .fill("처음에는 주파수 또는 회로 연결 변화로 생각했다");
  await page
    .getByRole("button", { name: "가설 기록 후 조사하기 →", exact: true })
    .click();
}
async function writeConclusion(page: Page) {
  await page
    .getByLabel("수정 가설에 대한 증거 판단", { exact: true })
    .selectOption("supports");
  await page
    .getByLabel("근거로 사용할 시험과 관찰", { exact: true })
    .fill("한 변수만 변경했을 때 초기 값과 현재 값의 차이를 확인했다");
  await page
    .getByLabel("처음과 달라진 나의 설명", { exact: true })
    .fill("변하지 않은 물리량과 달라진 읽기를 분리해 설명한다");
  await page
    .getByRole("button", { name: "근거와 성찰 기록하기", exact: true })
    .click();
}
for (const s of investigationCases) {
  test(`${s.id}: six stages, controlled evidence, incorrect reasoning, revision and resume`, async ({
    page,
  }) => {
    await page.goto(`/lab/troubleshooting/${s.id}`);
    await expect(page.getByText(s.mechanism, { exact: true })).toHaveCount(0);
    await expect(page.getByTestId(`observation-${s.primary}`)).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "6. 성찰", exact: true }),
    ).toBeDisabled();
    await begin(page, s.id);
    const initial = await page
      .getByTestId(`observation-${s.primary}`)
      .textContent();
    await hypothesize(page);
    await expect(page.getByText(s.mechanism, { exact: true })).toHaveCount(0);
    await page
      .getByRole("button", { name: "설정·부품 정보 확인", exact: true })
      .click();
    const variable = s.controls[0];
    const target = referenceParameters(s)[variable.id];
    const index = variable.values.findIndex((v) => v.value === target);
    await page
      .getByLabel("다음 시험값", { exact: true })
      .selectOption(String(index));
    await page
      .getByRole("button", { name: "한 변수 통제 실험 실행", exact: true })
      .click();
    await expect(
      page.getByRole("status", { name: "조사 기록 알림" }),
    ).toContainText("한 변수만");
    await expect(page.getByTestId(`observation-${s.primary}`)).not.toHaveText(
      initial!,
    );
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await page
      .getByRole("button", { name: "근거를 바탕으로 성찰하기 →", exact: true })
      .click();
    await writeConclusion(page);
    await expect(
      page.getByRole("status", { name: "조사 기록 알림" }),
    ).toContainText("완전히 일치하지 않습니다");
    await expect(page.getByText(s.mechanism, { exact: true })).toBeVisible();
    await page
      .getByLabel("현재 원인 가설", { exact: true })
      .selectOption(s.expected);
    await page
      .getByLabel("현재 가설의 이유", { exact: true })
      .fill("통제 변수와 물리·읽기·표시 열을 비교해 가설을 수정했다");
    await page
      .getByRole("button", { name: "근거와 성찰 기록하기", exact: true })
      .click();
    await expect(
      page.getByRole("status", { name: "조사 기록 알림" }),
    ).toContainText("모델 수치 패턴과 수정 가설이 일치");
    await page.reload();
    await expect(
      page.getByText("모델 근거와 일치", { exact: false }),
    ).toBeVisible();
    await expect(
      page.getByLabel("현재 원인 가설", { exact: true }),
    ).toHaveValue(s.expected);
    await page.getByRole("button", { name: "1. 예측", exact: true }).click();
    await expect(page.getByLabel("예상 결과", { exact: true })).toHaveValue(
      "공칭 조건에서 계산한 값과 표시를 예상한다",
    );
    await expect(page.getByLabel("예상 결과", { exact: true })).toBeDisabled();
    await page.getByRole("button", { name: "5. 조사", exact: true }).click();
    await expect(page.locator("tbody tr")).toHaveCount(1);
    await page
      .getByRole("link", { name: "← 측정 문제 조사 목록", exact: true })
      .click();
    await expect(
      page
        .getByRole("link")
        .filter({
          has: page.getByRole("heading", { name: s.title, exact: true }),
        }),
    ).toContainText("근거와 일치하는 성찰 기록됨");
  });
}
test("hints reveal progressively on request and survive reload", async ({
  page,
}) => {
  const s = caseById("case-01")!;
  await begin(page, s.id);
  for (let i = 0; i < 3; i++) {
    if (i === 1) await page.reload();
    await expect(
      page.getByText(`힌트 ${i + 1}: ${s.hints[i]}`, { exact: true }),
    ).toHaveCount(0);
    await page
      .getByRole("button", { name: new RegExp(`다음 힌트 보기 \\(${i}/3\\)`) })
      .click();
    await expect(
      page.getByText(`힌트 ${i + 1}: ${s.hints[i]}`, { exact: true }),
    ).toBeVisible();
  }
  await expect(
    page.getByRole("button", { name: "다음 힌트 보기 (3/3)", exact: true }),
  ).toBeDisabled();
  await expect(page.getByText(s.mechanism, { exact: true })).toHaveCount(0);
});
test("blocked DMM results and missing metadata cannot be promoted to evidence-supported conclusions", async ({
  page,
}) => {
  await begin(page, "case-07");
  await hypothesize(page);
  await page
    .getByLabel("현재 원인 가설", { exact: true })
    .selectOption("measurement");
  await page.getByLabel("다음 시험값", { exact: true }).selectOption("2");
  await page
    .getByRole("button", { name: "한 변수 통제 실험 실행", exact: true })
    .click();
  await expect(page.getByTestId("observation-reading")).toContainText(
    "정보 부족",
  );
  await page
    .getByRole("button", { name: "근거를 바탕으로 성찰하기 →", exact: true })
    .click();
  await writeConclusion(page);
  await expect(
    page.getByRole("status", { name: "조사 기록 알림" }),
  ).toContainText("아직 근거가 부족");
  await page
    .getByRole("button", { name: "통제 실험으로 돌아가기", exact: true })
    .click();
  await page
    .getByRole("button", { name: "설정·부품 정보 확인", exact: true })
    .click();
  await page.getByLabel("다음 시험값", { exact: true }).selectOption("1");
  await page
    .getByRole("button", { name: "한 변수 통제 실험 실행", exact: true })
    .click();
  await expect(page.getByTestId("observation-reading")).toHaveText("5 V");
  await page
    .getByRole("button", { name: "근거를 바탕으로 성찰하기 →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "근거와 성찰 기록하기", exact: true })
    .click();
  await expect(
    page.getByRole("status", { name: "조사 기록 알림" }),
  ).toContainText("모델 수치 패턴과 수정 가설이 일치");
});
test("tolerance investigation changes one actual component at a time and remains usable on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lab");
  await page
    .getByRole("link", { name: "측정 오류 조사 8개 사례 열기 →", exact: true })
    .click();
  await expect(page.locator(".grid>a")).toHaveCount(8);
  await begin(page, "case-08");
  await hypothesize(page);
  await page
    .getByRole("button", { name: "설정·부품 정보 확인", exact: true })
    .click();
  await page.getByLabel("다음 시험값", { exact: true }).selectOption("1");
  await page
    .getByRole("button", { name: "한 변수 통제 실험 실행", exact: true })
    .click();
  await page.getByLabel("조사 변수", { exact: true }).selectOption("cPercent");
  await page.getByLabel("다음 시험값", { exact: true }).selectOption("1");
  await page
    .getByRole("button", { name: "한 변수 통제 실험 실행", exact: true })
    .click();
  await expect(page.getByTestId("observation-cutoff")).toHaveText(
    "159.1549 Hz",
  );
  await expect(page.locator("tbody tr")).toHaveCount(2);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "/tmp/whylab-investigation-mobile.png",
    fullPage: true,
  });
  await page.goto("/lab/troubleshooting/unknown-case");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});
