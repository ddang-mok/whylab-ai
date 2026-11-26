import {openLegacy} from "./helpers/import-flow";
import { test, expect } from "@playwright/test";
import ko from "../../src/lib/i18n/messages/ko.json" with { type: "json" };
import en from "../../src/lib/i18n/messages/en.json" with { type: "json" };
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
for (const locale of ["ko", "en"] as const) test.describe(`image detail ${locale}`, () => {
  test.use({
    locale: locale === "ko" ? "ko-KR" : "en-US"
  });
  test("mobile full-size image access preserves original bytes, authored notes and observation provenance", async ({
    page
  }) => {
    await page.setViewportSize({
      width: 390,
      height: 900
    });
    const m = locale === "ko" ? ko : en;
    let calls = 0;
    await page.route("**/api/tutor/prelab", route => {
      calls++;
      return route.abort();
    });
    await page.goto("/prelab");
    await page.getByLabel(m.m0596, {
      exact: true
    }).setInputFiles({
      name: "codec-fixture.png",
      mimeType: "image/png",
      buffer: png
    });
    await openLegacy(page);
    await page.getByLabel(m.m0603, {
      exact: true
    }).fill("My original observation — 값과 연결을 직접 확인한다.");
    const link = page.getByRole("link", {
      name: m.rc_image_full_size,
      exact: true
    });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noreferrer");
    const href = await link.getAttribute("href");
    expect(Buffer.from(await page.evaluate(async href => Array.from(new Uint8Array(await (await fetch(href!)).arrayBuffer())), href))).toEqual(png);
    const popupEvent = page.waitForEvent("popup");
    await link.click();
    const popup = await popupEvent;
    await popup.waitForURL(/blob:/);
    await popup.close();
    await openLegacy(page);
    await expect(page.getByLabel(m.m0603, {
      exact: true
    })).toHaveValue("My original observation — 값과 연결을 직접 확인한다.");
    await expect(page.getByTestId("prelab-summary")).toHaveCount(0);
    await page.getByRole("button", {
      name: m.m0601,
      exact: true
    }).click();
    await expect(link).toHaveCount(0);
    expect(calls).toBe(0);
  });
});
for (const locale of ["ko", "en"] as const) test.describe(`manual W1 connectivity ${locale}`, () => {
  test.use({
    locale: locale === "ko" ? "ko-KR" : "en-US"
  });
  test("output-ground wire bypasses C, blocks stale RC results and permits correction", async ({
    page
  }) => {
    const m = locale === "ko" ? ko : en;
    await page.setViewportSize({
      width: 390,
      height: 900
    });
    await page.goto("/lab/breadboard");
    const button = (name: string) => page.getByRole("button", {
      name,
      exact: true
    });
    const choose = async (kind: string, hole: string) => {
      await page.getByLabel(m.m0096, {
        exact: true
      }).selectOption(kind);
      await page.locator(`[id="bb-hole-${hole}"]`).click();
    };
    const part = async (kind: string, a: string, b: string) => {
      await choose(kind, a);
      await page.locator(`[id="bb-hole-${b}"]`).click();
    };
    for (const [role, hole] of [["input", "A.a5"], ["output", "A.a12"], ["ground", "A.BN5"]]) await choose(role, hole);
    await button(m.m0093).click();
    await part("resistor", "A.b5", "A.a12");
    await part("capacitor", "A.b12", "A.BN1");
    await button(m.m0093).click();
    await part("generator", "A.c5", "A.BN2");
    await button(m.m0093).click();
    await part("probe-input", "A.d5", "A.BN3");
    await part("probe-output", "A.c12", "A.BN4");
    await button(m.m0093).click();
    const authored = "Manual reviewer fixture: R Vin–Vout, C Vout–GND. 자동 인식 아님.";
    await page.getByLabel(m.m0131, {
      exact: true
    }).fill(authored);
    await button(m.m0136).click();
    await expect(page.getByTestId("breadboard-result")).toContainText("0.846733");
    await part("wire", "A.e12", "A.BN6");
    await button(m.m0127).click();
    await expect(page.locator('[data-code="short-circuit"]')).toContainText(m.m0939);
    await expect(page.locator('[data-code="same-node"]')).toContainText(m.m0940.replace("{p0}", m.m0932));
    await expect(button(m.m0136)).toBeDisabled();
    await expect(page.getByTestId("breadboard-result")).toHaveCount(0);
    await page.reload();
    await expect(page.getByLabel(m.m0131, {
      exact: true
    })).toHaveValue(authored);
    await button(m.m0127).click();
    await expect(page.locator('[data-code="short-circuit"]')).toBeVisible();
    await button(m.m0123.replace("{p0}", "6")).click();
    await button(m.m0127).click();
    await expect(page.locator('[data-code]')).toHaveCount(0);
    await button(m.m0136).click();
    await expect(page.getByTestId("breadboard-result")).toContainText("0.846733");
  });
});
