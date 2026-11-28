# Secrets and sensitive data

- Never read, print, copy or summarise the contents of `.env` files, private keys, tokens, passwords or connection strings with real values. `.env.example` with placeholder values is fine.
- Never write real secrets or personal data into generated files: PRDs, plans, task files, migrations, seed data, samples, examples or commit messages. Use obvious placeholders such as `<DATABASE_URL>` or `example@example.com`.
- Name a secret by its variable name and say where it is configured. Do not repeat the value, even if the user pastes it.
- If a file you were asked to read turns out to hold secrets, stop reading it, say so, and ask for a redacted copy.
- Settings in `settings.json` deny reading the common secret files. That is the enforcement; this rule explains why.
