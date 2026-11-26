import { test, expect, type Page } from "@playwright/test";
async function predict(
  page: Page,
  id: "rc" | "dc",
  first: string,
  second: string,
) {
  await page
    .getByLabel(id === "rc" ? "예측 이득 (Vout/Vin)" : "예측 출력 전압 (V)", {
      exact: true,
    })
    .fill(first);
  await page
    .getByLabel(id === "rc" ? "예측 위상차 (°)" : "예측 출력 전류 (mA)", {
      exact: true,
    })
    .fill(second);
  await page
    .getByLabel("예측 근거", { exact: true })
    .fill("주어진 회로 방정식과 실제 출력 조건을 구분한다");
  await page
    .getByRole("button", { name: "예측 확인 후 설정하기 →", exact: true })
    .click();
}
async function advancedControls(page:Page){
 for(const id of ['experiment-source-advanced','experiment-scope-advanced']){
  const details=page.getByTestId(id);if(await details.count()&&!await details.evaluate(e=>(e as HTMLDetailsElement).open))await details.locator(':scope > summary').click();
 }
}
async function configure(page: Page) {
  await page
    .getByRole("navigation", { name: "실험 학습 단계" })
    .getByRole("button", { name: "3. 설정하기", exact: true })
    .click();
  await advancedControls(page);
}
async function run(page: Page) {
  await page
    .getByRole("button", { name: "실험 단계로 →", exact: true })
    .click();
  await page.getByRole("button", { name: "실험 실행", exact: true }).click();
}
async function repredict(
  page: Page,
  id: "rc" | "dc",
  first: string,
  second: string,
) {
  await page
    .getByRole("button", { name: "예측 다시 확인하기", exact: true })
    .click();
  await predict(page, id, first, second);
}
async function reflect(page: Page, topic: string) {
  await page
    .getByRole("button", { name: "성찰 기록하기 →", exact: true })
    .click();
  for (const [label, value] of [
    ["처음의 가설", `${topic} 가설`],
    ["관찰 근거", `${topic}에서 계산과 관찰을 비교했다`],
    [
      "차이를 설명하는 이유",
      "모델 조건을 구분하면 차이의 원인을 설명할 수 있다",
    ],
    ["다음에 확인할 조건", "한 가지 조건만 바꾸어 다시 관찰하겠다"],
  ])
    await page.getByLabel(label, { exact: true }).fill(value);
  await page
    .getByRole("button", { name: "실험과 성찰 저장하기", exact: true })
    .click();
  await expect(page.getByRole("status")).toContainText("AI 평가가 아닙니다");
}
test("RC complete learn-predict-configure-run-analyze-reflect journey resumes with no invented discrepancy", async ({
  page,
}) => {
  await page.goto("/lab/experiments");
  await page
    .getByRole("link")
    .filter({
      has: page.getByRole("heading", { name: "RC 저역통과 필터", exact: true }),
    })
    .click();
  await expect(
    page.getByRole("button", { name: "5. 분석하기", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "예측 단계로 →", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "예측 확인 후 설정하기 →", exact: true }),
  ).toBeDisabled();
  await predict(page, "rc", "0.8", "-30");
  await run(page);
  const gain = await page.getByTestId("rc-gain").textContent();
  await page
    .getByRole("button", { name: "결과 분석하기 →", exact: true })
    .click();
  await expect(page.getByTestId("rc-theory-gain")).toHaveText(gain!);
  await expect(
    page.getByText("무부하 차단 주파수 fc", { exact: false }),
  ).toContainText("159.154943");
  await page.reload();
  await expect(page.getByTestId("rc-gain")).toHaveText(gain!);
  await reflect(page, "RC");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "성찰 기록됨", exact: true }),
  ).toBeDisabled();
  await page.goto("/reflection");
  await expect(page.locator("summary")).toHaveText("RC 가설");
  await page.goto("/lab/experiments/dc-ohms-law");
  await expect(
    page.getByRole("heading", { name: "1. 이론과 목표", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "예측 단계로 →", exact: true })
    .click();
  await expect(
    page.getByLabel("예측 출력 전압 (V)", { exact: true }),
  ).toHaveValue("");
});
test("RC display/trigger/probe effects preserve physics while physical edits require renewed predictions", async ({
  page,
}) => {
  await page.goto("/lab/experiments/rc-low-pass");
  await page
    .getByRole("button", { name: "예측 단계로 →", exact: true })
    .click();
  await predict(page, "rc", ".8", "-30");
  await run(page);
  const gain = (await page.getByTestId("rc-gain").textContent())!;
  const output = (await page.getByTestId("rc-output").textContent())!;
  const center = (await page.getByTestId("experiment-center").textContent())!;
  await configure(page);
  await page.getByLabel("실험 Volts/div", { exact: true }).selectOption("2");
  await page.getByLabel("실험 Time/div", { exact: true }).selectOption("0.002");
  await run(page);
  await expect(page.getByTestId("rc-output")).toHaveText(output);
  await expect(page.getByTestId("rc-gain")).toHaveText(gain);
  await expect(page.getByTestId("experiment-center")).not.toHaveText(center);
  await configure(page);
  await page.getByLabel("실험 트리거 소스", { exact: true }).selectOption("1");
  await page.getByLabel("표시 보정 비율", { exact: true }).selectOption("10");
  await run(page);
  await expect(page.getByTestId("rc-gain")).toHaveText(gain);
  expect(
    Number.parseFloat((await page.getByTestId("rc-output").textContent())!),
  ).toBeCloseTo(Number.parseFloat(output) * 10, 4);
  expect(
    Math.abs(
      Number(
        (await page.getByTestId("experiment-center").textContent())!.match(
          /좌표 ([\d.-]+)/,
        )![1],
      ),
    ),
  ).toBeLessThan(1e-6);
  await expect(page.getByRole("status")).toContainText(
    "프로브 표시 보정 불일치",
  );
  await configure(page);
  await page
    .getByRole("slider", { name: "입력 주파수 (Hz)", exact: true })
    .fill("200");
  await expect(
    page.getByRole("button", { name: "실험 단계로 →", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "5. 분석하기", exact: true }),
  ).toBeDisabled();
  await repredict(page, "rc", ".6", "-50");
  await run(page);
  expect(
    Number((await page.getByTestId("rc-gain").textContent())!),
  ).toBeLessThan(Number(gain));
});
test("RC source and probe loading changes use explicit circuit conditions and retain causal analysis", async ({
  page,
}) => {
  await page.goto("/lab/experiments/rc-low-pass");
  await page
    .getByRole("button", { name: "예측 단계로 →", exact: true })
    .click();
  await predict(page, "rc", ".8", "-30");
  await advancedControls(page);
  await page.getByLabel("소스 저항 모델", { exact: true }).selectOption("50");
  await page
    .getByLabel("입출력 프로브의 유한 저항 부하 포함", { exact: true })
    .check();
  await repredict(page, "rc", ".8", "-30");
  await run(page);
  expect(
    Number.parseFloat((await page.getByTestId("rc-input").textContent())!),
  ).toBeLessThan(2);
  await page
    .getByRole("button", { name: "결과 분석하기 →", exact: true })
    .click();
  const observed = Number((await page.getByTestId("rc-gain").textContent())!);
  const ideal = Number(
    (await page.getByTestId("rc-theory-gain").textContent())!,
  );
  expect(observed).toBeLessThan(ideal);
  await expect(
    page.getByText("유한 출력 프로브 저항이 RC 전달함수를 바꿉니다.", {
      exact: false,
    }),
  ).toBeVisible();
});
test("DC full journey includes CC, wrong terminals, corrected current measurement and reflection", async ({
  page,
}) => {
  await page.goto("/lab/experiments/dc-ohms-law");
  await page
    .getByRole("button", { name: "예측 단계로 →", exact: true })
    .click();
  await predict(page, "dc", "5", "5");
  await page
    .getByRole("slider", { name: "전원 전류 제한 (A)", exact: true })
    .fill("0.002");
  await repredict(page, "dc", "2", "2");
  await page.getByLabel("실험 측정 기능", { exact: true }).selectOption("DCI");
  await run(page);
  await expect(page.getByTestId("dc-state")).toHaveText("CC");
  await expect(page.getByTestId("dc-voltage")).toHaveText("2.000000 V");
  await expect(page.getByTestId("dc-current")).toHaveText("2.000000 mA");
  await expect(page.getByTestId("dc-meter")).toContainText("차단");
  await expect(page.getByRole("status")).toContainText("단자");
  await configure(page);
  await page.getByLabel("실험 가상 단자", { exact: true }).selectOption("A");
  await run(page);
  await expect(page.getByTestId("dc-meter")).toHaveText("0.00200000 A");
  await page
    .getByRole("button", { name: "결과 분석하기 →", exact: true })
    .click();
  await expect(
    page.getByText("실제 모델 값으로 V − IR", { exact: false }),
  ).toContainText("0.00e+0");
  await reflect(page, "DC");
  await page.goto("/reflection");
  await expect(page.locator("summary")).toHaveText("DC 가설");
});
test("mobile experiment navigation fits and invalid experiment routes return 404", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lab");
  await page
    .getByRole("link", { name: "통합 실험 2종 시작하기 →", exact: true })
    .click();
  await page
    .getByRole("link")
    .filter({
      has: page.getByRole("heading", { name: "RC 저역통과 필터", exact: true }),
    })
    .click();
  await page
    .getByRole("button", { name: "예측 단계로 →", exact: true })
    .click();
  await predict(page, "rc", ".8", "-30");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await run(page);
  await page
    .getByRole("button", { name: "결과 분석하기 →", exact: true })
    .click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "/tmp/whylab-rc-mobile.png", fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: "/tmp/whylab-rc-desktop.png", fullPage: true });
  await page.goto("/lab/experiments/no-such-experiment");
  await expect(page.getByText("페이지를 찾을 수 없습니다.")).toBeVisible();
});

test("invalid joint settings can be corrected even before a prediction is entered", async ({
  page,
}) => {
  await page.goto("/lab/experiments/rc-low-pass");
  await configure(page);
  await page
    .getByRole("slider", { name: "입력 Vpp (V)", exact: true })
    .fill("10");
  await page
    .getByRole("slider", { name: "입력 DC 오프셋 (V)", exact: true })
    .fill("1");
  await expect(
    page.getByRole("alert", { name: "실험 설정 오류" }),
  ).toContainText("오프셋");
  await page
    .getByRole("button", { name: "예측 다시 확인하기", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "예측 확인 후 설정하기 →", exact: true }),
  ).toBeDisabled();
  await configure(page);
  await page
    .getByRole("slider", { name: "입력 DC 오프셋 (V)", exact: true })
    .fill("0");
  await expect(page.getByRole("alert", { name: "실험 설정 오류" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: "실험 단계로 →", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "예측 다시 확인하기", exact: true })
    .click();
  await predict(page, "rc", ".8", "-30");
  await run(page);
  await expect(page.getByTestId("rc-gain")).toHaveText("0.846733");
});
