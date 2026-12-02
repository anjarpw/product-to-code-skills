---
description: Run steps 1 to 5 in order, stopping when an input is missing or a step reports a blocking gap. Example: /run-pipeline docs/prd.md
argument-hint: "<path to the PRD>"
disable-model-invocation: true
---

Run the pipeline on the PRD at: $ARGUMENTS

Run these skills one at a time, in order, with the Skill tool. Steps 1 to 3 run as a loop: the step writes questions to a file such as `.aicontext/step-1-req-refinement/S101A-req-refinement-wizard-questions.json`; show them to the user, take the replies as Submissions (a B file, see the general-questioner skill), then run the step again. It either writes more questions (another A file) or finishes with the C file. Repeat until the C file exists. Wait for the user between phases and steps.

1. `step-1-req-refinement` with the PRD path.
2. `step-2-architecture`
3. `step-3-implementation-detail`
4. `step-4-deliverables`, then the `deliverable-reviewer` agent on `.aicontext/step-4-deliverables/`.
5. `step-5-dev-plan`, then the `plan-checker` agent on `.aicontext/step-5-dev-plan/`.

Before each step, check that the files it needs exist in `.aicontext/` and that the recorded input hash still matches. If not, say which earlier step to rerun and stop. If a step ends with a blocking gap, stop and show it. Do not skip a step or guess an answer the user should give.

End with the list of files produced and the first sub-task that can be started.
