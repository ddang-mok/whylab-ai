import { test, expect, type Page } from "@playwright/test";
test.use({ locale: "en-US" });
async function switchTo(page: Page, locale: "ko" | "en") {
  await page
    .getByRole("button", {
      name: locale === "ko" ? "한국어" : "English",
      exact: true,
    })
    .click();
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}
test("server-rendered language follows browser preference, explicit choice persists and current page is preserved", async ({
  page,
  request,
}) => {
  const response = await request.get("/safety", {
    headers: { "Accept-Language": "en-US,en;q=0.9" },
  });
  expect(await response.text()).toContain('<html lang="en"');
  await page.goto("/safety");
  await expect(
    page.getByRole("heading", {
      name: "Electrical and Electronics Laboratory Safety Fundamentals",
      exact: true,
    }),
  ).toBeVisible();
  await switchTo(page, "ko");
  await expect(page).toHaveURL(/\/safety$/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await switchTo(page, "en");
  await expect(page).toHaveURL(/\/safety$/);
});
test("language switching preserves unfinished student writing, saved reflections and learning storage", async ({
  page,
}) => {
  await page.goto("/reflection");
  const original = "안전 기초 · my original answer";
  await page.getByLabel("Observed result", { exact: true }).fill(original);
  await page.getByLabel("Initial hypothesis", { exact: true }).fill("전압");
  await page.getByLabel("Compare evidence", { exact: true }).fill("같은 조건");
  await page
    .getByLabel("Final reflection", { exact: true })
    .fill("No numbers were invented.");
  await switchTo(page, "ko");
  await expect(page.getByLabel("관찰한 결과", { exact: true })).toHaveValue(
    original,
  );
  await page
    .getByRole("button", { name: "자기 성찰 저장하기", exact: true })
    .click();
  const before = await page.evaluate(() =>
    localStorage.getItem("whylab.learning.v1"),
  );
  await switchTo(page, "en");
  expect(
    await page.evaluate(() => localStorage.getItem("whylab.learning.v1")),
  ).toBe(before);
  await page.locator("details summary").click();
  await expect(
    page.locator("details p").filter({ hasText: original }),
  ).toBeVisible();
  await expect(page.locator("details summary")).toHaveText("전압");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
test("all implemented routes provide English content and accessible labels without Korean fallback", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (
      m.type() === "error" &&
      /hydration|hydrating|did not match|MISSING_TRANSLATION/i.test(m.text())
    )
      errors.push(m.text());
  });
  const routes = [
    "/",
    "/dashboard",
    "/safety",
    "/safety/prelab",
    "/safety/instruments",
    "/instruments",
    "/instruments/dc-power-supply",
    "/instruments/oscilloscope",
    "/instruments/digital-multimeter",
    "/instruments/function-generator",
    "/safety/instruments/dc-power-supply",
    "/safety/instruments/oscilloscope",
    "/safety/instruments/digital-multimeter",
    "/safety/instruments/function-generator",
    "/lab",
    "/lab/instruments",
    "/lab/breadboard",
    "/lab/experiments",
    "/lab/experiments/rc-low-pass",
    "/lab/experiments/dc-ohms-law",
    "/lab/troubleshooting",
    ...Array.from(
      { length: 8 },
      (_, i) => `/lab/troubleshooting/case-${String(i + 1).padStart(2, "0")}`,
    ),
    "/prelab",
    "/reflection",
    "/reflection/tutor",
    "/references",
    "/reports",
  ];
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("h1")).toBeVisible();
    const text = await page.locator("main").textContent();
    expect(text, route).not.toMatch(/[가-힣]/);
    const labels = await page
      .locator("main [aria-label],main [placeholder],main [alt]")
      .evaluateAll((els) =>
        els
          .flatMap((e) => [
            e.getAttribute("aria-label"),
            e.getAttribute("placeholder"),
            e.getAttribute("alt"),
          ])
          .filter(Boolean)
          .join(" "),
      );
    expect(labels, route).not.toMatch(/[가-힣]/);
  }
  expect(errors).toEqual([]);
});
test("English safety concepts and virtual controls remain functional", async ({
  page,
}) => {
  await page.goto("/safety");
  await page
    .getByLabel("Equipment nameplate and official input ratings", {
      exact: true,
    })
    .check();
  await page
    .getByRole("button", { name: "Check the concept", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: /110 V fundamentals/ }),
  ).toContainText("Learning complete");
  const before = await page.evaluate(() =>
    localStorage.getItem("whylab.learning.v1"),
  );
  await switchTo(page, "ko");
  expect(
    await page.evaluate(() => localStorage.getItem("whylab.learning.v1")),
  ).toBe(before);
  await page.goto("/lab/instruments");
  await switchTo(page, "en");
  await page.getByLabel("Voltage setpoint (V)", { exact: true }).fill("5");
  await page.getByLabel("Virtual load (Ω)", { exact: true }).fill("1000");
  if (
    (await page
      .getByRole("button", { name: /Supply output/ })
      .getAttribute("aria-pressed")) === "false"
  )
    await page.getByRole("button", { name: /Supply output/ }).click();
  await expect(page.getByTestId("supply-voltage")).toHaveText("5.0000 V");
  await switchTo(page, "ko");
  await expect(page.getByTestId("supply-voltage")).toHaveText("5.0000 V");
});
test("unsupported browser language falls back gracefully and local preference recovers a removed cookie before paint", async ({
  browser,
}) => {
  const context = await browser.newContext({ locale: "fr-FR" });
  const page = await context.newPage();
  await page.goto("/dashboard");
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await switchTo(page, "en");
  await context.clearCookies();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await context.close();
});

