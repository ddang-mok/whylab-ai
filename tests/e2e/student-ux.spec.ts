import {openLegacy} from "./helpers/import-flow";
import { test, expect } from "@playwright/test";
import { safetyLessons } from "../../src/lib/safety";
import {
  emptyExperiment,
  experimentStorageKey,
} from "../../src/lib/experiments/storage";
import { STORAGE_KEY } from "../../src/lib/storage";
test("student dashboard shows honest progress and resumes a stored experiment without rewriting its record", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(
    page.getByRole("link", { name: "안전 학습 이어가기", exact: false }),
  ).toBeVisible();
  await expect(page.locator("#learning-progress")).toHaveAttribute(
    "value",
    "0",
  );
  await expect(page.locator(".learning-path a")).toHaveCount(7);
  const run = emptyExperiment();
  run.step = 1;
  run.prediction = {
    first: ".8",
    second: "-30",
    reason: "RC 식을 비교하고 싶다",
  };
  const key = experimentStorageKey("rc-low-pass");
  const raw = JSON.stringify(run);
  await page.evaluate(
    ({ ids, key, raw, learningKey }) => {
      const state = JSON.parse(localStorage.getItem(learningKey)!);
      state.completedLessons = ids;
      localStorage.setItem(learningKey, JSON.stringify(state));
      localStorage.setItem(key, raw);
    },
    { ids: safetyLessons.map((l) => l.id), key, raw, learningKey: STORAGE_KEY },
  );
  await page.reload();
  await expect(
    page.getByRole("link", { name: "실험 학습 이어가기", exact: false }),
  ).toBeVisible();
  await expect(page.locator("#learning-progress")).toHaveAttribute(
    "value",
    "6",
  );
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe(
    raw,
  );
  await page
    .getByRole("link", { name: "실험 학습 이어가기", exact: false })
    .click();
  await expect(page.getByLabel("예측 근거", { exact: true })).toHaveValue(
    "RC 식을 비교하고 싶다",
  );
});
test("instrument guidance explains controls while readings and configuration stay functional", async ({
  page,
}) => {
  await page.goto("/lab/instruments");
  await page.getByRole("button", { name: "Oscilloscope", exact: true }).click();
  await expect(page.locator(".setting-summary")).toContainText("V/div");
  await expect(page.getByLabel("Volts/div", { exact: true })).toBeVisible();
  await page.locator(".why-hint summary").click();
  await expect(page.locator(".why-hint")).toContainText("물리값");
});
test("breadboard zoom and spatial keyboard controls preserve electrical state and active navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lab/breadboard");
  const width = await page
    .locator(".bb-board")
    .first()
    .evaluate((el) => el.getBoundingClientRect().width);
  await page.getByLabel("보드 확대", { exact: true }).selectOption("1.5");
  expect(
    await page
      .locator(".bb-board")
      .first()
      .evaluate((el) => el.getBoundingClientRect().width),
  ).toBeCloseTo(width * 1.5, 1);
  const first = page.getByRole("button", { name: "구멍 A.a1", exact: true });
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("button", { name: "구멍 A.a2", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("node-description")).toContainText("A.e2");
  await expect(page.getByTestId("node-description")).not.toContainText("A.f2");
  await expect(
    page.locator('nav[aria-label="주요 메뉴"] a[aria-current="page"]'),
  ).toHaveCount(1);
  await expect(
    page.locator('nav[aria-label="주요 메뉴"] a[aria-current="page"]'),
  ).toContainText("브레드보드 연습");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("readable student layouts fit mobile, tablet and desktop and respect reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 820, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const path of ["/dashboard", "/lab/instruments", "/prelab"]) {
      await page.goto(path);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  }
  await page.goto("/dashboard");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "본문으로 건너뛰기", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  await page.screenshot({
    path: "/tmp/whylab-student-dashboard-desktop.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: /다크 모드/ }).click();
  const contrast = async () =>
    page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      const luminance = (hex: string) => {
        const raw = hex.trim().replace("#", "");
        const c =
          raw.length === 3
            ? raw
                .split("")
                .map((v) => v + v)
                .join("")
            : raw;
        const v = [0, 2, 4]
          .map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
          .map((n) =>
            n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4,
          );
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
      };
      const ratio = (a: string, b: string) => {
        const x = luminance(a),
          y = luminance(b);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      };
      return ["--ink", "--muted", "--accent"].flatMap((fg) =>
        ["--surface", "--bg"].map((bg) =>
          ratio(style.getPropertyValue(fg), style.getPropertyValue(bg)),
        ),
      );
    });
  for (const value of await contrast())
    expect(value).toBeGreaterThanOrEqual(4.5);
  await page.getByRole("button", { name: /라이트 모드/ }).click();
  for (const value of await contrast())
    expect(value).toBeGreaterThanOrEqual(4.5);
  await page.getByRole("button", { name: /다크 모드/ }).click();
  await page.screenshot({
    path: "/tmp/whylab-student-dashboard-dark.png",
    fullPage: true,
  });
});

test("upload processing reflects a real pending request without inventing a percentage", async ({
  page,
}) => {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/tutor/session", async (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({ json: { onlineAvailable: true } });
    await gate;
    return route.fulfill({ json: { csrf: "test-only-csrf" } });
  });
  await page.goto("/prelab");
  await page.getByLabel("회로 파일",{exact:true}).setInputFiles({name:"processing-fixture.png",mimeType:"image/png",buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=","base64")});
  await openLegacy(page);
  await page.getByLabel("미리보기 학습 계정", { exact: true }).fill("learner");
  await page
    .getByLabel("미리보기 비밀번호", { exact: true })
    .fill("test-only-password");
  await page
    .getByLabel(
      "선택한 파일 전체와 메모를 외부 OpenAI API로 전송하는 데 동의합니다.",
      { exact: true },
    )
    .check();
  await page
    .getByRole("button", { name: "미리보기 인증", exact: true })
    .click();
  const progress = page.getByRole("progressbar", {
    name: "인증 또는 분석 요청 처리 중",
    exact: true,
  });
  await expect(progress).toBeVisible();
  expect(await progress.getAttribute("value")).toBeNull();
  release();
  await expect(progress).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "AI로 보이는 정보 추출", exact: true }),
  ).toBeVisible();
});
