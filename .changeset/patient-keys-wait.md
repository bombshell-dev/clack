---
"@clack/core": patch
---

Fix prompts with an async `validate` when something happens before it resolves: typed keys no longer end up in the value, ctrl+c no longer crashes the prompt when the validation fails, and an aborted prompt is no longer drawn again.
