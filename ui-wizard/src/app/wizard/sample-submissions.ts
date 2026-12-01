// Hardcoded sample data: three forms, several fields each, covering every field type.
import type { Submissions } from "@/components/wizard";

export const sampleSubmissions: Submissions = [
  {
    key: "q1",
    prompt: "Tell us about your shop.",
    weight: 1,
    status: "UNANSWERED",
    answers: {
      // text, single line
      "q1.name": { key: "q1.name", type: "text", label: "Shop name", required: true, skipped: true },
      // choice, with a free "Other" answer
      "q1.kind": {
        key: "q1.kind",
        type: "choice",
        label: "What do you sell?",
        required: true,
        allowOther: true,
        options: {
          food: { key: "food", label: "Food and drinks" },
          clothes: { key: "clothes", label: "Clothing" },
          hardware: { key: "hardware", label: "Hardware" },
        },
        skipped: true,
      },
      // scale
      "q1.wrong": {
        key: "q1.wrong",
        type: "scale",
        label: "How often is your stock count wrong?",
        from: 1,
        to: 5,
        step: 1,
        fromLabel: "Never",
        toLabel: "Every week",
        skipped: true,
      },
    },
  },
  {
    key: "q2",
    prompt: "What should the app help with?",
    weight: 0.8,
    status: "UNANSWERED",
    answers: {
      // checklist, with nested options and user-added items
      "q2.features": {
        key: "q2.features",
        type: "checklist",
        label: "Pick all that apply",
        required: true,
        allowAdd: true,
        options: {
          alerts: { key: "alerts", label: "Low-stock alerts" },
          suppliers: {
            key: "suppliers",
            label: "Supplier orders",
            children: { auto: { key: "auto", label: "Create orders automatically" } },
          },
          reports: { key: "reports", label: "Sales reports" },
        },
        skipped: true,
      },
      // proportion without a fixed total: any sum is accepted
      "q2.hours": {
        key: "q2.hours",
        type: "proportion",
        label: "Hours per week on each task",
        isTotalFixed: false,
        items: {
          count: { key: "count", label: "Counting stock" },
          order: { key: "order", label: "Ordering" },
        },
        skipped: true,
      },
      // proportion: shares must add up to `total`
      "q2.time": {
        key: "q2.time",
        type: "proportion",
        label: "Where does your time go today?",
        total: 100,
        allowAdd: true,
        items: {
          count: { key: "count", label: "Counting stock" },
          order: { key: "order", label: "Ordering" },
          sell: { key: "sell", label: "Selling" },
        },
        skipped: true,
      },
    },
  },
  {
    key: "q3",
    prompt: "Last details.",
    weight: 0.4,
    status: "UNANSWERED",
    answers: {
      // A field that already has an answer is shown pre-filled.
      "q3.shops": {
        key: "q3.shops",
        type: "choice",
        label: "Number of shops",
        options: {
          one: { key: "one", label: "One" },
          few: { key: "few", label: "2 to 5" },
          many: { key: "many", label: "More than 5" },
        },
        value: "one",
      },
      // number: one figure
      "q3.products": { key: "q3.products", type: "number", label: "How many products do you sell?", min: 1, step: 1, required: true, skipped: true },
      // range: an interval, from and to
      "q3.budget": { key: "q3.budget", type: "range", label: "Monthly budget", min: 0, unit: "USD", skipped: true },
      // text, multiline
      "q3.notes": { key: "q3.notes", type: "text", label: "Anything else we should know?", multiline: true, skipped: true },
    },
  },
];
