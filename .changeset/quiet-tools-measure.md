---
"@clack/prompts": patch
---

Fix `taskLog` erasing the terminal output above it when messages contain ANSI codes such as colors, and leaving lines behind when they contain full-width characters.
