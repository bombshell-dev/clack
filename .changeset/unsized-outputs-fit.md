---
"@clack/core": patch
"@clack/prompts": patch
---

Use the default width when the output has none. `stream` no longer puts every chunk on its own line when stdout is piped, and terminals that report 0 columns no longer get one character per line or a crash in `box`.
