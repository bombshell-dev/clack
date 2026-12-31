---
"@clack/prompts": patch
---

Truncate long `box` titles by display width, so a title with wide characters (such as CJK) no longer throws a `RangeError` or pushes the border out of line.
