---
"@clack/core": patch
---

Ignore Space in `multiselect` when all options are disabled or the list is empty. This keeps locked selections intact and prevents an empty list from returning `[undefined]`.
