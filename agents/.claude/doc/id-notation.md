# ID notation

## Format (steps 1 to 3)

A prefix of at least three capital letters, a hyphen and a three-digit number, such as `REQ-001`.

- Number each kind on its own, from `001`, and never reuse a number.
- A later step refers to an earlier item by its own ID; it never renumbers it.

## Step 1: requirement refinement

| Prefix | Identifies |
|---|---|
| `QRQ-` | question |
| `ACT-` | actor |
| `DOM-` | domain |
| `ENT-` | entity |
| `REQ-` | requirement |
| `ACC-` | acceptance criterion |
| `NFR-` | non-functional requirement |
| `DOD-` | definition of done item |

## Step 2: architecture

| Prefix | Identifies |
|---|---|
| `QAR-` | question |
| `ADR-` | architecture decision |
| `USC-` | use case |
| `API-` | endpoint |
| `SVC-` | external managed service |
| `CTY-` | content type |

## Step 3: implementation detail

| Prefix | Identifies |
|---|---|
| `QIM-` | question |
| `CONV-` | coding convention |

That is 15 kinds: 12 for items in the results and 3 for questions.

## Step 5: development plan

Step 5 numbers by position in the plan, so it does not follow the format above.

| Pattern | Identifies |
|---|---|
| `EPIC-1` | the project |
| `STORY-<n>` | story |
| `TASK-<n>.<m>` | task |
| `SUB-<n>.<m>.<k>` | sub-task, one commit |
| `OI-<n>` | open issue |

## Where each is defined

| What | Where |
|---|---|
| Rules the agent follows | "ID notation" in the `SKILL.md` of steps 1 to 3; step 5 in its `SKILL.md` and `format.md` |
| Types | `output.types.ts` of steps 1 to 3. They fix only the prefix, not the number |
| Question keys | `Question.key`, a plain string with no type of its own |

Nothing checks the format automatically.

## Renamed prefixes

Files made before the rename use the old ones.

| Old | New |
|---|---|
| `AC-` | `ACC-` |
| `UC-` | `USC-` |
| `CT-` | `CTY-` |
| `Q-` | `QRQ-` |
| `W-` | `QAR-` |
| `T-` | `QIM-` |

A workspace keeps the copy of `.claude` it was set up with, so it keeps the old prefixes until that copy is replaced.
