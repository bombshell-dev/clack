---
"@clack/core": patch
"@clack/prompts": patch
---

Fall back to the default size of 80 columns and 20 rows when the output reports none or reports 0. `stream` now uses the same fallback, so it no longer puts every chunk on its own line when stdout is piped.
