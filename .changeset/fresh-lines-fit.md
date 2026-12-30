---
"@clack/prompts": patch
---

Fix how `stream` wraps chunks that contain a newline. It no longer breaks the line after such a chunk while there is still room, and no longer draws a second guide bar when a chunk starts with a newline.
