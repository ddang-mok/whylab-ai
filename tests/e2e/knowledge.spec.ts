import { test, expect } from "@playwright/test";
test("reference filters never present blocked sources as verified and glossary is searchable", async ({
  page,
}) => {
  await page.goto("/references");
  await expect(page.getByText("공식 검증 0 / 33")).toBeVisible();
  await expect(page.locator(".knowledge-fact")).toHaveCount(33);
  await page.getByLabel("계측기", { exact: true }).selectOption("DSOX1204G");
  await expect(page.locator(".knowledge-fact")).toHaveCount(8);
  const input = page
    .locator(".knowledge-fact")
    .filter({
      has: page.getByRole("heading", { name: "입력 임피던스", exact: true }),
    });
  await expect(input).toContainText("네이티브 50 Ω 전환을 만들지 않습니다");
  await input.locator("summary").click();
  await expect(input).toContainText("없음 · 미검증");
  await expect(input).toContainText("문서명");
  await expect(input.getByRole("link")).toHaveAttribute(
    "href",
    "https://www.keysight.com/us/en/product/DSOX1204G.html",
  );
  await page.getByLabel("검증 상태").selectOption("verified");
  await expect(page.locator(".knowledge-fact")).toHaveCount(0);
  await expect(
    page.getByText("검증 완료 사양은 공식 원문 확인 후에만 등록합니다.", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByLabel("용어 검색").fill("분해능");
  await expect(
    page
      .locator("#glossary")
      .getByRole("heading", { name: "분해능", exact: true }),
  ).toBeVisible();
  await expect(page.locator("#glossary")).toContainText(
    "정확도·불확도와 같지 않습니다",
  );
});
test("instrument evidence stays mapped to the correct public category on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/instruments/function-generator");
  await expect(page.locator("h1")).toHaveText("Function Generator");
  await expect(page.locator(".knowledge-fact")).toHaveCount(7);
  const load = page
    .locator(".knowledge-fact")
    .filter({
      has: page.getByRole("heading", { name: "출력 부하 기준", exact: true }),
    });
  await load.locator("summary").click();
  await expect(load).toContainText("33512B");
  await expect(load).toContainText(
    "오실로스코프 입력 임피던스 설정과 다른 항목",
  );
  await expect(page.getByRole("button", { name: /50.*Ω/ })).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
