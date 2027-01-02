---
"@clack/prompts": patch
---

Run the `validate` option passed to `autocompleteMultiselect` on submit. It was accepted in the options type but never called, so custom rules like a maximum number of selections were silently ignored.
