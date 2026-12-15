---
"@clack/core": patch
---

Fix `block()` (used by `spinner` and `progress`) leaving stdin in raw mode on Windows, which stopped Ctrl+C from sending SIGINT after a spinner. Raw mode is now restored once the paused input has stopped reading, so a following prompt still gets keyboard input.
