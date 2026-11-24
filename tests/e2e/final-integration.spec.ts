import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { safetyLessons } from "../../src/lib/safety";
import { safetyModules } from "../../src/lib/instrument-safety/modules";
import { translate, message } from "../../src/lib/i18n/translate";
import {
  observeCase,
  referenceParameters,
} from "../../src/lib/investigations/model";
import { caseById } from "../../src/lib/investigations/registry";

for (const locale of ["ko", "en"] as const)
  test.describe(`final ${locale}`, () => {
    test.use({ locale: locale === "ko" ? "ko-KR" : "en-US" });
    test("safety to instruments, real RC run, controlled investigation, tutor and personal report", async ({
      page,
    }, testInfo) => {
      test.setTimeout(90_000);
      const t = (text: string) => translate(text, locale),
        m = (id: string) => message(id, locale);
      const button = (name: string) =>
        page.getByRole("button", { name: t(name), exact: true });
      const fill = async (label: string, value: string) =>
        page.getByLabel(t(label), { exact: true }).fill(value);
      await page.goto("/");
      await page.goto("/safety");
      for (let i = 0; i < safetyLessons.length; i++) {
        const lesson = safetyLessons[i];
        await page.locator(".lesson-list button").nth(i).click();
        await page
          .getByLabel(t(lesson.options[lesson.answer]), { exact: true })
          .check();
        await button("개념 확인하기").click();
      }
      await expect(page.locator("#safety-progress")).toHaveAttribute(
        "value",
        "6",
      );
      await page.goto("/instruments");
      await page.locator('a[href="/instruments/oscilloscope"]').click();
      await expect(page.locator("h1")).toHaveText("Oscilloscope");
      await page.goto("/safety/instruments/oscilloscope");
      const module = safetyModules.find((v) => v.id === "oscilloscope")!;
      for (const [i, scenario] of module.scenarios.entries()) {
        if (i) await button("다음 상황 →").click();
        for (const hazard of scenario.hazards.filter((h) =>
          scenario.correctHazards.includes(h.id),
        ))
          await page.getByLabel(t(hazard.label), { exact: true }).check();
        await page
          .getByLabel(
            t(
              scenario.reasons.find((r) => r.id === scenario.correctReason)!
                .label,
            ),
            { exact: true },
          )
          .check();
        await button("위험과 이유 확인하기").click();
      }
      await page.goto("/lab/experiments/rc-low-pass");
      await button("예측 단계로 →").click();
      await fill("예측 이득 (Vout/Vin)", ".8");
      await fill("예측 위상차 (°)", "-30");
      await fill("예측 근거", "Original RC prediction — 원문");
      await button("예측 확인 후 설정하기 →").click();
      await button("실험 단계로 →").click();
      await button("실험 실행").click();
      await expect(page.getByTestId("rc-output")).toContainText("1.693466");
      await button("결과 분석하기 →").click();
      await page
        .getByRole("link", { name: m("r_trials"), exact: true })
        .click();
      await page.goto("/lab/troubleshooting/case-01");
      await fill("예상 결과", "The physical signal should remain unchanged.");
      await fill(
        "예상한 이유",
        "I will separate physical voltage and display correction.",
      );
      await button("예측 기록 후 관찰하기 →").click();
      await button("차이 비교하기 →").click();
      await button("원인 가설 세우기 →").click();
      await page
        .getByLabel(t("현재 원인 가설"), { exact: true })
        .selectOption("measurement");
      await fill(
        "현재 가설의 이유",
        "Initial hypothesis: probe configuration.",
      );
      await button("가설 기록 후 조사하기 →").click();
      await button("설정·부품 정보 확인").click();
      const scenario = caseById("case-01")!,
        target = referenceParameters(scenario).probe,
        index = scenario.controls[0].values.findIndex(
          (v) => v.value === target,
        );
      await page
        .getByLabel(t("다음 시험값"), { exact: true })
        .selectOption(String(index));
      await button("한 변수 통제 실험 실행").click();
      await button("근거를 바탕으로 성찰하기 →").click();
      await page
        .getByLabel(t("수정 가설에 대한 증거 판단"), { exact: true })
        .selectOption("supports");
      await fill(
        "근거로 사용할 시험과 관찰",
        "Same physical value; corrected displayed reading.",
      );
      await fill(
        "처음과 달라진 나의 설명",
        "Revised explanation — 설정과 물리량을 분리한다.",
      );
      await button("근거와 성찰 기록하기").click();
      await page.goto("/reflection/tutor");
      await page
        .getByLabel(t("연결할 실험·조사"), { exact: true })
        .selectOption("case-01");
      await button("이 기록으로 새 튜터 세션").click();
      await fill(
        "나의 답변",
        "I observed an instrument correction, not a new physical voltage.",
      );
      await button("답변하고 질문 이어가기").click();
      await button("단계별 힌트 요청").click();
      await expect(page.getByTestId("tutor-mode")).toContainText(m("m0744"));
      await page.getByRole("link", { name: m("r_next"), exact: true }).click();
      await expect(
        page.getByRole("button", { name: m("r_save"), exact: true }),
      ).toBeDisabled();
      const personal = "  My own reflection: 조건을 통제해 판단했다.  ";
      await page.getByLabel(m("r_personal"), { exact: true }).fill(personal);
      await page
        .getByRole("button", { name: m("r_save"), exact: true })
        .click();
      const report = page.getByTestId("learning-report");
      await expect(report).toContainText("6 / 6");
      await expect(report).toContainText(m("r_offline"));
      expect(
        await report
          .locator(".student-original")
          .filter({ hasText: "My own reflection:" })
          .textContent(),
      ).toBe(personal);
      const before = await page.evaluate(() =>
        localStorage.getItem("whylab.reports.v1"),
      );
      await page
        .getByRole("button", {
          name: locale === "ko" ? "English" : "한국어",
          exact: true,
        })
        .click();
      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        locale === "ko" ? "en" : "ko",
      );
      expect(
        await page.evaluate(() => localStorage.getItem("whylab.reports.v1")),
      ).toBe(before);
      await page.reload();
      await expect(report).toBeVisible();
      const switched = locale === "ko" ? "en" : "ko";
      const downloadPromise = page.waitForEvent("download");
      await page
        .getByRole("button", {
          name: message("r_export", switched),
          exact: true,
        })
        .click();
      const download = await downloadPromise;
      const path = await download.path();
      const exported = JSON.parse(await readFile(path!, "utf8"));
      expect(exported.record.personalReflection).toBe(personal);
      expect(exported.record.source.context.initialHypothesis.reason).toBe(
        "Initial hypothesis: probe configuration.",
      );
      expect(exported.record.source.context.history).toHaveLength(1);
      expect(exported.derived.tutorFeedback.at(-1).mode).toBe("offline");
      const actual = observeCase(
        scenario,
        referenceParameters(scenario),
      ).fields.find((f) => f.id === "physical")!.value;
      expect(
        exported.derived.context.facts.find(
          (f: { id: string }) => f.id === "case.physical",
        ).value,
      ).toBe(actual);
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(audit.violations).toEqual([]);
      for (const width of [390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
          .toBeLessThanOrEqual(width);
      }
      await page.locator("main").focus();
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      await page.screenshot({
        path: testInfo.outputPath(`report-${switched}-desktop.png`),
        fullPage: true,
      });
      await page.setViewportSize({ width: 390, height: 900 });
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      await page.screenshot({
        path: testInfo.outputPath(`report-${switched}-mobile.png`),
        fullPage: true,
      });
      await page
        .getByRole("button", {
          name: message("r_delete", switched),
          exact: true,
        })
        .click();
      await expect(report).toHaveCount(0);
      await page.reload();
      await expect(report).toHaveCount(0);
    });
    test("legacy DC prediction waits for saved learning state before accepting input", async ({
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
      await page.goto("/lab", { waitUntil: "commit" });
      const prediction = page.getByLabel(translate("예측 전류 (mA)", locale), {
        exact: true,
      });
      await expect(prediction).toBeDisabled();
      release();
      await expect(prediction).toBeEnabled();
      await prediction.fill("4");
      await page
        .getByLabel(translate("예측의 이유", locale), { exact: true })
        .fill("original prediction reason");
      await page
        .getByRole("button", {
          name: translate("예측 후 시뮬레이션 실행", locale),
          exact: true,
        })
        .click();
      await expect(
        page.getByText(translate("예측과 계산의 차이: 1.000 mA", locale), {
          exact: true,
        }),
      ).toBeVisible();
      await page
        .getByRole("button", {
          name: translate("실험 수행 기록하기", locale),
          exact: true,
        })
        .click();
      await page.reload();
      await expect(prediction).toHaveValue("4");
    });
    test("empty and corrupt reports are honest and restore does not overwrite the original archive", async ({
      page,
    }) => {
      await page.goto("/reports");
      await expect(
        page.getByText(message("r_empty", locale), { exact: true }),
      ).toBeVisible();
      await page.evaluate(() =>
        localStorage.setItem("whylab.reports.v1", "original-corrupt-data"),
      );
      await page.reload();
      await expect(
        page.getByRole("alert", {
          name: message("r_notice", locale),
          exact: true,
        }),
      ).toContainText(message("r_recovery", locale));
      expect(
        await page.evaluate(() => localStorage.getItem("whylab.reports.v1")),
      ).toBe("original-corrupt-data");
    });
  });
