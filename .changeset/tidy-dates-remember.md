---
"@clack/core": patch
---

Fix the date prompt returning an undefined value for years below 100 (such as `0099`), which were mapped onto 1900-1999 when the date was constructed.
