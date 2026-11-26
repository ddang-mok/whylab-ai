import { test, expect, type Page } from "@playwright/test";
import { message, translate } from "../../src/lib/i18n/translate";
async function runRC(page: Page) {
  await page.goto("/lab/experiments/rc-low-pass");
  await page
    .getByRole("button", { name: "예측 단계로 →", exact: true })
    .click();
  await page.getByLabel("예측 이득 (Vout/Vin)", { exact: true }).fill(".8");
  await page.getByLabel("예측 위상차 (°)", { exact: true }).fill("-30");
  await page
    .getByLabel("예측 근거", { exact: true })
    .fill("공칭 RC 모델로 예상했다");
  await page
    .getByRole("button", { name: "예측 확인 후 설정하기 →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "실험 단계로 →", exact: true })
    .click();
  await page.getByRole("button", { name: "실험 실행", exact: true }).click();
}
test("missing real context never creates a fake experiment or AI session", async ({
  page,
  request,
}) => {
  await page.goto("/reflection/tutor");
  await expect(page.getByTestId("tutor-mode")).toContainText(
    "오프라인 연습 · 실제 AI 응답 아님",
  );
  await expect(
    page.getByText("실행한 실험이나 조사 기록이 없습니다.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "이 기록으로 새 튜터 세션", exact: true }),
  ).toHaveCount(0);
  expect((await request.get("/api/tutor/session")).status()).toBe(200);
  expect(
    (
      await request.post("/api/tutor", {
        data: { context: null },
        headers: { Origin: "http://evil.example" },
      })
    ).status(),
  ).toBe(403);
});
test("offline Socratic dialogue uses a real RC run, detects misconceptions, progresses and persists", async ({
  page,
}) => {
  let external = 0;
  await page.route("**/api/tutor", async (route) => {
    external++;
    await route.abort();
  });
  await runRC(page);
  await page.goto("/reflection/tutor#rc-low-pass");
  await page
    .getByRole("button", { name: "이 기록으로 새 튜터 세션", exact: true })
    .click();
  await expect(
    page.getByRole("listitem").filter({ hasText: "출력 전압 읽기" }),
  ).toContainText("1.693466");
  await expect(page.locator(".tutor-question")).toHaveCount(1);
  await page
    .getByRole("button", { name: "단계별 힌트 요청", exact: true })
    .click();
  await expect(
    page.getByText(
      "관찰한 사실, 사용한 모델 가정, 자신의 해석을 따로 적어 보세요.",
      { exact: true },
    ),
  ).toBeVisible();
  await page
    .getByLabel("나의 답변", { exact: true })
    .fill("Volts/div를 바꾸면 실제 전압이 증가합니다.");
  await page
    .getByRole("button", { name: "답변하고 질문 이어가기", exact: true })
    .click();
  await expect(
    page.getByText("화면 눈금과 물리 신호를 혼동할 가능성이 있습니다.", {
      exact: false,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "다음 사고 단계 →", exact: true })
    .click();
  for (const answer of [
    "눈금과 물리 전압의 변화는 구분할 필요가 있다",
    "한 변수만 바꾸면 화면 변화와 실제 전압을 비교할 수 있다",
    "같은 회로에서 눈금만 바꾸고 Vpp가 유지되는지 확인했다",
  ]) {
    await page.getByLabel("나의 답변", { exact: true }).fill(answer);
    await page
      .getByRole("button", { name: "다음 사고 단계 →", exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "RC 저역통과 필터 · 성찰", exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("나의 답변", { exact: true })
    .fill(
      "표시와 물리량을 구분하게 되었고 실제 장비의 한계는 아직 확인이 필요하다",
    );
  await page
    .getByRole("button", { name: "답변하고 질문 이어가기", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByText(
      "표시와 물리량을 구분하게 되었고 실제 장비의 한계는 아직 확인이 필요하다",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByText("고정된 연습 안내이며 AI 평가가 아닙니다.", { exact: true }),
  ).toBeVisible();
  expect(external).toBe(0);
  await page
    .getByRole("button", { name: "선택한 튜터 기록 삭제", exact: true })
    .click();
  await expect(page.locator(".tutor-dialog")).toHaveCount(0);
});
for (const locale of ["ko", "en"] as const)
  for (const status of [429, 503])
    test(`${locale}: consent and failure ${status} preserve localized offline fallback`, async ({
      page,
    }) => {
      const t = (text: string) => translate(text, locale);
      await runRC(page);
      await page.route("**/api/tutor/session", async (route) =>
        route.request().method() === "GET"
          ? route.fulfill({ json: { onlineAvailable: true } })
          : route.fulfill({ json: { csrf: "test-only-csrf" } }),
      );
      await page.route("**/api/tutor", async (route) => {
        expect(route.request().postDataJSON().locale).toBe(locale);
        await route.fulfill({
          status,
          json: { error: "PROVIDER_UNAVAILABLE" },
        });
      });
      await page.goto("/reflection/tutor");
      if (locale === "en") {
        await page
          .getByRole("button", { name: "English", exact: true })
          .click();
        await expect(page.locator("html")).toHaveAttribute("lang", "en");
      }
      await page
        .getByRole("button", {
          name: t("이 기록으로 새 튜터 세션"),
          exact: true,
        })
        .click();
      await page
        .getByLabel(t("학습 계정"), { exact: true })
        .fill("test-learner");
      await page
        .getByLabel(t("학습 계정 비밀번호"), { exact: true })
        .fill("not-a-real-password-test");
      const login = page.getByRole("button", {
        name: t("인증하고 온라인 모드 선택"),
        exact: true,
      });
      await expect(login).toBeDisabled();
      await page
        .getByLabel(
          t(
            "선택한 실험 조건·예측·가설·대화가 외부 OpenAI API로 전송됨을 이해하고 동의합니다.",
          ),
          { exact: true },
        )
        .check();
      await login.click();
      await expect(page.getByTestId("tutor-mode")).toContainText(
        message("m0743", locale),
      );
      const original = "예측과 관찰의 차이를 확인하고 싶다";
      await page.getByLabel(t("나의 답변"), { exact: true }).fill(original);
      await page
        .getByRole("button", { name: t("답변하고 질문 이어가기"), exact: true })
        .click();
      await expect(page.getByTestId("tutor-mode")).toContainText(
        message("m0744", locale),
      );
      await expect(page.locator(".tutor-question").last()).toContainText(
        message("m0766", locale),
      );
      const alert = page.getByRole("alert", {
        name: t("튜터 안내"),
        exact: true,
      });
      await expect(alert).toContainText(
        message(status === 429 ? "m0736" : "m0737", locale),
      );
      await expect(page.locator(".tutor-student").last()).toContainText(
        original,
      );
      if (locale === "en")
        expect(await alert.textContent()).not.toMatch(/[가-힣]/);
    });
test("tutor responsive layout and original self-reflection notes remain accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await runRC(page);
  await page.goto("/reflection");
  await page
    .getByRole("link", { name: "실험 기록으로 튜터 시작하기 →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "이 기록으로 새 튜터 세션", exact: true })
    .click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "/tmp/whylab-tutor-mobile.png",
    fullPage: true,
  });
});

test("restoring corrupt archives preserves valid sessions and leaves original storage untouched", async ({
  page,
}) => {
  await runRC(page);
  await page.goto("/reflection/tutor");
  await page
    .getByRole("button", { name: "이 기록으로 새 튜터 세션", exact: true })
    .click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("whylab.tutor.v1") || "[]").length,
      ),
    )
    .toBe(1);
  const raw = await page.evaluate(() => {
    const sessions = JSON.parse(localStorage.getItem("whylab.tutor.v1")!);
    const raw = JSON.stringify([null, ...sessions]);
    localStorage.setItem("whylab.tutor.v1", raw);
    return raw;
  });
  await page.reload();
  await expect(page.locator(".tutor-question")).toHaveCount(1);
  await expect(page.getByRole("alert", { name: "튜터 안내" })).toContainText(
    "정상 기록은 복원",
  );
  expect(
    await page.evaluate(() => localStorage.getItem("whylab.tutor.v1")),
  ).toBe(raw);
});
