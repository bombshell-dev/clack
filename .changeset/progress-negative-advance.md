---
'@clack/prompts': patch
---

Clamp the progress value at zero when `advance()` is called with a negative step, instead of throwing a `RangeError` when rendering the bar.
