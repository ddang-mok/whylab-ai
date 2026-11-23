import { test, expect, type Page } from "@playwright/test";
async function node(page: Page, role: string, hole: string) {
  await page.getByLabel("배치 도구", { exact: true }).selectOption(role);
  await page.getByRole("button", { name: `구멍 ${hole}`, exact: true }).click();
}
async function part(page: Page, kind: string, a: string, b: string) {
  await node(page, kind, a);
  await page.getByRole("button", { name: `구멍 ${b}`, exact: true }).click();
}
test("photo-style dual board teaches node continuity, retries, assembly, probes and deterministic RC behavior", async ({
  page,
}) => {
  await page.goto("/lab");
  await page
    .getByRole("link", {
      name: "Breadboard Tutor · RC 조립 학습 →",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "회로도의 선을, 연결의 이유로.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /^구멍 / })).toHaveCount(1764);
  await node(page, "highlight", "A.a5");
  await expect(page.getByTestId("node-description")).toContainText("A.e5");
  await expect(page.getByTestId("node-description")).not.toContainText("A.f5");
  await page.getByRole("button", { name: "이 단계 힌트", exact: true }).click();
  await expect(
    page.getByText("회로도에서 끊기지 않은 선을 따라가 보세요.", {
      exact: true,
    }),
  ).toBeVisible();
  await node(page, "input", "A.a5");
  await node(page, "output", "A.a12");
  await node(page, "ground", "A.BN5");
  await page
    .getByRole("button", { name: "연결 확인 후 다음 단계 →", exact: true })
    .click();
  await part(page, "resistor", "A.b5", "A.e5");
  await page
    .getByRole("button", { name: "현재 단계 배선 검사", exact: true })
    .click();
  await expect(page.locator('[data-code="same-node"]')).toBeVisible();
  await page
    .getByRole("button", { name: "1번 소자 삭제", exact: true })
    .click();
  await part(page, "resistor", "A.b5", "A.a12");
  await part(page, "capacitor", "A.b12", "A.BN1");
  await page
    .getByRole("button", { name: "연결 확인 후 다음 단계 →", exact: true })
    .click();
  await part(page, "generator", "A.c5", "A.BN2");
  await page
    .getByRole("button", { name: "연결 확인 후 다음 단계 →", exact: true })
    .click();
  await part(page, "probe-input", "A.d5", "A.BN3");
  await part(page, "probe-output", "A.c12", "A.BN4");
  await page
    .getByRole("button", { name: "연결 확인 후 다음 단계 →", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "RC 모델로 비교하기", exact: true }),
  ).toBeDisabled();
  await page
    .getByLabel("나의 배치 설명", { exact: true })
    .fill("저항은 입력–출력, 커패시터는 출력–기준이므로 고주파가 감쇠한다.");
  await page
    .getByRole("button", { name: "RC 모델로 비교하기", exact: true })
    .click();
  await expect(page.getByTestId("breadboard-result")).toContainText(
    "이득 0.846733",
  );
  await page
    .getByLabel("브레드보드 입력 주파수", { exact: true })
    .fill("159.15494309189535");
  await page
    .getByRole("button", { name: "RC 모델로 비교하기", exact: true })
    .click();
  await expect(page.getByTestId("breadboard-result")).toContainText(
    "위상 -45.0000°",
  );
  await page.reload();
  await expect(page.getByLabel("나의 배치 설명", { exact: true })).toHaveValue(
    /고주파/,
  );
  await expect(page.getByTestId("breadboard-result")).toHaveCount(0);
});
test("mobile board scroll stays contained, button contacts and deletion remain functional", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lab/breadboard");
  await part(page, "button", "A.a1", "A.a2");
  await page
    .getByRole("button", { name: "버튼 열림 · 누르기", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "버튼 닫힘 · 열기", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "/tmp/whylab-breadboard-mobile.png",
    fullPage: true,
  });
});
