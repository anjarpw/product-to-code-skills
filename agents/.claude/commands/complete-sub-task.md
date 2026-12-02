---
description: Complete one sub-task from the step 5 development plan, for example /complete-sub-task SUB-10.2.3. Stops before committing unless you add "commit".
argument-hint: "SUB-<story>.<task>.<n> [commit]"
---

Complete exactly one sub-task from `.aicontext/step-5-dev-plan/`.

Arguments: $ARGUMENTS

1. Take the sub-task ID (first word) from the arguments. If it is missing or not like `SUB-10.2.3`, ask for it and stop.
2. Find it: `grep -rn "^## <ID> " .aicontext/step-5-dev-plan`. If nothing is found, say so and stop. Read the whole task file it is in.
3. Read the design items listed in its Refs from `.aicontext/step-1-req-refinement/S1*C-req-refinement-prd.json`, `S2*C-architecture-design.json` and `S3*C-implementation-detail-guideline.json`.
4. If it has `Blocked by`, or an earlier sub-task it depends on is not ticked, stop and say what blocks it. Do nothing else.
5. Check `git status`. If there are uncommitted changes that are not yours, tell the user and stop.
6. Do only that sub-task, following its What to do text. Do not start the next sub-task. Do not change code outside its scope. Follow the rules in `.claude/rules/`.
7. Run every command in `quality_gates` from `S3*C-implementation-detail-guideline.json`. Fix failures that belong to this sub-task. If a failure does not, stop and report it.
8. Start the `code-review` agent on the uncommitted changes with the sub-task ID. Fix what it reports as a problem, or say why you decline.
9. Tick the sub-task's box in its task file.
10. If the arguments contain the word `commit`, make one commit with the sub-task's `Commit` message. Otherwise leave the changes uncommitted and print the message, so the user can review a few lines first.

Finish with: what changed (files and one line each), the gate results, the reviewer's findings, and the commit message.
