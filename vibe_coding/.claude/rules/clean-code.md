# Clean Code

Short form of `.claude/doc/clean-code.md`.

- Names say what a thing is or does. Use the words of the domain, not abbreviations.
- A function does one thing at one level of abstraction. If you need "and" to describe it, split it.
- Keep functions small, with few parameters. Prefer returning a result over changing shared state.
- No comments that repeat the code. A comment explains why, never what.
- Handle errors with explicit types or exceptions, not silent defaults or magic values.
- Tests are fast, independent, repeatable, self-checking and written at the right time (F.I.R.S.T.). One behaviour per test.
- Simple design: passes the tests, no duplication, says what it means, no extra parts.
- Do not mix formatting changes with logic changes in one commit.
