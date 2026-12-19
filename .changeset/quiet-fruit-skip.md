---
"@clack/core": patch
---

Fixes `autocomplete` and `autocompleteMultiselect` starting on a disabled option. When the first option is disabled, the prompt now starts on the first enabled option instead, so pressing Enter (or Tab in `autocompleteMultiselect`) no longer submits or toggles a disabled value. A disabled `initialValue` is no longer selected in `autocomplete`; disabled `initialValues` in `autocompleteMultiselect` stay selected as before.
