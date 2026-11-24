import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { safetyLessons, safetyWarning } from "../../src/lib/safety";
import { translate, message } from "../../src/lib/i18n/translate";
import type { Locale } from "../../src/lib/i18n/locale";

const routes = [
  "/",
  "/dashboard",
  "/safety",
  "/safety/prelab",
  "/safety/instruments",
  "/instruments",
  "/lab",
  "/lab/instruments",
  "/lab/breadboard",
  "/lab/experiments/rc-low-pass",
  "/lab/troubleshooting/case-01",
  "/prelab",
  "/reflection",
  "/reflection/tutor",
  "/references",
  "/reports",
];
async function accessible(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({
        target: n.target,
        reason: n.failureSummary,
      })),
    })),
  ).toEqual([]);
}
async function language(page: Page, locale: Locale) {
  await page
    .getByRole("button", {
      name: locale === "ko" ? "한국어" : "English",
      exact: true,
    })
    .click();
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}
for (const locale of ["ko", "en"] as const) {
  test.describe(locale, () => {
    test.use({ locale: locale === "ko" ? "ko-KR" : "en-US" });
    for (const width of [390, 768, 1440]) {
      test(`primary routes fit ${width}px with localized accessible content`, async ({
        page,
      }, testInfo) => {
        test.setTimeout(180_000);
        await page.setViewportSize({ width, height: 900 });
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        for (const route of routes) {
          const response = await page.goto(route);
          expect(response?.status(), route).toBe(200);
          await expect(page.locator("h1")).toBeVisible();
          await expect(page.locator("html")).toHaveAttribute("lang", locale);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            route,
          ).toBeLessThanOrEqual(width);
          await expect(
            page.getByRole("button", {
              name: locale === "ko" ? "한국어" : "English",
              exact: true,
            }),
          ).toBeVisible();
          await accessible(page);
          if (
            (width === 390 || width === 1440) &&
            ["/dashboard", "/safety", "/lab/instruments", "/prelab"].includes(
              route,
            )
          ) {
            const path = testInfo.outputPath(
              `${locale}-${width}-${route.split("/").filter(Boolean).join("-")}.png`,
            );
            await page.screenshot({ path, fullPage: true });
            await testInfo.attach(`${locale} ${width}px ${route}`, {
              path,
              contentType: "image/png",
            });
          }
        }
        expect(errors).toEqual([]);
      });
    }
    test("instrument controls wait for hydration before accepting changes", async ({
      page,
    }) => {
      let release = () => {};
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route("**/_next/static/**/*.js", async (route) => {
        await gate;
        await route.continue();
      });
      await page.goto("/lab/instruments", { waitUntil: "commit" });
      const bench = page.locator(".instrument-readiness");
      await expect(bench).toHaveAttribute("disabled", "");
      const voltage = page.getByRole("slider", {
        name: translate("설정 전압 (V)", locale),
        exact: true,
      });
      await expect(voltage).toBeDisabled();
      release();
      await expect(bench).not.toHaveAttribute("disabled");
      await voltage.fill("6");
      await expect(page.getByTestId("supply-voltage")).toHaveText("6.0000 V");
    });
    test("keyboard access has visible focus, reduced motion, and bounded breadboard tab order", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/dashboard");
      await page.keyboard.press("Tab");
      const skip = page.locator(".skip");
      await expect(skip).toBeFocused();
      await expect(skip).toBeVisible();
      expect(
        await skip.evaluate((el) => getComputedStyle(el).outlineStyle),
      ).not.toBe("none");
      await page.keyboard.press("Enter");
      await expect(page.locator("main")).toBeFocused();
      const switcher = page.getByRole("button", {
        name: locale === "ko" ? "English" : "한국어",
        exact: true,
      });
      await switcher.focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        locale === "ko" ? "en" : "ko",
      );
      await language(page, locale);
      await page.goto("/lab/breadboard");
      await expect(page.locator('.bb-hole[tabindex="0"]')).toHaveCount(2);
      const first = page.locator('[id="bb-hole-A.TP1"]');
      await first.focus();
      await page.keyboard.press("ArrowRight");
      await expect(page.locator('[id="bb-hole-A.TP2"]')).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.getByTestId("node-description")).toContainText("A.TP2");
      await page.keyboard.press("End");
      await expect(page.locator('[id="bb-hole-A.TP63"]')).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(page.locator('[id="bb-hole-A.TP63"]')).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(page.locator('[id="bb-hole-B.TP1"]')).toBeFocused();
      await page.keyboard.press("Tab");
      expect(await page.locator(".bb-hole:focus").count()).toBe(0);
      await page.keyboard.press("Shift+Tab");
      await expect(page.locator('[id="bb-hole-B.TP1"]')).toBeFocused();
      expect(
        await first.evaluate((el) =>
          parseFloat(getComputedStyle(el).transitionDuration),
        ),
      ).toBeLessThanOrEqual(0.001);
    });
    test("all safety lessons retain warnings, readable concepts, correct quizzes and instructor review", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/safety");
      for (const lesson of safetyLessons) {
        await page
          .locator(".lesson-list button")
          .nth(safetyLessons.indexOf(lesson))
          .click();
        await expect(page.getByTestId("safety-warning")).toHaveText(
          translate(safetyWarning, locale),
        );
        await expect(page.locator(".lesson-content h2")).toHaveText(
          translate(lesson.title, locale),
        );
        for (const concept of lesson.concepts) {
          const button = page.getByRole("button", {
            name: translate(concept.label, locale),
            exact: true,
          });
          await button.click();
          await expect(button).toHaveAttribute("aria-pressed", "true");
          expect(
            await button.evaluate((el) =>
              parseFloat(getComputedStyle(el).fontSize),
            ),
          ).toBeGreaterThanOrEqual(14);
          expect(
            await button.evaluate((el) => el.scrollWidth <= el.clientWidth),
          ).toBe(true);
          await expect(page.locator("#concept-explanation")).toContainText(
            translate(concept.description, locale),
          );
        }
        await page
          .getByLabel(translate(lesson.options[lesson.answer], locale), {
            exact: true,
          })
          .check();
        await page
          .getByRole("button", { name: message("m0682", locale), exact: true })
          .click();
        await expect(page.getByRole("status")).toContainText(
          translate(lesson.explanation, locale),
        );
      }
      await page.reload();
      await expect(page.locator("#safety-progress")).toHaveAttribute(
        "value",
        "6",
      );
      await language(page, locale === "ko" ? "en" : "ko");
      await expect(page.locator("#safety-progress")).toHaveAttribute(
        "value",
        "6",
      );
      await page.goto("/safety/prelab");
      await page
        .locator(".prelab-item")
        .first()
        .getByRole("radio")
        .last()
        .check();
      await expect(
        page.locator('section.notice[aria-live="polite"]'),
      ).toContainText(message("m0646", locale === "ko" ? "en" : "ko"));
    });
    test("all four instrument controls retain readings, units and waveform across language changes", async ({
      page,
    }) => {
      await page.goto("/lab/instruments");
      const label = (ko: string) => translate(ko, locale);
      await page
        .getByRole("slider", { name: label("설정 전압 (V)"), exact: true })
        .fill("6");
      await page
        .getByRole("slider", { name: label("전류 제한 (A)"), exact: true })
        .fill("0.002");
      await expect(page.getByTestId("supply-state")).toHaveText("CC");
      await expect(page.getByTestId("supply-voltage")).toHaveText("2.0000 V");
      for (const instrument of [
        "DC Power Supply",
        "Function Generator",
        "Oscilloscope",
        "Digital Multimeter",
      ]) {
        await page
          .getByRole("button", { name: instrument, exact: true })
          .click();
        if (instrument === "Function Generator") {
          await page
            .getByLabel(label("파형"), { exact: true })
            .selectOption("square");
          await page
            .getByRole("slider", {
              name: label("발생 주파수 (Hz)"),
              exact: true,
            })
            .fill("300");
          await expect(page.getByTestId("vpp")).toContainText("V");
        }
        if (instrument === "Oscilloscope") {
          await expect(
            page.locator(".recharts-line-curve").first(),
          ).toHaveAttribute("stroke-dasharray", "7 4");
          await expect(
            page.locator(".recharts-line-curve").last(),
          ).not.toHaveAttribute("stroke-dasharray", "7 4");
          const before = await page.getByTestId("vpp").textContent();
          await page.getByLabel("Volts/div", { exact: true }).selectOption("2");
          await expect(page.getByTestId("vpp")).toHaveText(before!);
        }
        if (instrument === "Digital Multimeter") {
          await page
            .getByLabel(label("측정 기능"), { exact: true })
            .selectOption("RES");
          await page
            .getByLabel(label("측정 대상"), { exact: true })
            .selectOption("resistor");
          await expect(page.getByTestId("meter-reading")).toContainText("Ω");
        }
        for (const width of [390, 768, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          // Recharts measures the new viewport with ResizeObserver on a later frame.
          await expect
            .poll(
              () => page.evaluate(() => document.documentElement.scrollWidth),
              { message: `${instrument}:${width}` },
            )
            .toBeLessThanOrEqual(width);
          await page.evaluate(
            () =>
              new Promise<void>((resolve) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => resolve()),
                ),
              ),
          );
        }
        const snapshot = async () => ({
          curves: await page
            .locator(".recharts-line-curve")
            .evaluateAll((els) => els.map((e) => e.getAttribute("d"))),
          values: await page
            .locator("main input,main select")
            .evaluateAll((els) =>
              els.map((e) => (e as HTMLInputElement).value),
            ),
        });
        // Labels change, but the measurement text itself and model controls do not.
        const values = await snapshot();
        const readings = await page
          .locator("[data-testid]")
          .evaluateAll((els) =>
            els
              .filter((e) =>
                /^(supply-|vpp|vrms|mean|meter-reading)/.test(
                  e.getAttribute("data-testid") || "",
                ),
              )
              .map((e) => e.textContent),
          );
        await language(page, locale === "ko" ? "en" : "ko");
        const after = await snapshot();
        expect(after.values).toEqual(values.values);
        expect(after.curves).toEqual(values.curves);
        expect(
          await page
            .locator("[data-testid]")
            .evaluateAll((els) =>
              els
                .filter((e) =>
                  /^(supply-|vpp|vrms|mean|meter-reading)/.test(
                    e.getAttribute("data-testid") || "",
                  ),
                )
                .map((e) => e.textContent),
            ),
        ).toEqual(readings);
        await language(page, locale);
      }
      await page
        .getByLabel(label("가상 단자"), { exact: true })
        .selectOption("A");
      await expect(
        page.getByRole("status", {
          name: message("m0893", locale),
          exact: true,
        }),
      ).toBeVisible();
      if (locale === "en")
        expect(
          await page
            .getByRole("status", {
              name: message("m0893", locale),
              exact: true,
            })
            .textContent(),
        ).not.toMatch(/[가-힣]/);
    });
    test("dark theme contrast, forms and focus retain accessible labels", async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await page.goto("/dashboard");
      await page.locator(".theme-button").click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      for (const route of [
        "/dashboard",
        "/safety",
        "/lab/instruments",
        "/prelab",
        "/reflection",
        "/reflection/tutor",
        "/reports",
      ]) {
        await page.goto(route);
        await accessible(page);
      }
    });
  });
}
