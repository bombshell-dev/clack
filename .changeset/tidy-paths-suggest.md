---
"@clack/prompts": patch
---

Fix the `path` prompt showing no suggestions when the typed path contains a `.` segment (e.g. `./src` or `/tmp/./f`) by normalizing the input before matching.
