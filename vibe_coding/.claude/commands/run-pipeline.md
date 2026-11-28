---
description: Run steps 1 to 5 in order, stopping when an input is missing or a step reports a blocking gap. Example: /run-pipeline docs/prd.md
argument-hint: "<path to the PRD>"
disable-model-invocation: true
---

Run the pipeline on the PRD at: $ARGUMENTS

Run these skills one at a time, in order, with the Skill tool. Each step asks its own questions, so wait for the user between them.

1. `step-1-extract-prd` with the PRD path.
2. `step-2-architecturize`
3. `step-3-refined-technical-guideline`
4. `step-4-generate`, then the `deliverable-reviewer` agent on `.aicontext/step-4-deliverables/`.
5. `step-5-build-dev-plan`, then the `plan-checker` agent on `.aicontext/step-5-dev-plan/`.

Before each step, check that the files it needs exist in `.aicontext/` and that the recorded input hash still matches. If not, say which earlier step to rerun and stop. If a step ends with a blocking gap, stop and show it. Do not skip a step or guess an answer the user should give.

End with the list of files produced and the first sub-task that can be started.
