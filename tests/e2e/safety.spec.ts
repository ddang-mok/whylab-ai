import { test, expect } from "@playwright/test";
import { safetyLessons } from "../../src/lib/safety";
for (const lesson of safetyLessons) {
  test(`${lesson.title}: scenario, diagram, feedback, retry, completion`, async ({
    page,
  }) => {
    await page.goto("/safety");
    await page
      .getByRole("navigation", { name: "안전 수업" })
      .getByRole("button", {
        name: new RegExp(lesson.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
      })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "전기전자 실험실 기초 안전교육",
    );
    await expect(page.getByRole("region", { name: "학습 상황" })).toContainText(
      lesson.scenario,
    );
    await expect(page.getByTestId("safety-warning")).toContainText(
      "학습 완료는 실제 장비 안전 확인·자격·실험 허가가 아닙니다",
    );
    await expect(page.getByTestId("safety-warning")).toContainText(
      "콘센트 재배선",
    );
    for (const concept of lesson.concepts) {
      await page
        .getByRole("button", { name: concept.label, exact: true })
        .click();
      await expect(page.locator("#concept-explanation")).toContainText(
        concept.description,
      );
    }
    await expect(
      page.getByRole("button", { name: "개념 확인하기" }),
    ).toBeDisabled();
    await page
      .getByLabel(lesson.options[1 - lesson.answer], { exact: true })
      .check();
    await page.getByRole("button", { name: "개념 확인하기" }).click();
    await expect(page.getByRole("status")).toContainText(
      "이번 응답은 학습 완료로 기록하지 않습니다",
    );
    await expect(page.getByRole("status")).toContainText(lesson.explanation);
    await expect(page.locator("#safety-progress")).toHaveAttribute(
      "value",
      "0",
    );
    await page.getByRole("button", { name: "다시 풀기" }).click();
    await expect(page.getByRole("status")).toHaveCount(0);
    await page
      .getByLabel(lesson.options[lesson.answer], { exact: true })
      .check();
    await page.getByRole("button", { name: "개념 확인하기" }).click();
    await expect(page.getByRole("status")).toContainText(
      "학습 완료 · 개념을 확인했습니다",
    );
    await expect(page.locator("#safety-progress")).toHaveAttribute(
      "value",
      "1",
    );
    await page.reload();
    await expect(page.locator("#safety-progress")).toHaveAttribute(
      "value",
      "1",
    );
  });
}
test("all six completions persist, prerequisite notice and old records remain distinct", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "whylab.learning.v1",
      JSON.stringify({
        version: 1,
        completedLessons: ["110v", "220v", "grounding", "protection", "prelab"],
        completedExperiments: ["ideal-dc"],
        reflections: [],
        prediction: { currentMA: "5", reason: "옴의 법칙" },
      }),
    ),
  );
  await page.goto("/safety");
  await expect(page.locator("#safety-progress")).toHaveAttribute("value", "0");
  for (const [i, lesson] of safetyLessons.entries()) {
    if (i > 0)
      await page
        .getByRole("button", { name: "다음 수업 →", exact: true })
        .click();
    await page
      .getByLabel(lesson.options[lesson.answer], { exact: true })
      .check();
    await page.getByRole("button", { name: "개념 확인하기" }).click();
  }
  await page.reload();
  await expect(page.locator("#safety-progress")).toHaveAttribute("value", "6");
  await page.goto("/dashboard");
  await expect(page.locator("progress")).toHaveAttribute("value", "7");
  await expect(page.locator("progress")).toHaveAttribute("max", "9");
  await page.goto("/instruments/oscilloscope");
  await expect(
    page.getByText("조작 학습 전 필수: 전기전자 실험실 기초 안전교육"),
  ).toBeVisible();
  await expect(
    page.getByText("6 / 6 수업 학습 완료", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText("이 기록은 실제 장비 안전 검증이나 실험 허가가 아닙니다.", {
      exact: false,
    }),
  ).toBeVisible();
});
test("mobile safety concepts are usable and warning remains visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/safety");
  await page.getByRole("button", { name: /L \/ N \/ PE와 접지/ }).click();
  await page.getByRole("button", { name: "N · 중성선", exact: true }).click();
  await expect(page.locator("#concept-explanation")).toContainText(
    "PE 대체물로 사용하지 않습니다",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "/tmp/whylab-safety-mobile.png",
    fullPage: true,
  });
});
