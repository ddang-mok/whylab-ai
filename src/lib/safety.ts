import { canonical } from "@/lib/i18n/canonical";
import type { SafetyLesson } from "./domain";
export const safetyWarning = canonical("m1393");
// Revision-specific IDs prevent old introductory checks from completing expanded lessons.
export const safetyLessons: readonly SafetyLesson[] = [
  {
    id: "110v-r2",
    title: canonical("m1394"),
    visual: canonical("m1395"),
    content: canonical("m1396"),
    scenario: canonical("m1397"),
    question: canonical("m1398"),
    options: [canonical("m1399"), canonical("m1400")],
    answer: 0,
    explanation: canonical("m1401"),
    concepts: [
      {
        label: canonical("m1402"),
        description: canonical("m1403"),
      },
      {
        label: canonical("m1404"),
        description: canonical("m1405"),
      },
      {
        label: canonical("m1406"),
        description: canonical("m1407"),
      },
    ],
  },
  {
    id: "220v-r2",
    title: canonical("m1408"),
    visual: canonical("m1409"),
    content: canonical("m1410"),
    scenario: canonical("m1411"),
    question: canonical("m1412"),
    options: [canonical("m1413"), canonical("m1414")],
    answer: 1,
    explanation: canonical("m1415"),
    concepts: [
      {
        label: canonical("m1416"),
        description: canonical("m1417"),
      },
      {
        label: canonical("m1418"),
        description: canonical("m1419"),
      },
      {
        label: canonical("m1420"),
        description: canonical("m1421"),
      },
    ],
  },
  {
    id: "comparison-r2",
    title: canonical("m1422"),
    visual: canonical("m1423"),
    content: canonical("m1424"),
    scenario: canonical("m1425"),
    question: canonical("m1426"),
    options: [canonical("m1427"), canonical("m1428")],
    answer: 1,
    explanation: canonical("m1429"),
    concepts: [
      {
        label: canonical("m1430"),
        description: canonical("m1431"),
      },
      {
        label: canonical("m0800"),
        description: canonical("m1432"),
      },
      {
        label: canonical("m1433"),
        description: canonical("m1434"),
      },
      {
        label: canonical("m1435"),
        description: canonical("m1436"),
      },
    ],
  },
  {
    id: "grounding-r2",
    title: canonical("m1437"),
    visual: canonical("m1438"),
    content: canonical("m1439"),
    scenario: canonical("m1440"),
    question: canonical("m1441"),
    options: [canonical("m1442"), canonical("m1443")],
    answer: 1,
    explanation: canonical("m1444"),
    concepts: [
      {
        label: canonical("m1445"),
        description: canonical("m1446"),
      },
      {
        label: canonical("m1447"),
        description: canonical("m1448"),
      },
      {
        label: canonical("m1449"),
        description: canonical("m1450"),
      },
      {
        label: canonical("m1451"),
        description: canonical("m1452"),
      },
      {
        label: canonical("m1453"),
        description: canonical("m1454"),
      },
      {
        label: canonical("m1455"),
        description: canonical("m1456"),
      },
    ],
  },
  {
    id: "protection-r2",
    title: canonical("m1457"),
    visual: canonical("m1458"),
    content: canonical("m1459"),
    scenario: canonical("m1460"),
    question: canonical("m1461"),
    options: [canonical("m1462"), canonical("m1463")],
    answer: 0,
    explanation: canonical("m1464"),
    concepts: [
      {
        label: canonical("m1465"),
        description: canonical("m1466"),
      },
      {
        label: canonical("m1467"),
        description: canonical("m1468"),
      },
      {
        label: canonical("m1469"),
        description: canonical("m1470"),
      },
      {
        label: canonical("m1471"),
        description: canonical("m1472"),
      },
    ],
  },
  {
    id: "prelab-r2",
    title: canonical("m1473"),
    visual: canonical("m1474"),
    content: canonical("m1475"),
    scenario: canonical("m1476"),
    question: canonical("m1477"),
    options: [canonical("m1478"), canonical("m1479")],
    answer: 0,
    explanation: canonical("m1480"),
    concepts: [
      {
        label: canonical("m1481"),
        description: canonical("m1482"),
      },
      {
        label: canonical("m1483"),
        description: canonical("m1484"),
      },
      {
        label: canonical("m1485"),
        description: canonical("m1486"),
      },
      {
        label: canonical("m1487"),
        description: canonical("m1488"),
      },
    ],
  },
];
export function gradeSafetyAnswer(
  lesson: SafetyLesson,
  answer: number,
): boolean {
  return (
    Number.isInteger(answer) &&
    answer >= 0 &&
    answer < lesson.options.length &&
    answer === lesson.answer
  );
}
export function safetyCompletion(ids: readonly string[]) {
  return safetyLessons.filter((x) => ids.includes(x.id)).length;
}
