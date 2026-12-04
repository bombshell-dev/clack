---
"@clack/prompts": patch
---

Fix `path` treating a symlink to a directory as a file. Symlinked directories can now be selected with `directory: true`, and their contents are listed when one is used as `root` or `initialValue`.
