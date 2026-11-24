import fs from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
const traverse = traverseModule.default ?? traverseModule;
const ko = JSON.parse(fs.readFileSync("src/lib/i18n/messages/ko.json")),
  en = JSON.parse(fs.readFileSync("src/lib/i18n/messages/en.json"));
const errors = [];
// Public names, abbreviations, units, equations and native language labels are shared.
const sharedJsxCopy = new Set([
  "Don't Just Measure. Understand Why.",
  "WhyLab AI · Don't Just Measure. Understand Why.",
  "WhyLab",
  "English",
  "DC Power Supply",
  "Oscilloscope",
  "Digital Multimeter",
  "Function Generator",
  "Vpp",
  "High-Z",
  "V/div",
  "ms/div",
  "div",
  "KiB",
  "Volts/div",
  "Time/div",
  "|H| = 1/√(1+(ωRC)²) · ∠H = −atan(ωRC)",
]);
const placeholders = (v) =>
  Array.from(v.matchAll(/\{p\d+\}/g), (m) => m[0])
    .sort()
    .join(",");
for (const id of new Set([...Object.keys(ko), ...Object.keys(en)])) {
  if (
    typeof ko[id] !== "string" ||
    !ko[id].trim() ||
    typeof en[id] !== "string" ||
    !en[id].trim()
  )
    errors.push(`Missing/empty translation ${id}`);
  else {
    if (/[가-힣]/.test(en[id]))
      errors.push(`Untranslated English message ${id}`);
    if (placeholders(ko[id]) !== placeholders(en[id]))
      errors.push(`Placeholder mismatch ${id}`);
  }
}
const englishBySource = new Map();
for (const [id, source] of Object.entries(ko)) {
  const english = en[id]?.trim().toLowerCase();
  if (englishBySource.has(source) && englishBySource.get(source) !== english)
    errors.push(`Ambiguous canonical translation ${id}`);
  englishBySource.set(source, english);
}
const walk = (p) =>
  fs
    .readdirSync(p, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(p, e.name)) : [path.join(p, e.name)],
    );
for (const file of walk("src").filter(
  (f) => /\.tsx?$/.test(f) && !f.endsWith(".test.ts"),
)) {
  const ast = parse(fs.readFileSync(file, "utf8"), {
    sourceType: "module",
    plugins: ["typescript", "jsx"],
  });
  traverse(ast, {
    StringLiteral(p) {
      if (p.parent.type === "ObjectProperty" && p.key === "key") return;
      if (/[가-힣]/.test(p.node.value) && p.node.value !== "한국어")
        errors.push(`Uncatalogued text ${file}:${p.node.loc?.start.line}`);
    },
    JSXText(p) {
      const text = p.node.value.replace(/\s+/g, " ").trim();
      if (/[A-Za-z]{3}/.test(text) && !sharedJsxCopy.has(text))
        errors.push(
          `Uncatalogued English JSX copy ${file}:${p.node.loc?.start.line}: ${text}`,
        );
      if (/[가-힣]/.test(p.node.value) && p.node.value.trim() !== "한국어")
        errors.push(`Uncatalogued JSX text ${file}:${p.node.loc?.start.line}`);
    },
    TemplateElement(p) {
      if (/[가-힣]/.test(p.node.value.cooked || ""))
        errors.push(`Uncatalogued template ${file}:${p.node.loc?.start.line}`);
    },
    CallExpression(p) {
      if (
        p.node.callee.type === "Identifier" &&
        ["canonical", "message"].includes(p.node.callee.name) &&
        p.node.arguments[0]?.type === "StringLiteral" &&
        !(p.node.arguments[0].value in ko)
      )
        errors.push(`Unknown message ID ${file}:${p.node.arguments[0].value}`);
    },
  });
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `Localization coverage passed: ${Object.keys(ko).length} matching ko/en messages; placeholders and source references checked.`,
);
