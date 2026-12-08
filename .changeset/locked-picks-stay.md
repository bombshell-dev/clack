---
"@clack/core": patch
---

The `a` (select all) and `i` (invert) keys in `MultiSelectPrompt` now leave a disabled option that is listed in `initialValues` selected, instead of dropping it from the value.
