---
"@clack/core": patch
---

Answering a confirm prompt with `y` or `n` no longer leaves an extra blank line. The confirm handler closed the prompt itself, and then the keypress handler closed it a second time, writing a second newline that answering with Enter never produced.
