import { expect, test } from "@playwright/test";
test("all navigation and instrument destinations work", async ({ page }) => {
  await page.goto("/dashboard");
  for (const [name, url] of [
    ["안전 아카데미", "/safety"],
    ["계측기 아카데미", "/instruments"],
    ["가상 실험실", "/lab"],
    ["AI 성찰", "/reflection"],
    ["대시보드", "/dashboard"],
  ]) {
    await page
      .getByRole("navigation", { name: "주요 메뉴" })
      .getByRole("link", { name, exact: true })
      .click();
    await expect(page).toHaveURL(url);
    await expect(page.locator("h1")).toBeVisible();
  }
  for (const [id, name] of [
    ["dc-power-supply", "DC Power Supply"],
    ["oscilloscope", "Oscilloscope"],
    ["digital-multimeter", "Digital Multimeter"],
    ["function-generator", "Function Generator"],
  ]) {
    await page.goto("/instruments");
    await page
      .getByRole("link")
      .filter({ has: page.getByRole("heading", { name, exact: true }) })
      .click();
    await expect(page).toHaveURL(`/instruments/${id}`);
    await expect(page.locator("h1")).toHaveText(name);
  }
  await page.goto("/instruments/not-real");
  await expect(page.getByText("페이지를 찾을 수 없습니다.")).toBeVisible();
});
test("only successful concept checks persist and progress survives reload", async ({
  page,
}) => {
  await page.goto("/safety");
  await page.getByLabel("전압 분류가 낮으므로 안전하다는 추측").check();
  await page.getByRole("button", { name: "개념 확인하기" }).click();
  await expect(page.getByRole("status")).toContainText("다시 생각");
  await expect(page.getByRole("button", { name: /110 V 기초/ })).toContainText(
    "미완료",
  );
  await page.getByRole("button", { name: "다시 풀기" }).click();
  await page.getByLabel("장비 명판과 공식 입력 정격").check();
  await page.getByRole("button", { name: "개념 확인하기" }).click();
  await expect(page.getByRole("button", { name: /110 V 기초/ })).toContainText(
    "학습 완료",
  );
  await page.reload();
  await expect(page.getByRole("button", { name: /110 V 기초/ })).toContainText(
    "학습 완료",
  );
  await page.goto("/dashboard");
  await expect(page.locator("progress")).toHaveAttribute("value", "1");
});
test("experiment predicts, calculates and persists its completion", async ({
  page,
}) => {
  await page.goto("/lab");
  await expect(
    page.getByRole("button", { name: "예측 후 시뮬레이션 실행" }),
  ).toBeDisabled();
  await page.getByLabel("예측 전류 (mA)").fill("4");
  await page.getByLabel("예측의 이유").fill("전압과 저항의 비를 비교한다");
  await page.getByRole("button", { name: "예측 후 시뮬레이션 실행" }).click();
  await expect(page.getByText("5.000", { exact: false })).toBeVisible();
  await expect(page.getByText("예측과 계산의 차이: 1.000 mA")).toBeVisible();
  await page.getByRole("button", { name: "실험 수행 기록하기" }).click();
  await page.reload();
  await expect(page.getByLabel("예측 전류 (mA)")).toHaveValue("4");
  await page.goto("/dashboard");
  await expect(page.locator("progress")).toHaveAttribute("value", "1");
});
test("self reflection persists without AI and can be deleted", async ({
  page,
}) => {
  await page.goto("/reflection");
  await page.getByLabel("관찰한 결과").fill("5 V에서 5 mA");
  await page.getByLabel("처음의 가설").fill("전류가 비례할 것이다");
  await page.getByLabel("근거 비교").fill("저항을 일정하게 유지했다");
  await page.getByLabel("최종 성찰").fill("다음에는 저항을 바꿔 보겠다");
  await page.getByRole("button", { name: "자기 성찰 저장하기" }).click();
  await expect(page.getByRole("status")).toContainText("저장했습니다");
  await page.reload();
  await page.locator("summary").click();
  await expect(
    page.getByText("다음에는 저항을 바꿔 보겠다", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "이 기록 삭제" }).click();
  await expect(page.getByText("저장된 세션이 없습니다.")).toBeVisible();
});
test("mobile theme, waveform controls and layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: /모드/ }).click();
  const theme = await page.locator("html").getAttribute("data-theme");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme!);
  await page.screenshot({ path: "/tmp/whylab-mobile.png", fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: "/tmp/whylab-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByTestId("home-waveform").locator(":scope > summary").click();
  await page.getByRole("slider", { name: "진폭", exact: true }).fill("4");
  await expect(page.getByRole("img", { name: /진폭 4 V/ })).toBeVisible();
  for (const route of [
    "/",
    "/dashboard",
    "/safety",
    "/instruments",
    "/lab",
    "/reflection",
  ]) {
    await page.goto(route);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});
