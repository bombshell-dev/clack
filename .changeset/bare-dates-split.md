---
"@clack/core": patch
---

Use the text between date segments as the separator for a detected locale. Locales that add text after the year, such as `bg-BG` and `mk-MK` (`15.03.2025 г.`), showed `г.` between every segment.
