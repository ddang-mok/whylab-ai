import { test, expect, type Page } from "@playwright/test";
async function tab(page: Page, name: string) {
  await page
    .getByRole("navigation", { name: "가상 계측기", exact: true })
    .getByRole("button", { name, exact: true })
    .click();
}
async function slide(page: Page, name: string, value: string) {
  await page.getByRole("slider", { name, exact: true }).fill(value);
}
async function reading(page: Page, id: string) {
  return (await page.getByTestId(id).textContent()) ?? "";
}
async function curve(page: Page) {
  return page.locator(".recharts-line-curve").last().getAttribute("d");
}
test("supply controls change readbacks, states and independent channel settings", async ({
  page,
}) => {
  await page.goto("/lab/instruments");
  await expect(page.getByTestId("supply-voltage")).toHaveText("5.0000 V");
  await slide(page, "설정 전압 (V)", "6");
  await expect(page.getByTestId("supply-voltage")).toHaveText("6.0000 V");
  await slide(page, "전류 제한 (A)", "0.002");
  await expect(page.getByTestId("supply-state")).toHaveText("CC");
  await expect(page.getByTestId("supply-voltage")).toHaveText("2.0000 V");
  await slide(page, "가상 부하 (Ω)", "100");
  await expect(page.getByTestId("supply-voltage")).toHaveText("0.2000 V");
  await slide(page, "전류 제한 (A)", "0.5");
  await expect(page.getByTestId("supply-state")).toHaveText("CV");
  await page.getByRole("button", { name: "전원 출력 ON", exact: true }).click();
  await expect(page.getByTestId("supply-voltage")).toHaveText("0.0000 V");
  await page.getByLabel("전원 채널", { exact: true }).selectOption("1");
  await expect(
    page.getByRole("slider", { name: "설정 전압 (V)", exact: true }),
  ).toHaveValue("3");
  await page
    .getByRole("button", { name: "전원 출력 OFF", exact: true })
    .click();
  await expect(page.getByTestId("supply-voltage")).toHaveText("3.0000 V");
  await page.getByLabel("전원 채널", { exact: true }).selectOption("0");
  await expect(
    page.getByRole("slider", { name: "설정 전압 (V)", exact: true }),
  ).toHaveValue("6");
});
test("teaching supply rejects aggregate and per-channel power excess without stale readings", async ({
  page,
}) => {
  await page.goto("/lab/instruments");
  for (const ch of ["0", "1"]) {
    await page.getByLabel("전원 채널", { exact: true }).selectOption(ch);
    await slide(page, "설정 전압 (V)", "12");
    await slide(page, "전류 제한 (A)", "0.5");
    await slide(page, "가상 부하 (Ω)", "48");
  }
  await page
    .getByRole("button", { name: "전원 출력 OFF", exact: true })
    .click();
  await expect(
    page.getByRole("alert", { name: "시뮬레이션 오류" }),
  ).toContainText("총 전력 4 W 초과");
  await expect(page.getByTestId("supply-voltage")).toHaveCount(0);
  await page.getByRole("button", { name: "전원 출력 ON", exact: true }).click();
  await page.getByLabel("전원 채널", { exact: true }).selectOption("0");
  await slide(page, "가상 부하 (Ω)", "24");
  await expect(
    page.getByRole("alert", { name: "시뮬레이션 오류" }),
  ).toContainText("채널 전력 3 W 초과");
});
test("generator waveform, frequency, amplitude, offset, load and channel controls have modeled effects", async ({
  page,
}) => {
  await page.goto("/lab/instruments");
  await tab(page, "Function Generator");
  const initial = await reading(page, "vrms");
  await page.getByLabel("파형", { exact: true }).selectOption("square");
  await expect(page.getByTestId("vrms")).not.toHaveText(initial);
  await slide(page, "발생 주파수 (Hz)", "300");
  await expect(page.getByText("300 Hz", { exact: true })).toBeVisible();
  const vpp = await reading(page, "vpp");
  await slide(page, "설정 Vpp (V)", "3");
  await expect(page.getByTestId("vpp")).not.toHaveText(vpp);
  const mean = await reading(page, "mean");
  await slide(page, "DC 오프셋 (V)", "2");
  await expect(page.getByTestId("mean")).not.toHaveText(mean);
  const before = Number.parseFloat(await reading(page, "vpp"));
  await page
    .getByLabel("출력 부하 기준", { exact: true })
    .selectOption("50-ohm");
  expect(Number.parseFloat(await reading(page, "vpp"))).toBeCloseTo(
    before * 2,
    3,
  );
  const loaded = await reading(page, "vpp");
  await slide(page, "발생기 가상 부하 (Ω)", "100");
  await expect(page.getByTestId("vpp")).not.toHaveText(loaded);
  await page.getByRole("button", { name: "신호 출력 ON", exact: true }).click();
  await expect(page.getByTestId("vpp")).toHaveText("0.0000 V");
  await page.getByLabel("발생기 채널", { exact: true }).selectOption("1");
  await expect(page.getByText("200 Hz", { exact: true })).toBeVisible();
  await page.getByLabel("발생기 채널", { exact: true }).selectOption("0");
  await expect(
    page.getByRole("slider", { name: "발생 주파수 (Hz)", exact: true }),
  ).toHaveValue("300");
  await slide(page, "설정 Vpp (V)", "10");
  await expect(
    page.getByRole("alert", { name: "시뮬레이션 오류" }),
  ).toContainText("오프셋");
});
test("scope display, trigger, coupling and probe effects stay separate from source physics", async ({
  page,
}) => {
  await page.goto("/lab/instruments");
  await tab(page, "Oscilloscope");
  const vpp = await reading(page, "vpp");
  let path = await curve(page);
  await page.getByLabel("Volts/div", { exact: true }).selectOption("2");
  await expect(page.locator(".recharts-line-curve").last()).not.toHaveAttribute(
    "d",
    path!,
  );
  await expect(page.getByTestId("vpp")).toHaveText(vpp);
  for (const action of [
    async () =>
      page.getByLabel("Time/div", { exact: true }).selectOption("0.002"),
    async () => slide(page, "수직 위치 (div)", "1"),
    async () => slide(page, "수평 위치 (ms)", "1"),
    async () => slide(page, "트리거 레벨 (V)", "0.5"),
    async () =>
      page.getByLabel("트리거 기울기", { exact: true }).selectOption("falling"),
  ]) {
    path = await curve(page);
    await action();
    await expect(
      page.locator(".recharts-line-curve").last(),
    ).not.toHaveAttribute("d", path!);
    await expect(page.getByTestId("vpp")).toHaveText(vpp);
  }
  await page.getByLabel("트리거 소스", { exact: true }).selectOption("1");
  await expect(page.getByTestId("trigger-status")).toContainText("미검출");
  await slide(page, "트리거 레벨 (V)", "0");
  await expect(page.getByTestId("trigger-status")).toHaveText("트리거 검출");
  await page.getByLabel("커플링", { exact: true }).selectOption("AC");
  await expect(page.getByTestId("mean")).toHaveText("0.0000 V");
  await page
    .getByLabel("가상 프로브 실제 비율", { exact: true })
    .selectOption("10");
  await expect(
    page.getByRole("status", { name: /프로브 경고|측정 경고/ }),
  ).toContainText("불일치");
  const mismatched = Number.parseFloat(await reading(page, "vpp"));
  await page.getByLabel("프로브 표시 보정", { exact: true }).selectOption("10");
  expect(Number.parseFloat(await reading(page, "vpp"))).toBeCloseTo(
    mismatched * 10,
    3,
  );
  await expect(
    page.getByRole("status", { name: /프로브 경고|측정 경고/ }),
  ).toHaveCount(0);
  await page.getByLabel("관찰 채널", { exact: true }).selectOption("1");
  await expect(page.getByText("200 Hz", { exact: true })).toBeVisible();
  await expect(page.getByRole("option", { name: /50 Ω 입력/ })).toHaveCount(0);
});
test("DMM modes, ranges, terminals and resistance scenarios produce readings or explicit blocks", async ({
  page,
}) => {
  await page.goto("/lab/instruments");
  await tab(page, "Digital Multimeter");
  const dc = await reading(page, "meter-reading");
  await page.getByLabel("측정 기능", { exact: true }).selectOption("ACV");
  await expect(page.getByTestId("meter-reading")).not.toHaveText(dc);
  await page.getByLabel("측정 기능", { exact: true }).selectOption("DCI");
  await expect(
    page.getByRole("status", { name: /프로브 경고|측정 경고/ }),
  ).toContainText("단자");
  await page.getByLabel("가상 단자", { exact: true }).selectOption("A");
  await expect(
    page.getByRole("status", { name: /프로브 경고|측정 경고/ }),
  ).toHaveCount(0);
  const current = await reading(page, "meter-reading");
  await page.getByLabel("측정 기능", { exact: true }).selectOption("ACI");
  await expect(page.getByTestId("meter-reading")).not.toHaveText(current);
  await page.getByLabel("측정 대상", { exact: true }).selectOption("supply-1");
  await page.getByLabel("측정 기능", { exact: true }).selectOption("DCI");
  await page.getByLabel("측정 범위", { exact: true }).selectOption("0.001");
  await expect(
    page.getByRole("status", { name: /프로브 경고|측정 경고/ }),
  ).toContainText("OL");
  await page.getByLabel("측정 기능", { exact: true }).selectOption("RES");
  await page.getByLabel("가상 단자", { exact: true }).selectOption("VΩ");
  await expect(
    page.getByRole("status", { name: /프로브 경고|측정 경고/ }),
  ).toContainText("에너지");
  await page.getByLabel("측정 대상", { exact: true }).selectOption("resistor");
  await expect(page.getByTestId("meter-reading")).toHaveText("1002.00 Ω");
  await slide(page, "리드 한 개 저항 (Ω)", "3");
  await expect(page.getByTestId("meter-reading")).toHaveText("1006.00 Ω");
  await slide(page, "수동 저항 (Ω)", "500");
  await expect(page.getByTestId("meter-reading")).toHaveText("506.000 Ω");
  await page.getByLabel("저항 측정 방식", { exact: true }).selectOption("4");
  await expect(
    page.getByRole("status", { name: /프로브 경고|측정 경고/ }),
  ).toContainText("단자");
  await page.getByLabel("가상 단자", { exact: true }).selectOption("4W");
  await expect(page.getByTestId("meter-reading")).toHaveText("500.000 Ω");
  await page
    .getByLabel("추가 외부·저장 에너지 가능성", { exact: true })
    .check();
  await expect(
    page.getByRole("status", { name: /프로브 경고|측정 경고/ }),
  ).toContainText("에너지");
  await page
    .getByLabel("추가 외부·저장 에너지 가능성", { exact: true })
    .uncheck();
  await page.getByLabel("측정 범위", { exact: true }).selectOption("100");
  await expect(
    page.getByRole("status", { name: /프로브 경고|측정 경고/ }),
  ).toContainText("OL");
});
test("mobile bench is reachable and all four panels fit without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lab");
  await page
    .getByRole("link", { name: "교육용 가상 계측기 4종 열기 →", exact: true })
    .click();
  for (const name of [
    "DC Power Supply",
    "Oscilloscope",
    "Digital Multimeter",
    "Function Generator",
  ]) {
    await tab(page, name);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await expect(
    page.getByText("실제 장비 재현은 공식 검증 대기로 제공하지 않습니다.", {
      exact: false,
    }),
  ).toBeVisible();
  await page.screenshot({
    path: "/tmp/whylab-virtual-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await tab(page, "Oscilloscope");
  await page.screenshot({
    path: "/tmp/whylab-virtual-desktop.png",
    fullPage: true,
  });
});
