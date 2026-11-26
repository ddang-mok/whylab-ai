import { test, expect } from "@playwright/test";

test("three task entries and optional guidance persist without creating learning progress", async ({page}) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", {name: "오늘은 어떤 실험을 하나요?"})).toBeVisible();
  await expect(page.locator(".task-entry-grid a")).toHaveCount(3);
  const entries = await page.locator(".task-entry-grid").boundingBox();
  const guidance = await page.locator(".guidance-panel").boundingBox();
  expect(entries!.y + entries!.height).toBeLessThanOrEqual(guidance!.y);
  await page.getByRole("button", {name:"안내 수준 설명",exact:true}).click();
  await expect(page.locator("#guidance-description")).toContainText("물리 모델과 안전 경고");
  await expect(page.locator("#learning-progress")).toHaveAttribute("value", "0");
  const before = await page.evaluate(() => localStorage.getItem("whylab.learning.v1"));
  await page.getByRole("button", {name: "실험 응용", exact:true}).click();
  await page.reload();
  await expect(page.getByRole("button", {name: "실험 응용", exact:true})).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => localStorage.getItem("whylab.learning.v1"))).toBe(before);
  await page.getByRole("button", {name:"English",exact:true}).click();
  await expect(page.getByRole("heading",{name:"What are you working on today?"})).toBeVisible();
  await expect(page.getByRole("button",{name:"Applied Laboratory",exact:true})).toHaveAttribute("aria-pressed","true");
  await page.getByRole("link",{name:"Practice a Circuit",exact:false}).click();
  await expect(page).toHaveURL(/\/lab\/experiments\/rc-low-pass$/);
});

test("RC understanding saves authored reasoning and reveals the mechanism only on request", async ({page}) => {
  await page.goto("/lab/experiments/rc-low-pass");
  const compare = page.getByRole("button",{name:"내 생각과 원리 비교하기",exact:true});
  await expect(compare).toBeDisabled();
  await expect(page.getByText("IN은 저항 앞",{exact:false})).toHaveCount(0);
  await page.getByLabel("나의 정성적 예측",{exact:true}).fill("높은 주파수에서 출력이 줄어들 것 같다. Check the phase.");
  await compare.click();
  await expect(page.locator(".circuit-understanding [role=status]")).toContainText("−45°");
  await page.getByRole("button",{name:"English",exact:true}).click();
  await expect(page.getByLabel("My qualitative prediction",{exact:true})).toHaveValue("높은 주파수에서 출력이 줄어들 것 같다. Check the phase.");
  await page.reload();
  await expect(page.getByLabel("My qualitative prediction",{exact:true})).toHaveValue("높은 주파수에서 출력이 줄어들 것 같다. Check the phase.");
  await expect(page.getByText("IN is before the resistor",{exact:false})).toHaveCount(0);
  await page.getByRole("button",{name:"Compare my reasoning with the principle",exact:true}).click();
  await expect(page.locator(".circuit-understanding [role=status]")).toContainText("−45°");
});

test("schematic node selection requires distinct mapped nets and highlights only current virtual connectivity", async ({page}) => {
  await page.goto("/lab/breadboard");
  const input = page.getByRole("button",{name:"IN",exact:true});
  await expect(input).toBeDisabled();
  for (const [role,hole] of [["input","A.a5"],["output","A.a12"],["ground","A.BN5"]]) {
    await page.getByLabel("배치 도구",{exact:true}).selectOption(role);
    await page.getByRole("button",{name:`구멍 ${hole}`,exact:true}).click();
  }
  await input.click();
  await expect(page.getByRole("button",{name:"구멍 A.e5",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(page.getByRole("button",{name:"구멍 A.f5",exact:true})).toHaveAttribute("aria-pressed","false");
  await expect(page.locator(".mapping-feedback")).toContainText("전체 회로의 정답 판정");
  await page.getByLabel("배치 도구",{exact:true}).selectOption("output");
  await page.getByRole("button",{name:"구멍 A.b5",exact:true}).click();
  await expect(input).toBeDisabled();
});

test("student moves from RC entry through instrument help to bilingual observations and a separate investigation", async ({page}) => {
  await page.goto("/dashboard");
  await expect(page.locator(".task-entry-grid")).toContainText("아직 저장된 실험이 없습니다");
  await page.getByRole("link",{name:"회로 직접 연습하기",exact:false}).click();
  await page.getByRole("link",{name:"계측기 설정을 먼저 연습하기",exact:false}).click();
  await page.getByRole("button",{name:"Oscilloscope",exact:true}).click();
  await expect(page.locator(".scope-concepts")).toContainText("회로의 물리 전압은 변하지 않습니다");
  await page.getByRole("button",{name:"실험 응용",exact:true}).click();
  await expect(page.locator(".scope-concepts")).not.toBeVisible();
  await page.getByText("파형 설정: 무엇이 바뀌나요?",{exact:true}).click();
  await expect(page.getByLabel("Volts/div",{exact:true})).toBeVisible();
  await page.goto("/lab/experiments/rc-low-pass");
  await page.getByRole("button",{name:"예측 단계로 →",exact:true}).click();
  await page.getByLabel("예측 이득 (Vout/Vin)",{exact:true}).fill("0.8");
  await page.getByLabel("예측 위상차 (°)",{exact:true}).fill("-30");
  await page.getByLabel("예측 근거",{exact:true}).fill("나의 예측: compare identical circuit conditions.");
  await page.getByRole("button",{name:"예측 확인 후 설정하기 →",exact:true}).click();
  await page.getByRole("button",{name:"실험 단계로 →",exact:true}).click();
  await page.getByRole("button",{name:"실험 실행",exact:true}).click();
  const output = await page.getByTestId("rc-output").innerText();
  const before = await page.evaluate(() => localStorage.getItem("whylab.experiments.v1.rc-low-pass"));
  await page.getByRole("button",{name:"English",exact:true}).click();
  await expect(page.getByTestId("rc-output")).toHaveText(output);
  expect(await page.evaluate(() => localStorage.getItem("whylab.experiments.v1.rc-low-pass"))).toBe(before);
  await page.getByRole("button",{name:"Analyze results →",exact:true}).click();
  await page.getByRole("link",{name:"Investigate a voltage-reading discrepancy",exact:false}).click();
  await expect(page).toHaveURL(/case-01$/);
  await expect(page.getByLabel("Predicted result",{exact:true})).toBeVisible();
  await page.goto("/dashboard");
  await page.getByRole("link",{name:"Continue My Experiment",exact:false}).click();
  await expect(page).toHaveURL(/rc-low-pass$/);
  await expect(page.getByTestId("rc-output")).toHaveText(output);
});
