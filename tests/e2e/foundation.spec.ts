import { expect, test } from "@playwright/test";
test("Korean learning foundation and honest availability", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("오늘은 어떤 실험을 하나요?");
  await page.getByRole("link", { name: "학습 여정 살펴보기" }).click();
  await expect(page).toHaveURL(/#learning$/);
  await expect(page.locator("ol li")).toHaveCount(5);
  await page.getByTestId("home-instruments").locator(":scope > summary").click();
  await expect(page.getByRole("heading", { name: "Oscilloscope", exact: true })).toBeVisible();
  await expect(page.getByText("실제 계측기 연결 없음", { exact: false })).toBeVisible();
});
test("reflection is disabled by default without provider calls", async ({ request }) => {
  const response = await request.post("/api/reflection", { data: { observation: "예측과 관찰이 달랐어요" } });
  expect(response.status()).toBe(503);
  expect(await response.json()).toEqual({ error: "REFLECTION_DISABLED" });
});
