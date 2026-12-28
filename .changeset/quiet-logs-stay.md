---
"@clack/prompts": patch
---

Fix `taskLog` erasing earlier terminal output in CI and when the output is not a TTY. Messages are not printed there until the log completes, but their rows were erased anyway.