test("English RC experiment connects real simulation data to bilingual offline Socratic reflection", async ({
  page,
}) => {
  await page.goto("/lab/experiments/rc-low-pass");
  await page
    .getByRole("button", { name: "Continue to prediction →", exact: true })
    .click();
  await page
    .getByLabel("Predicted gain (Vout/Vin)", { exact: true })
    .fill(".8");
  await page
    .getByLabel("Predicted phase difference (°)", { exact: true })
    .fill("-30");
  await page
    .getByLabel("Prediction reasoning", { exact: true })
    .fill("RC transfer prediction");
  await page
    .getByRole("button", {
      name: "Confirm prediction and configure →",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Continue to experiment →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Run experiment", exact: true })
    .click();
  await expect(page.getByTestId("rc-output")).toContainText("1.693466");
  await page.goto("/reflection/tutor");
  await page
    .getByRole("button", {
      name: "New tutor session from this record",
      exact: true,
    })
    .click();
  await expect(page.getByTestId("tutor-mode")).toContainText(
    "Offline practice · not live AI",
  );
  await expect(page.locator(".tutor-question").last()).toContainText(
    "What observation stood out first",
  );
  await page
    .getByLabel("My answer", { exact: true })
    .fill("Volts/div increases actual voltage.");
  await page
    .getByRole("button", {
      name: "Answer and continue questioning",
      exact: true,
    })
    .click();
  await expect(page.locator(".tutor-question").last()).toContainText(
    "confusing screen scale",
  );
  await page
    .getByRole("button", { name: "Request a progressive hint", exact: true })
    .click();
  await expect(page.locator(".tutor-question").last()).toContainText(
    "observed facts",
  );
  const before = await page.evaluate(() =>
    localStorage.getItem("whylab.tutor.v1"),
  );
  await switchTo(page, "ko");
  expect(
    await page.evaluate(() => localStorage.getItem("whylab.tutor.v1")),
  ).toBe(before);
  await expect(
    page.getByText("Volts/div increases actual voltage.", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".tutor-question").last()).toContainText("관찰");
  await page
    .getByRole("button", { name: "단계별 힌트 요청", exact: true })
    .click();
  await expect(page.locator(".tutor-question").last()).toContainText(
    "한 변수만",
  );
  await switchTo(page, "en");
  await expect(page.locator(".tutor-question").last()).not.toContainText(
    "관찰",
  );
  await page.reload();
  await expect(
    page.getByText("Volts/div increases actual voltage.", { exact: true }),
  ).toBeVisible();
});
test("English mobile and tablet layouts keep the language controls and learning content accessible", async ({
  page,
}) => {
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/dashboard",
      "/safety",
      "/lab/instruments",
      "/lab/breadboard",
      "/prelab",
      "/reflection/tutor",
    ]) {
      await page.goto(route);
      await expect(
        page.getByRole("button", { name: "English", exact: true }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${width}:${route}`,
      ).toBe(true);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard");
  await page.screenshot({
    path: "/tmp/whylab-english-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/safety");
  await page.screenshot({
    path: "/tmp/whylab-english-safety.png",
    fullPage: true,
  });
});

test("waveform tooltips use the selected language without changing source values", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByTestId("home-waveform").locator(":scope > summary").click();
  const chart = page.locator(".chart");
  await chart.hover({ position: { x: 180, y: 100 } });
  await expect(page.locator(".recharts-tooltip-wrapper")).toContainText(
    "Voltage",
  );
  const frequency = await page
    .getByRole("slider", { name: "Frequency", exact: true })
    .inputValue();
  await switchTo(page, "ko");
  expect(
    await page
      .getByRole("slider", { name: "주파수", exact: true })
      .inputValue(),
  ).toBe(frequency);
  await chart.hover({ position: { x: 180, y: 100 } });
  await expect(page.locator(".recharts-tooltip-wrapper")).toContainText("전압");
});
