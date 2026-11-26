import {type Page} from "@playwright/test";
import type ko from "../../../src/lib/i18n/messages/ko.json";
import type {Topology} from "../../../src/lib/circuit-import/model";
import {openReview} from "./import-flow";
export async function manualGraph(page: Page, g: Topology, m: typeof ko) {
  await openReview(page);
  await page.getByRole("button", {
    name: m.ci_start,
    exact: true
  }).click();
  const labels = new Map<string, string>();
  for (const [i, n] of g.nodes.entries()) {
    const id = `N${i + 1}`;
    labels.set(n.id, id);
    await page.getByRole("button", {
      name: m.ci_add_node,
      exact: true
    }).click();
    await page.getByLabel(`${m.ci_label} ${id}`, {
      exact: true
    }).fill(n.label);
    await page.getByLabel(`${m.ci_evidence} ${id}`, {
      exact: true
    }).selectOption(n.evidence);
    await page.getByRole("checkbox", {
      name: `${m.ci_uncertain} · ${id}`,
      exact: true
    }).setChecked(n.uncertain);
  }
  for (const role of ["input", "output", "ground"] as const) await page.getByLabel(m[`ci_${role}`], {
    exact: true
  }).selectOption(labels.get(g.roles[role]!) ?? "");
  for (const [i, c] of g.components.entries()) {
    const id = `P${i + 1}`;
    await page.getByRole("button", {
      name: m.ci_add_part,
      exact: true
    }).click();
    await page.getByLabel(`${m.ci_kind} ${id}`, {
      exact: true
    }).selectOption(c.kind);
    await page.getByLabel(`${m.ci_a} ${id}`, {
      exact: true
    }).selectOption(labels.get(c.a!) ?? "");
    await page.getByLabel(`${m.ci_b} ${id}`, {
      exact: true
    }).selectOption(labels.get(c.b!) ?? "");
    if (c.valueSI !== null) await page.getByLabel(`${m.ci_value} ${id}`, {
      exact: true
    }).fill(String(c.valueSI));
    if (c.source) {
      await page.getByLabel(`${m.ci_waveform} ${id}`, {
        exact: true
      }).selectOption(c.source.waveform);
      await page.getByLabel(`${m.ci_load} ${id}`, {
        exact: true
      }).selectOption(c.source.loadReference);
      for (const [key, label] of [['frequencyHz', 'ci_frequency'], ['vpp', 'ci_vpp'], ['offsetV', 'ci_offset'], ['resistanceOhm', 'ci_rs']] as const) {
        const v = c.source[key];
        if (v !== null) await page.getByLabel(`${m[label]} ${id}`, {
          exact: true
        }).fill(String(v));
      }
    }
    await page.getByRole("checkbox", {
      name: `${m.ci_uncertain} · ${id}`,
      exact: true
    }).setChecked(c.uncertain);
  }
}
