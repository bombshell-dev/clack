---
"@clack/prompts": patch
---

Fix `taskLog` handling of carriage-return (`\r`) updates so spinner and progress frames overwrite the current line in place instead of accumulating in the log buffer.
