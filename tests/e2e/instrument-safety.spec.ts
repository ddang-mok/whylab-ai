import { test, expect } from "@playwright/test";
import { safetyModules } from "../../src/lib/instrument-safety/modules";
import { prelabChecklist } from "../../src/lib/instrument-safety/checklist";
for (const module of safetyModules) {
  test(`${module.title}: hazards AND rationale required, explanations, retry, persistence`, async ({
    page,
  }) => {
    await page.goto("/safety/instruments");
    await page
      .getByRole("link")
      .filter({
        has: page.getByRole("heading", { name: module.title, exact: true }),
      })
      .click();
    await expect(page.locator("h1")).toHaveText(module.title);
    for (const [i, s] of module.scenarios.entries()) {
      if (i)
        await page
          .getByRole("button", { name: "다음 상황 →", exact: true })
          .click();
      await expect(page.getByText(s.situation, { exact: true })).toBeVisible();
      await expect(
        page.getByRole("button", { name: "위험과 이유 확인하기" }),
      ).toBeDisabled();
      for (const h of s.hazards.filter((h) => s.correctHazards.includes(h.id)))
        await page.getByLabel(h.label, { exact: true }).check();
      await page.getByLabel(s.reasons[1].label, { exact: true }).check();
      await page.getByRole("button", { name: "위험과 이유 확인하기" }).click();
      await expect(page.getByRole("status")).toContainText(
        "이번 응답은 학습 완료로 기록하지 않습니다",
      );
      await expect(page.getByRole("status")).toContainText(s.explanation);
      await expect(
        page.getByRole("region", { name: "모델 경고 결과" }),
      ).toContainText("실제 장비의 안전 검증이나 실험 허가가 아닙니다");
      await page.getByRole("button", { name: "다시 풀기" }).click();
      for (const h of s.hazards.filter((h) => s.correctHazards.includes(h.id)))
        await page.getByLabel(h.label, { exact: true }).check();
      await page.getByLabel(s.reasons[0].label, { exact: true }).check();
      await page.getByRole("button", { name: "위험과 이유 확인하기" }).click();
      await expect(page.getByRole("status")).toContainText(
        "학습 완료 · 위험과 이유를 확인했습니다",
      );
      await expect(page.getByRole("status")).toContainText(
        "일반 원리 해설 · 모델별 공식 근거 검증 대기",
      );
    }
    await page.reload();
    await expect(
      page.getByRole("progressbar", { name: "시나리오 학습 진행" }),
    ).toHaveAttribute("value", "2");
    await page.goto("/safety/instruments");
    await expect(
      page
        .getByRole("link")
        .filter({
          has: page.getByRole("heading", { name: module.title, exact: true }),
        }),
    ).toContainText("학습 완료 2 / 2");
  });
}
test("prelab cannot grant clearance and preserves answers and instructor questions", async ({
  page,
}) => {
  await page.goto("/safety/prelab");
  await expect(
    page.getByRole("region", { name: "모델 경고 결과" }),
  ).toContainText("추가 정보 필요");
  for (const c of prelabChecklist)
    await page
      .getByRole("group", { name: c.title, exact: true })
      .getByLabel("개념을 설명할 수 있음", { exact: true })
      .check();
  await expect(
    page.getByRole("progressbar", { name: "체크리스트 이해 진행" }),
  ).toHaveAttribute("value", "7");
  await expect(
    page.getByRole("region", { name: "모델 경고 결과" }),
  ).toContainText("추가 정보 필요");
  await expect(
    page.getByText(
      "체크 완료는 실제 장비 안전 검증·운전 가능 판정이 아닙니다.",
      { exact: false },
    ),
  ).toBeVisible();
  await page.getByLabel("내가 예상한 실험별 위험").fill("기준점이 불명확하다");
  await page
    .getByLabel("강사에게 확인할 질문")
    .fill("이 프로브의 기준점 관계가 궁금합니다");
  await expect(
    page.getByRole("region", { name: "모델 경고 결과" }),
  ).toContainText("강사 검토 필요");
  await page.reload();
  await expect(page.getByLabel("강사에게 확인할 질문")).toHaveValue(
    "이 프로브의 기준점 관계가 궁금합니다",
  );
  await expect(
    page.getByRole("progressbar", { name: "체크리스트 이해 진행" }),
  ).toHaveAttribute("value", "7");
  await page.getByLabel("강사에게 확인할 질문").fill("");
  await page
    .getByRole("group", { name: prelabChecklist[2].title, exact: true })
    .getByLabel("불확실함 · 강사에게 질문 필요")
    .check();
  await expect(
    page.getByRole("region", { name: "모델 경고 결과" }),
  ).toContainText("강사 검토 필요");
});
test("mobile routes and direct instrument entry expose the learning path", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/instruments/oscilloscope");
  await page
    .getByRole("link", { name: "계측기별 안전 시나리오 →", exact: true })
    .click();
  await expect(page).toHaveURL("/safety/instruments");
  for (const path of [
    "/safety/instruments",
    "/safety/instruments/oscilloscope",
    "/safety/prelab",
  ]) {
    await page.goto(path);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto("/safety/instruments/not-real");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
});
