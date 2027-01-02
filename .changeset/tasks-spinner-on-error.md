---
"@clack/prompts": patch
---

Stop the spinner in `tasks()` when a task throws. The error still propagates, but the spinner interval and its process listeners are now cleaned up instead of running on after the caller catches the error.
