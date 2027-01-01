# @clack/core

## 1.6.2

### Patch Changes

- [#672](https://github.com/bombshell-dev/clack/pull/672) [`1ddebef`](https://github.com/bombshell-dev/clack/commit/1ddebef8a99231edef9e0ca7a58d590051aa0a8d) Thanks [@sameerkali](https://github.com/sameerkali)! - Use the text between date segments as the separator for a detected locale. Locales that add text after the year, such as `bg-BG` and `mk-MK` (`15.03.2025 г.`), showed `г.` between every segment.

- [#667](https://github.com/bombshell-dev/clack/pull/667) [`e449d9f`](https://github.com/bombshell-dev/clack/commit/e449d9f018b467ace3bed68ae5e64f77b549657e) Thanks [@Blaxk-C137](https://github.com/Blaxk-C137)! - Validate the `defaultValue` of `text` and `multiline` prompts when submitting empty input, instead of validating the empty value that will not be returned.

- [#690](https://github.com/bombshell-dev/clack/pull/690) [`13b053c`](https://github.com/bombshell-dev/clack/commit/13b053c8a4cf59a2ec2fe383e3c4aa4b57fea4c3) Thanks [@ksuvar](https://github.com/ksuvar)! - Keep the input cursor at the edit position after a validation error.

- [#691](https://github.com/bombshell-dev/clack/pull/691) [`813c762`](https://github.com/bombshell-dev/clack/commit/813c7626e4720f44e3ae515a1edb6aff5f7cf7f6) Thanks [@MumuTW](https://github.com/MumuTW)! - Do not toggle a selection in `multiselect` when all options are disabled or the list is empty. This keeps locked selections intact and prevents an empty list from returning `[undefined]`.

- [#695](https://github.com/bombshell-dev/clack/pull/695) [`b17ec91`](https://github.com/bombshell-dev/clack/commit/b17ec917b77af3ac709d3c32922495522280fb1d) Thanks [@43081j](https://github.com/43081j)! - Handle clamping of values in date prompt once a value has been entered.

- [#674](https://github.com/bombshell-dev/clack/pull/674) [`6335d09`](https://github.com/bombshell-dev/clack/commit/6335d09de16202e48ddb7f3465546d8578b56bb7) Thanks [@ksuvar](https://github.com/ksuvar)! - Fall back to the default size of 80 columns and 20 rows when the output reports none or reports 0. `stream` now uses the same fallback, so it no longer puts every chunk on its own line when stdout is piped.

## 1.6.1

### Patch Changes

- [#638](https://github.com/bombshell-dev/clack/pull/638) [`5f27460`](https://github.com/bombshell-dev/clack/commit/5f274603f0a4c15633d46b1060eb1d4eb69609f2) Thanks [@kuldeepsinh19](https://github.com/kuldeepsinh19)! - Stop the multi-line prompt from inserting control characters into its value, such as the DEL sent by backspace at the start of the input or the characters sent by ctrl+key combinations.

- [#662](https://github.com/bombshell-dev/clack/pull/662) [`1cdc0b1`](https://github.com/bombshell-dev/clack/commit/1cdc0b19319d5410e07424b2e1a06caf01b01cf3) Thanks [@43081j](https://github.com/43081j)! - Enforce max length on years in date prompts, i.e. so you can no longer enter more than a 4 digit year.

- [#654](https://github.com/bombshell-dev/clack/pull/654) [`45d0293`](https://github.com/bombshell-dev/clack/commit/45d0293b709a3fe66c15773c4620bcae31a5267b) Thanks [@kuldeepsinh19](https://github.com/kuldeepsinh19)! - Let the date prompt accept days 30 and 31 when typed: a `3` in the day segment now waits for a second digit instead of being completed as `03` and moving on.

- [#660](https://github.com/bombshell-dev/clack/pull/660) [`e763a5f`](https://github.com/bombshell-dev/clack/commit/e763a5fd44b4faa01faec12f38bcc4304f31919a) Thanks [@phatstraws](https://github.com/phatstraws)! - The `a` (select all) and `i` (invert) keys in `MultiSelectPrompt` now leave a disabled option that is listed in `initialValues` selected, instead of dropping it from the value.

- [#666](https://github.com/bombshell-dev/clack/pull/666) [`fc33f31`](https://github.com/bombshell-dev/clack/commit/fc33f31f4e18cfeaa5e20b79e5cfcad4746415bb) Thanks [@inj-src](https://github.com/inj-src)! - Start `autocomplete` and `autocompleteMultiselect` on the first enabled option instead of a disabled one, and have `autocomplete` select the focused option when `initialValue` is disabled or not in the options.

- [#623](https://github.com/bombshell-dev/clack/pull/623) [`cc90579`](https://github.com/bombshell-dev/clack/commit/cc905794b50e12d7f74fb4493fbe4d8f43d61ab5) Thanks [@MFA-G](https://github.com/MFA-G)! - Cancel a prompt when its input stream ends (e.g. stdin is `/dev/null` or piped input runs out) instead of leaving the returned promise pending forever.

- [#647](https://github.com/bombshell-dev/clack/pull/647) [`7b34842`](https://github.com/bombshell-dev/clack/commit/7b348428438e0d7dcc74fad566d844407c05c6fb) Thanks [@43081j](https://github.com/43081j)! - Render cancelled frame when aborted by a signal. When cancelling a prompt, we render a final frame to allow for cancellation messages. Signal abortions were missing this logic.

- [#649](https://github.com/bombshell-dev/clack/pull/649) [`8f21c2d`](https://github.com/bombshell-dev/clack/commit/8f21c2d31227ecdd57bf035ae025bdab485068c4) Thanks [@kuldeepsinh19](https://github.com/kuldeepsinh19)! - Draw the autocomplete text cursor at the typing position instead of at the index of the focused option.

- [#658](https://github.com/bombshell-dev/clack/pull/658) [`aa69814`](https://github.com/bombshell-dev/clack/commit/aa69814f545377e51aa0cf62ab5826cc33bcd3fc) Thanks [@ronavkarumsi04](https://github.com/ronavkarumsi04)! - Show errors thrown by a `validate` function (or rejected by an async one) as the validation message instead of crashing the prompt.

- [#669](https://github.com/bombshell-dev/clack/pull/669) [`29bd3c0`](https://github.com/bombshell-dev/clack/commit/29bd3c04f93999530e204cf55d1e650ede98d1fe) Thanks [@imharjot](https://github.com/imharjot)! - Stop the `text` and `autocomplete` prompts from splitting emoji and other astral characters in half when the cursor is on them.

- [#641](https://github.com/bombshell-dev/clack/pull/641) [`549f7df`](https://github.com/bombshell-dev/clack/commit/549f7df14f74dd55a24a1fd5c00ead12ff102061) Thanks [@kuldeepsinh19](https://github.com/kuldeepsinh19)! - Stop the multi-line prompt from splitting emoji and other astral characters in half when typing after them, deleting them or moving the cursor over them.

## 1.6.0

### Minor Changes

- [#622](https://github.com/bombshell-dev/clack/pull/622) [`1835f41`](https://github.com/bombshell-dev/clack/commit/1835f415776dda400cfece4365ec66380be12f71) Thanks [@btea](https://github.com/btea)! - Add support for disabled `selectKey` options: they are rendered dimmed, cannot be selected by keypress, and are ignored when set as the initial value.

### Patch Changes

- [#610](https://github.com/bombshell-dev/clack/pull/610) [`be35482`](https://github.com/bombshell-dev/clack/commit/be3548250f7ee90bcb8e31637d87571b68e35f50) Thanks [@43081j](https://github.com/43081j)! - Update sisteransi to 2.x (ESM only).

- [#631](https://github.com/bombshell-dev/clack/pull/631) [`9053625`](https://github.com/bombshell-dev/clack/commit/90536254aa475dcdcd02cde10ba88ca654e437fd) Thanks [@43081j](https://github.com/43081j)! - Account for escape sequences in prefixes during line wrapping. Very narrow outputs will now render correctly.

- [#608](https://github.com/bombshell-dev/clack/pull/608) [`f2bc46b`](https://github.com/bombshell-dev/clack/commit/f2bc46b5a3a83139d75099caacdb07c3d8b77b97) Thanks [@kai-natori](https://github.com/kai-natori)! - Treat an ideographic space (U+3000) committed by IMEs (e.g. Japanese or Chinese input) as space when toggling options in multi-select prompts.

- [#616](https://github.com/bombshell-dev/clack/pull/616) [`f325a53`](https://github.com/bombshell-dev/clack/commit/f325a53bedd4a5e7b8ac66b5788d79a135ca5976) Thanks [@btea](https://github.com/btea)! - Fix that isCancelled returned after calling cancel and start methods in progress does not refresh.

- [#614](https://github.com/bombshell-dev/clack/pull/614) [`5ac9e73`](https://github.com/bombshell-dev/clack/commit/5ac9e73819f9a24a9c2f7114c4b5443c1defc9b4) Thanks [@btea](https://github.com/btea)! - Allow `multiselect` to accept readonly option arrays, e.g. options declared with `as const`. The `Value` type parameter is now inferred as a literal union (`'a' | 'b'`) from such arrays, and `initialValues` also accepts readonly arrays.

- [#630](https://github.com/bombshell-dev/clack/pull/630) [`e66ab12`](https://github.com/bombshell-dev/clack/commit/e66ab12fd8fe824d9dd32d34136d41dc99ccc593) Thanks [@imharjot](https://github.com/imharjot)! - Use the configured output stream's width when wrapping and clearing prompt frames, including prompts written to stderr while stdout is redirected.

## 1.5.1

### Patch Changes

- [`8bd9129`](https://github.com/bombshell-dev/clack/commit/8bd9129a4a1ca2bb6dcbc7f952e762db21e5d395) Thanks [@gameroman](https://github.com/gameroman)! - Return type for prompts now correctly specifies `CANCEL_SYMBOL` instead of `symbol`

## 1.5.0

### Minor Changes

- [#595](https://github.com/bombshell-dev/clack/pull/595) [`227583e`](https://github.com/bombshell-dev/clack/commit/227583efb6d3fb353477a2df7279a33f77e7837b) Thanks [@dreyfus92](https://github.com/dreyfus92)! - Add an `accessible` option to the shared `PromptOptions` and a resolved `accessible` getter on the base `Prompt`, so any prompt can opt into accessible mode individually. Resolution order: per-prompt option > `updateSettings({ accessible })` > the `ACCESSIBLE` environment variable.

- [#592](https://github.com/bombshell-dev/clack/pull/592) [`caa32e8`](https://github.com/bombshell-dev/clack/commit/caa32e853cb65afad778f56f6bad8699d4b195bc) Thanks [@gameroman](https://github.com/gameroman)! - Export `CANCEL_SYMBOL` constant from `@clack/core` and `@clack/prompts`

- [#594](https://github.com/bombshell-dev/clack/pull/594) [`37fca4e`](https://github.com/bombshell-dev/clack/commit/37fca4eb7277571b2b6f8c027dbc07e77632234b) Thanks [@dreyfus92](https://github.com/dreyfus92)! - Add tab-completion to the `path` prompt: pressing Tab fills the input with the focused suggestion, so you can quickly descend into deep directories (type `/` and Tab again). Powered by a new opt-in `completeOnTab` option on `autocomplete`, which also shows a `Tab: complete` hint in the instructions footer. Default `autocomplete` behavior is unchanged.

- [#583](https://github.com/bombshell-dev/clack/pull/583) [`ae636dd`](https://github.com/bombshell-dev/clack/commit/ae636ddcb4fbc992716f294f64371e4ff4997fb8) Thanks [@43081j](https://github.com/43081j)! - Add async validation support to prompts, and validation state rendering to text prompts.

- [#593](https://github.com/bombshell-dev/clack/pull/593) [`b20fa2b`](https://github.com/bombshell-dev/clack/commit/b20fa2b75446389b4caf6bb16ad660a966175f8a) Thanks [@dreyfus92](https://github.com/dreyfus92)! - Add `isAccessible()` and an `accessible` setting as the foundation for accessible mode. Resolution order: per-call option > `updateSettings({ accessible })` > the `ACCESSIBLE` environment variable (any non-empty value enables it, except `0` and `false`).

## 1.4.3

### Patch Changes

- [#582](https://github.com/bombshell-dev/clack/pull/582) [`4b24953`](https://github.com/bombshell-dev/clack/commit/4b249539e28eecc16c13b3a1bd0ba447e9f38d06) Thanks [@43081j](https://github.com/43081j)! - Handle empty arrays in various prompts and utilities.

## 1.4.2

### Patch Changes

- [#561](https://github.com/bombshell-dev/clack/pull/561) [`2f2b52f`](https://github.com/bombshell-dev/clack/commit/2f2b52f77cbfa9af618c6d929249ab8395fc37a1) Thanks [@avallete](https://github.com/avallete)! - Fix `password` prompt resolving to `undefined` on empty submit. It now normalizes an empty submission to `""`, matching the `text` prompt behavior and the documented `Promise<string | symbol>` return type.

- [#569](https://github.com/bombshell-dev/clack/pull/569) [`e1b6ee7`](https://github.com/bombshell-dev/clack/commit/e1b6ee71a76e17a3c33ba7ee6e5fb34e886233bb) Thanks [@43081j](https://github.com/43081j)! - fix: only submit multi-line prompt when double-return happens at end of input.

  Also fixes two minor things:

  - Initial value is used as initial user input for multi-line prompts
  - Cursor is placed at the end when there is initial input

## 1.4.1

### Patch Changes

- [#548](https://github.com/bombshell-dev/clack/pull/548) [`2356e97`](https://github.com/bombshell-dev/clack/commit/2356e97c1f46007ead55133c3a26910404ef1cfb) Thanks [@43081j](https://github.com/43081j)! - Remove sourcemaps and enable pretty-ish build output.

## 1.4.0

### Minor Changes

- [#543](https://github.com/bombshell-dev/clack/pull/543) [`83428ac`](https://github.com/bombshell-dev/clack/commit/83428ac6d8bc5eda87615cc7b1f14e0c8b16e1b6) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Adds support for Standard Schema validation

  Prompts accept an optional `validate()` function to validate user input. While a function provides more flexibility and customization over your validation, it can be a bit verbose. To help solve this, there are libraries that provide schema-based validation to make shorthand and type-strict validation substantially easier.

  Libraries following the [Standard Schema specification](https://github.com/standard-schema/standard-schema) are now natively supported. For example, using [Arktype](https://arktype.io/):

  ```diff
  import { text } from '@clack/prompts';
  import { type } from 'arktype';

  const name = await text({
  	message: 'Enter your email',
  +	validate: type('string.email').describe('Invalid email'),
  });
  ```

### Patch Changes

- [#534](https://github.com/bombshell-dev/clack/pull/534) [`3dcb31a`](https://github.com/bombshell-dev/clack/commit/3dcb31a7d63827d95a5a52ac630cbd48e3a68364) Thanks [@MattStypa](https://github.com/MattStypa)! - Fixed spaces and uppercase characters in multiline prompt

## 1.3.1

### Patch Changes

- 54be8d7: Fix line wrapping and overflow computation in group multi-select and other list-like prompts.

## 1.3.0

### Minor Changes

- 78fd3ae: Remove unused `debug` option key.
- ea5702e: fix: add engines field expressing node >=20.12 requirement
- 814ab9a: Add new multiline prompt for multi-line text input.

## 1.2.0

### Minor Changes

- 9786226: Externalize `fast-string-width` and `fast-wrap-ansi` to avoid double dependencies
- 090902c: Adds `date` prompt with `format` support (YMD, MDY, DMY)

### Patch Changes

- bdf89a5: Adds `placeholder` option to `autocomplete`. When the placeholder is set and the input is empty, pressing `tab` will set the value to `placeholder`.
- 417b451: Only apply autocomplete default filter if it has been explicitly set or if options is not a getter.

## 1.1.0

### Minor Changes

- e3333fb: Replaces `picocolors` with Node.js built-in `styleText`.

## 1.0.1

### Patch Changes

- 6404dc1: Disallows selection of `disabled` options in autocomplete.
- 2533180: Updates the documentation to mention `userInputWithCursor` when using the `TextPrompt` primitive.

## 1.0.0

### Major Changes

- c713fd5: The package is now distributed as ESM-only. In `v0` releases, the package was dual-published as CJS and ESM.

  For existing CJS projects using Node v20+, please see Node's guide on [Loading ECMAScript modules using `require()`](https://nodejs.org/docs/latest-v20.x/api/modules.html#loading-ecmascript-modules-using-require).

### Minor Changes

- 7bc3301: Prompts now have a `userInput` stored separately from their `value`.
- 2837845: Adds suggestion and path prompts
- 729bbb6: Add support for customizable spinner cancel and error messages. Users can now customize these messages either per spinner instance or globally via the `updateSettings` function to support multilingual CLIs.

  This update also improves the architecture by exposing the core settings to the prompts package, enabling more consistent default message handling across the codebase.

  ```ts
  // Per-instance customization
  const spinner = prompts.spinner({
    cancelMessage: "Operación cancelada", // "Operation cancelled" in Spanish
    errorMessage: "Se produjo un error", // "An error occurred" in Spanish
  });

  // Global customization via updateSettings
  prompts.updateSettings({
    messages: {
      cancel: "Operación cancelada", // "Operation cancelled" in Spanish
      error: "Se produjo un error", // "An error occurred" in Spanish
    },
  });

  // Settings can now be accessed directly
  console.log(prompts.settings.messages.cancel); // "Operación cancelada"

  // Direct options take priority over global settings
  const spinner = prompts.spinner({
    cancelMessage: "Cancelled", // This will be used instead of the global setting
  });
  ```

- 55645c2: Support wrapping autocomplete and select prompts.
- f2c2b89: Adds `AutocompletePrompt` to core with comprehensive tests and implement both `autocomplete` and `autocomplete-multiselect` components in prompts package.
- df4eea1: Remove `suggestion` prompt and change `path` prompt to be an autocomplete prompt.
- 1604f97: Add `clearOnError` option to password prompt to automatically clear input when validation fails

### Patch Changes

- 0718b07: fix: export `*Options` types for prompts.
- bfe0dd3: Prevents placeholder from being used as input value in text prompts
- 6868c1c: Adds a new `selectableGroups` boolean to the group multi-select prompt. Using `selectableGroups: false` will disable the ability to select a top-level group, but still allow every child to be selected individually.
- 7df841d: Removed all trailing space in prompt output and fixed various padding rendering bugs.
- a4f5034: Fixes an edge case for placeholder values. Previously, when pressing `enter` on an empty prompt, placeholder values would be ignored. Now, placeholder values are treated as the prompt value.
- b103ad3: Allow disabled options in multi-select and select prompts.
- 71b5029: Add missing nullish checks around values.
- a36292b: Fix "TTY initialization failed: uv_tty_init returned EBADF (bad file descriptor)" error happening on Windows for non-tty terminals.
- 1a45f93: Switched from wrap-ansi to fast-wrap-ansi
- 4ba2d78: Support short terminal windows when re-rendering by accounting for off-screen lines
- 34f52fe: Validates initial values immediately when using text prompts with initialValue and validate props.
- 94fee2a: Changes `placeholder` to be a visual hint rather than a tabbable value.
- 4f6b3c2: Set initial values of auto complete prompt to first option when multiple is false.
- 8ead5d3: Avoid passing initial values to core when using auto complete prompt
- acc4c3a: Add a new `withGuide` option to all prompts to disable the default clack border
- 68dbf9b: select-key: Fixed wrapping and added new `caseSensitive` option
- 2310b43: Allow custom writables as output stream.
- d98e033: add invert selection for multiselect prompt

## 0.4.1

### Patch Changes

- 8093f3c: Adds `Error` support to the `validate` function
- e5ba09a: Fixes a cursor display bug in terminals that do not support the "hidden" escape sequence. See [Issue #127](https://github.com/bombshell-dev/clack/issues/127).
- 8cba8e3: Fixes a rendering bug with cursor positions for `TextPrompt`

## 0.4.0

### Minor Changes

- a83d2f8: Adds a new `updateSettings()` function to support new global keybindings.

  `updateSettings()` accepts an `aliases` object that maps custom keys to an action (`up | down | left | right | space | enter | cancel`).

  ```ts
  import { updateSettings } from "@clack/core";

  // Support custom keybindings
  updateSettings({
    aliases: {
      w: "up",
      a: "left",
      s: "down",
      d: "right",
    },
  });
  ```

> [!WARNING]
> In order to enforce consistent, user-friendly defaults across the ecosystem, `updateSettings` does not support disabling Clack's default keybindings.

- 801246b: Adds a new `signal` option to support programmatic prompt cancellation with an [abort controller](https://kettanaito.com/blog/dont-sleep-on-abort-controller).

- a83d2f8: Updates default keybindings to support Vim motion shortcuts and map the `escape` key to cancel (`ctrl+c`).

  | alias | action |
  | ----- | ------ |
  | `k`   | up     |
  | `l`   | right  |
  | `j`   | down   |
  | `h`   | left   |
  | `esc` | cancel |

### Patch Changes

- 51e12bc: Improves types for events and interaction states.

## 0.3.5

### Patch Changes

- 4845f4f: Fixes a bug which kept the terminal cursor hidden after a prompt is cancelled
- d7b2fb9: Adds missing `LICENSE` file. Since the `package.json` file has always included `"license": "MIT"`, please consider this a licensing clarification rather than a licensing change.

## 0.3.4

### Patch Changes

- a04e418: fix(@clack/core): keyboard input not working after await in spinner
- 4f6fcf5: feat(@clack/core): allow tab completion for placeholders

## 0.3.3

### Patch Changes

- cd79076: fix: restore raw mode on unblock

## 0.3.2

### Patch Changes

- c96eda5: Enable hard line-wrapping behavior for long words without spaces

## 0.3.1

### Patch Changes

- 58a1df1: Fix line duplication bug by automatically wrapping prompts to `process.stdout.columns`

## 0.3.0

### Minor Changes

- 8a4a12f: Add `GroupMultiSelect` prompt

### Patch Changes

- 8a4a12f: add `groupMultiselect` prompt

## 0.2.1

### Patch Changes

- ec812b6: fix `readline` hang on Windows

## 0.2.0

### Minor Changes

- d74dd05: Adds a `selectKey` prompt type
- 54c1bc3: **Breaking Change** `multiselect` has renamed `initialValue` to `initialValues`

## 0.1.9

### Patch Changes

- 1251132: Multiselect: return `Value[]` instead of `Option[]`.
- 8994382: Add a password prompt to `@clack/prompts`

## 0.1.8

### Patch Changes

- d96071c: Don't mutate `initialValue` in `multiselect`, fix parameter type for `validate()`.

  Credits to @banjo for the bug report and initial PR!

## 0.1.7

### Patch Changes

- 6d9e675: Add support for neovim cursor motion (`hjkl`)

  Thanks [@esau-morais](https://github.com/esau-morais) for the assist!

## 0.1.6

### Patch Changes

- 7fb5375: Adds a new `defaultValue` option to the text prompt, removes automatic usage of the placeholder value.

## 0.1.5

### Patch Changes

- de1314e: Support `required` option for multi-select

## 0.1.4

### Patch Changes

- ca77da1: Fix multiselect initial value logic
- 8aed606: Fix `MaxListenersExceededWarning` by detaching `stdin` listeners on close

## 0.1.3

### Patch Changes

- a99c458: Support `initialValue` option for text prompt

## 0.1.2

### Patch Changes

- Allow isCancel to type guard any unknown value
- 7dcad8f: Allow placeholder to be passed to TextPrompt
- 2242f13: Fix multiselect returning undefined
- b1341d6: Improved placeholder handling

## 0.1.1

### Patch Changes

- 4be7dbf: Ensure raw mode is unset on submit
- b480679: Preserve value if validation fails

## 0.1.0

### Minor Changes

- 7015ec9: Create new prompt: multi-select

## 0.0.12

### Patch Changes

- 9d371c3: Fix rendering bug when using y/n to confirm

## 0.0.11

### Patch Changes

- 441d5b7: fix select return undefined
- d20ef2a: Update keywords, URLs
- fe13c2f: fix cursor missing after submit

## 0.0.10

### Patch Changes

- a0cb382: Add `main` entrypoint

## 0.0.9

### Patch Changes

- Fix node@16 issue (cannot read "createInterface" of undefined)

## 0.0.8

### Patch Changes

- a4b5e13: Bug fixes, exposes `block` utility

## 0.0.7

### Patch Changes

- Fix cursor bug

## 0.0.6

### Patch Changes

- Fix error with character check

## 0.0.5

### Patch Changes

- 491f9e0: update readme

## 0.0.4

### Patch Changes

- 7372d5c: Fix bug with line deletion

## 0.0.3

### Patch Changes

- 5605d28: Do not bundle dependencies (take II)

## 0.0.2

### Patch Changes

- 2ee67cb: don't bundle deps

## 0.0.1

### Patch Changes

- 306598e: Initial publish, still WIP
