# @clack/prompts

## 1.9.2

### Patch Changes

- [#688](https://github.com/bombshell-dev/clack/pull/688) [`264eb6b`](https://github.com/bombshell-dev/clack/commit/264eb6b093630c25552873c385d8966a509fdac2) Thanks [@conorbronsdon](https://github.com/conorbronsdon)! - Fix how `stream` wraps chunks that contain a newline. It no longer breaks the line after such a chunk while there is still room, and no longer draws a second guide bar when a chunk starts with a newline.

- [#695](https://github.com/bombshell-dev/clack/pull/695) [`b17ec91`](https://github.com/bombshell-dev/clack/commit/b17ec917b77af3ac709d3c32922495522280fb1d) Thanks [@43081j](https://github.com/43081j)! - Handle clamping of values in date prompt once a value has been entered.

- [#674](https://github.com/bombshell-dev/clack/pull/674) [`6335d09`](https://github.com/bombshell-dev/clack/commit/6335d09de16202e48ddb7f3465546d8578b56bb7) Thanks [@ksuvar](https://github.com/ksuvar)! - Fall back to the default size of 80 columns and 20 rows when the output reports none or reports 0. `stream` now uses the same fallback, so it no longer puts every chunk on its own line when stdout is piped.
- Updated dependencies [[`1ddebef`](https://github.com/bombshell-dev/clack/commit/1ddebef8a99231edef9e0ca7a58d590051aa0a8d), [`e449d9f`](https://github.com/bombshell-dev/clack/commit/e449d9f018b467ace3bed68ae5e64f77b549657e), [`13b053c`](https://github.com/bombshell-dev/clack/commit/13b053c8a4cf59a2ec2fe383e3c4aa4b57fea4c3), [`813c762`](https://github.com/bombshell-dev/clack/commit/813c7626e4720f44e3ae515a1edb6aff5f7cf7f6), [`b17ec91`](https://github.com/bombshell-dev/clack/commit/b17ec917b77af3ac709d3c32922495522280fb1d), [`6335d09`](https://github.com/bombshell-dev/clack/commit/6335d09de16202e48ddb7f3465546d8578b56bb7)]:
  - @clack/core@1.6.2

## 1.9.1

### Patch Changes

- [#665](https://github.com/bombshell-dev/clack/pull/665) [`1cbee19`](https://github.com/bombshell-dev/clack/commit/1cbee19e01cf6c00aef12aca6ccb561c90c95db6) Thanks [@clean99](https://github.com/clean99)! - Use the display width of the guide prefix when wrapping `select`, `multiselect` and `groupMultiselect` options so they no longer wrap early when colors are enabled.

- [#664](https://github.com/bombshell-dev/clack/pull/664) [`f816701`](https://github.com/bombshell-dev/clack/commit/f816701712bf61cbd12d16465c90da1549881c3c) Thanks [@A3GlS](https://github.com/A3GlS)! - Document the note and stream APIs, including their options and usage examples.

- [#643](https://github.com/bombshell-dev/clack/pull/643) [`7883b4c`](https://github.com/bombshell-dev/clack/commit/7883b4c5c6efc0e4ce9e748c63a7ec5553ee0f34) Thanks [@IG-ABHINAV](https://github.com/IG-ABHINAV)! - `cancel()` called without a message now shows `settings.messages.cancel`, so a message set with `updateSettings({ messages: { cancel } })` is displayed.

- [#635](https://github.com/bombshell-dev/clack/pull/635) [`c8d14b1`](https://github.com/bombshell-dev/clack/commit/c8d14b15a4da2d48082651655d2af446eb4ef8b8) Thanks [@kyungseopk1m](https://github.com/kyungseopk1m)! - Restore the `formatInstructionFooter(instructions, hasGuide)` signature from 1.8. The `output` stream added in 1.9.0 is now an optional third argument instead of the first, so existing two-argument calls work again.

- [#653](https://github.com/bombshell-dev/clack/pull/653) [`9ab99de`](https://github.com/bombshell-dev/clack/commit/9ab99dec7fd9093203e8316dbd39e382420e7ec4) Thanks [@clean99](https://github.com/clean99)! - `multiselect` now draws the selected checkbox for a disabled option that is listed in `initialValues`, so a locked, pre-selected option no longer looks unselected.

- [#657](https://github.com/bombshell-dev/clack/pull/657) [`cd67838`](https://github.com/bombshell-dev/clack/commit/cd678389c7a2b14c14e4b1fd609e6dcf3e01bb28) Thanks [@clean99](https://github.com/clean99)! - Keep the guide on wrapped message lines in `text`, `password`, `date`, `multiline`, `selectKey`, and `groupMultiselect` prompts, and color it to match the prompt state (including in `confirm`).

- [#645](https://github.com/bombshell-dev/clack/pull/645) [`de5c537`](https://github.com/bombshell-dev/clack/commit/de5c537cb5231f17c49f9b771245c0bb9edd5cf6) Thanks [@utsxvrai](https://github.com/utsxvrai)! - Fix `spinner` (and `progress`) leaving stale lines behind when the terminal is resized, or when the spinner frame wraps, by measuring the last rendered frame at the current terminal width before clearing it.
- Updated dependencies [[`5f27460`](https://github.com/bombshell-dev/clack/commit/5f274603f0a4c15633d46b1060eb1d4eb69609f2), [`1cdc0b1`](https://github.com/bombshell-dev/clack/commit/1cdc0b19319d5410e07424b2e1a06caf01b01cf3), [`45d0293`](https://github.com/bombshell-dev/clack/commit/45d0293b709a3fe66c15773c4620bcae31a5267b), [`e763a5f`](https://github.com/bombshell-dev/clack/commit/e763a5fd44b4faa01faec12f38bcc4304f31919a), [`fc33f31`](https://github.com/bombshell-dev/clack/commit/fc33f31f4e18cfeaa5e20b79e5cfcad4746415bb), [`cc90579`](https://github.com/bombshell-dev/clack/commit/cc905794b50e12d7f74fb4493fbe4d8f43d61ab5), [`7b34842`](https://github.com/bombshell-dev/clack/commit/7b348428438e0d7dcc74fad566d844407c05c6fb), [`8f21c2d`](https://github.com/bombshell-dev/clack/commit/8f21c2d31227ecdd57bf035ae025bdab485068c4), [`aa69814`](https://github.com/bombshell-dev/clack/commit/aa69814f545377e51aa0cf62ab5826cc33bcd3fc), [`29bd3c0`](https://github.com/bombshell-dev/clack/commit/29bd3c04f93999530e204cf55d1e650ede98d1fe), [`549f7df`](https://github.com/bombshell-dev/clack/commit/549f7df14f74dd55a24a1fd5c00ead12ff102061)]:
  - @clack/core@1.6.1

## 1.9.0

### Minor Changes

- [#596](https://github.com/bombshell-dev/clack/pull/596) [`cbeefcb`](https://github.com/bombshell-dev/clack/commit/cbeefcb1d2e4f932203f681a6bb98970f3084907) Thanks [@dreyfus92](https://github.com/dreyfus92)! - Add accessible mode to `spinner`: when enabled via the `accessible` option, the global setting, or the `ACCESSIBLE` env var, the spinner emits static, append-only, screen-reader friendly output, a plain start line, a "still working" heartbeat every 30 seconds, and a plain final line. Instead of animated in-place repaints.

- [#614](https://github.com/bombshell-dev/clack/pull/614) [`5ac9e73`](https://github.com/bombshell-dev/clack/commit/5ac9e73819f9a24a9c2f7114c4b5443c1defc9b4) Thanks [@btea](https://github.com/btea)! - Allow `multiselect` to accept readonly option arrays, e.g. options declared with `as const`. The `Value` type parameter is now inferred as a literal union (`'a' | 'b'`) from such arrays, and `initialValues` also accepts readonly arrays.

- [#622](https://github.com/bombshell-dev/clack/pull/622) [`1835f41`](https://github.com/bombshell-dev/clack/commit/1835f415776dda400cfece4365ec66380be12f71) Thanks [@btea](https://github.com/btea)! - Add support for disabled `selectKey` options: they are rendered dimmed, cannot be selected by keypress, and are ignored when set as the initial value.

### Patch Changes

- [#610](https://github.com/bombshell-dev/clack/pull/610) [`be35482`](https://github.com/bombshell-dev/clack/commit/be3548250f7ee90bcb8e31637d87571b68e35f50) Thanks [@43081j](https://github.com/43081j)! - Update sisteransi to 2.x (ESM only).

- [#618](https://github.com/bombshell-dev/clack/pull/618) [`3e0bffd`](https://github.com/bombshell-dev/clack/commit/3e0bffd211143408b14520bbd160cfd3d2bac8f9) Thanks [@btea](https://github.com/btea)! - Use an explicit undefined check when forwarding autocomplete initialValue so 0, false, and empty strings remain selectable instead of falling back to the first option.

- [#631](https://github.com/bombshell-dev/clack/pull/631) [`9053625`](https://github.com/bombshell-dev/clack/commit/90536254aa475dcdcd02cde10ba88ca654e437fd) Thanks [@43081j](https://github.com/43081j)! - Account for escape sequences in prefixes during line wrapping. Very narrow outputs will now render correctly.

- [#616](https://github.com/bombshell-dev/clack/pull/616) [`f325a53`](https://github.com/bombshell-dev/clack/commit/f325a53bedd4a5e7b8ac66b5788d79a135ca5976) Thanks [@btea](https://github.com/btea)! - Fix that isCancelled returned after calling cancel and start methods in progress does not refresh.

- [#627](https://github.com/bombshell-dev/clack/pull/627) [`34976a7`](https://github.com/bombshell-dev/clack/commit/34976a7c0684ae100143090f292c0fb9465f0325) Thanks [@b84330808](https://github.com/b84330808)! - Fix the `path` prompt in `directory` mode on Windows: typing a trailing `\` after a directory now lists its children instead of showing no matches.

- [#628](https://github.com/bombshell-dev/clack/pull/628) [`85f6aff`](https://github.com/bombshell-dev/clack/commit/85f6affb76a1f627a7d3f851dc19566d1ff8eeac) Thanks [@imharjot](https://github.com/imharjot)! - Render falsy primitive options through the `limitOptions` style callback instead of leaving blank rows.

- Updated dependencies [[`be35482`](https://github.com/bombshell-dev/clack/commit/be3548250f7ee90bcb8e31637d87571b68e35f50), [`9053625`](https://github.com/bombshell-dev/clack/commit/90536254aa475dcdcd02cde10ba88ca654e437fd), [`f2bc46b`](https://github.com/bombshell-dev/clack/commit/f2bc46b5a3a83139d75099caacdb07c3d8b77b97), [`f325a53`](https://github.com/bombshell-dev/clack/commit/f325a53bedd4a5e7b8ac66b5788d79a135ca5976), [`5ac9e73`](https://github.com/bombshell-dev/clack/commit/5ac9e73819f9a24a9c2f7114c4b5443c1defc9b4), [`e66ab12`](https://github.com/bombshell-dev/clack/commit/e66ab12fd8fe824d9dd32d34136d41dc99ccc593), [`1835f41`](https://github.com/bombshell-dev/clack/commit/1835f415776dda400cfece4365ec66380be12f71)]:
  - @clack/core@1.6.0

## 1.8.1

### Patch Changes

- [`8bd9129`](https://github.com/bombshell-dev/clack/commit/8bd9129a4a1ca2bb6dcbc7f952e762db21e5d395) Thanks [@gameroman](https://github.com/gameroman)! - Return type for prompts now correctly specifies `CANCEL_SYMBOL` instead of `symbol`

- Updated dependencies [[`8bd9129`](https://github.com/bombshell-dev/clack/commit/8bd9129a4a1ca2bb6dcbc7f952e762db21e5d395)]:
  - @clack/core@1.5.1

## 1.8.0

### Minor Changes

- [#592](https://github.com/bombshell-dev/clack/pull/592) [`caa32e8`](https://github.com/bombshell-dev/clack/commit/caa32e853cb65afad778f56f6bad8699d4b195bc) Thanks [@gameroman](https://github.com/gameroman)! - Export `CANCEL_SYMBOL` constant from `@clack/core` and `@clack/prompts`

- [#594](https://github.com/bombshell-dev/clack/pull/594) [`37fca4e`](https://github.com/bombshell-dev/clack/commit/37fca4eb7277571b2b6f8c027dbc07e77632234b) Thanks [@dreyfus92](https://github.com/dreyfus92)! - Add tab-completion to the `path` prompt: pressing Tab fills the input with the focused suggestion, so you can quickly descend into deep directories (type `/` and Tab again). Powered by a new opt-in `completeOnTab` option on `autocomplete`, which also shows a `Tab: complete` hint in the instructions footer. Default `autocomplete` behavior is unchanged.

- [#583](https://github.com/bombshell-dev/clack/pull/583) [`ae636dd`](https://github.com/bombshell-dev/clack/commit/ae636ddcb4fbc992716f294f64371e4ff4997fb8) Thanks [@43081j](https://github.com/43081j)! - Add async validation support to prompts, and validation state rendering to text prompts.

### Patch Changes

- [#588](https://github.com/bombshell-dev/clack/pull/588) [`6506135`](https://github.com/bombshell-dev/clack/commit/65061353e65e468035d8d8c7de9359926774626d) Thanks [@danielroe](https://github.com/danielroe)! - Style the guide bar rendered by `box({ withGuide: true })` in grey so it matches the gutter drawn by `log`, `note` and the spinner

- [#599](https://github.com/bombshell-dev/clack/pull/599) [`0547d6f`](https://github.com/bombshell-dev/clack/commit/0547d6f4c16c4580b06c592e698b9ceb621f2547) Thanks [@43081j](https://github.com/43081j)! - Fixes a withGuide rendering issue leaving extra spaces in text prompts.

- Updated dependencies [[`227583e`](https://github.com/bombshell-dev/clack/commit/227583efb6d3fb353477a2df7279a33f77e7837b), [`caa32e8`](https://github.com/bombshell-dev/clack/commit/caa32e853cb65afad778f56f6bad8699d4b195bc), [`37fca4e`](https://github.com/bombshell-dev/clack/commit/37fca4eb7277571b2b6f8c027dbc07e77632234b), [`ae636dd`](https://github.com/bombshell-dev/clack/commit/ae636ddcb4fbc992716f294f64371e4ff4997fb8), [`b20fa2b`](https://github.com/bombshell-dev/clack/commit/b20fa2b75446389b4caf6bb16ad660a966175f8a)]:
  - @clack/core@1.5.0

## 1.7.0

### Minor Changes

- [#574](https://github.com/bombshell-dev/clack/pull/574) [`8f1c380`](https://github.com/bombshell-dev/clack/commit/8f1c380683cfb5fb7a094610342046ae1603e28e) Thanks [@dreyfus92](https://github.com/dreyfus92)! - Add `showInstructions` option to `select`, `multiselect`, and `groupMultiselect`. Keyboard hints remain shown by default; pass `showInstructions: false` to hide them.

### Patch Changes

- [#582](https://github.com/bombshell-dev/clack/pull/582) [`4b24953`](https://github.com/bombshell-dev/clack/commit/4b249539e28eecc16c13b3a1bd0ba447e9f38d06) Thanks [@43081j](https://github.com/43081j)! - Handle empty arrays in various prompts and utilities.

- Updated dependencies [[`4b24953`](https://github.com/bombshell-dev/clack/commit/4b249539e28eecc16c13b3a1bd0ba447e9f38d06)]:
  - @clack/core@1.4.3

## 1.6.0

### Minor Changes

- [#568](https://github.com/bombshell-dev/clack/pull/568) [`f87933f`](https://github.com/bombshell-dev/clack/commit/f87933fb7b3f4c401b9e51a152b95cb8e7200fe5) Thanks [@florian-lefebvre](https://github.com/florian-lefebvre)! - Updates default formatter of `note()` to note dim lines anymore

  If you want the old behavior, provide a `format()` function:

  ```diff
  import { note } from '@clack/prompts';
  +import { styleText } from 'node:util';

  note(
    'You can edit the file src/index.jsx',
    'Next steps.'
  +  { format: (text) => styleText('dim', text) }
  );
  ```

- [#567](https://github.com/bombshell-dev/clack/pull/567) [`cc6aab5`](https://github.com/bombshell-dev/clack/commit/cc6aab50186cff8a02dc98e9cfd3897c29a33b15) Thanks [@dreyfus92](https://github.com/dreyfus92)! - Add keyboard instruction footers to `select`, `multiselect`, and `groupMultiselect` in the active state, matching autocomplete. No option — always shown.

### Patch Changes

- Updated dependencies [[`2f2b52f`](https://github.com/bombshell-dev/clack/commit/2f2b52f77cbfa9af618c6d929249ab8395fc37a1), [`e1b6ee7`](https://github.com/bombshell-dev/clack/commit/e1b6ee71a76e17a3c33ba7ee6e5fb34e886233bb)]:
  - @clack/core@1.4.2

## 1.5.1

### Patch Changes

- [#548](https://github.com/bombshell-dev/clack/pull/548) [`2356e97`](https://github.com/bombshell-dev/clack/commit/2356e97c1f46007ead55133c3a26910404ef1cfb) Thanks [@43081j](https://github.com/43081j)! - Remove sourcemaps and enable pretty-ish build output.

- [#546](https://github.com/bombshell-dev/clack/pull/546) [`56e9d67`](https://github.com/bombshell-dev/clack/commit/56e9d6707715bc858d9c2dbc444230b02813e809) Thanks [@ghostdevv](https://github.com/ghostdevv)! - docs: add jsdoc for `date`, `limit-options`, and `messages`

- Updated dependencies [[`2356e97`](https://github.com/bombshell-dev/clack/commit/2356e97c1f46007ead55133c3a26910404ef1cfb)]:
  - @clack/core@1.4.1

## 1.5.0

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

- [#542](https://github.com/bombshell-dev/clack/pull/542) [`adb6af9`](https://github.com/bombshell-dev/clack/commit/adb6af9f5fb39408934323a7415beb46b63ecd9a) Thanks [@ghostdevv](https://github.com/ghostdevv)! - docs: add jsdoc for `box`, `group`, and `group-multi-select`

- [#534](https://github.com/bombshell-dev/clack/pull/534) [`3dcb31a`](https://github.com/bombshell-dev/clack/commit/3dcb31a7d63827d95a5a52ac630cbd48e3a68364) Thanks [@MattStypa](https://github.com/MattStypa)! - Fixed spaces and uppercase characters in multiline prompt

- [#540](https://github.com/bombshell-dev/clack/pull/540) [`3170ed9`](https://github.com/bombshell-dev/clack/commit/3170ed94dc2a6ed7973228d46c664fb7461969ad) Thanks [@ghostdevv](https://github.com/ghostdevv)! - docs: add jsdoc for `autocomplete`, `confirm`, and `path` prompts

- Updated dependencies [[`83428ac`](https://github.com/bombshell-dev/clack/commit/83428ac6d8bc5eda87615cc7b1f14e0c8b16e1b6), [`3dcb31a`](https://github.com/bombshell-dev/clack/commit/3dcb31a7d63827d95a5a52ac630cbd48e3a68364)]:
  - @clack/core@1.4.0

## 1.4.0

### Minor Changes

- 284677e: Support scrolling and `maxItems` option for `groupMultiselect`, and removes indent when `withGuide` is set to `false`

### Patch Changes

- aab46a2: docs: add jsdoc for `text`, `password`, and `multiline` prompts
- 54be8d7: Fix line wrapping and overflow computation in group multi-select and other list-like prompts.
- Updated dependencies [54be8d7]
  - @clack/core@1.3.1

## 1.3.0

### Minor Changes

- ea5702e: fix: add engines field expressing node >=20.12 requirement
- 814ab9a: Add new multiline prompt for multi-line text input.

### Patch Changes

- 5b897a7: Fix mixed type-only and runtime exports from @clack/core.
- Updated dependencies [78fd3ae]
- Updated dependencies [ea5702e]
- Updated dependencies [814ab9a]
  - @clack/core@1.3.0

## 1.2.0

### Minor Changes

- 9786226: Externalize `fast-string-width` and `fast-wrap-ansi` to avoid double dependencies
- 090902c: Adds `date` prompt with `format` support (YMD, MDY, DMY)

### Patch Changes

- 134a1a1: Fix the `path` prompt so `directory: true` correctly enforces directory-only selection while still allowing directory navigation, and add regression tests for both directory and default file selection behavior.
- bdf89a5: Adds `placeholder` option to `autocomplete`. When the placeholder is set and the input is empty, pressing `tab` will set the value to `placeholder`.
- 336495a: Apply guide to wrapped multi-line messages in confirm prompt.
- 9fe8de6: Respect `withGuide: false` in autocomplete and multiselect prompts.
- 29a50cb: Fix `path` directory mode so pressing Enter with an existing directory `initialValue` submits that current directory instead of the first child option, and add regression coverage for immediate submit and child-directory navigation.
- Updated dependencies [9786226]
- Updated dependencies [bdf89a5]
- Updated dependencies [417b451]
- Updated dependencies [090902c]
  - @clack/core@1.2.0

## 1.1.0

### Minor Changes

- e3333fb: Replaces `picocolors` with Node.js built-in `styleText`.

### Patch Changes

- c3666e2: destruct `limitOption` param for better code readability, tweak types definitions
- ba3df8e: Fixes withGuide support in intro, outro, and cancel messages.
- Updated dependencies [e3333fb]
  - @clack/core@1.1.0

## 1.0.1

### Patch Changes

- 6404dc1: Disallows selection of `disabled` options in autocomplete.
- 86e36d8: Adds `withGuide` support to select prompt.
- c697439: Fixes line wrapping behavior in autocomplete.
- 0ded19c: Simplifies `withGuide` option checks.
- 0e4ddc9: Fixes `withGuide` support in password and path prompts.
- 76550d6: Adds `withGuide` support to selectKey prompt.
- f9b9953: Adds `withGuide` support to password prompt.
- 0e93ccb: Adds `vertical` arrangement option to `confirm` prompt.
- 4e9ae13: Adds `withGuide` support to confirm prompt.
- 0256238: Adds `withGuide` support to spinner prompt.
- Updated dependencies [6404dc1]
- Updated dependencies [2533180]
  - @clack/core@1.0.1

## 1.0.0

### Major Changes

- c713fd5: The package is now distributed as ESM-only. In `v0` releases, the package was dual-published as CJS and ESM.

  For existing CJS projects using Node v20+, please see Node's guide on [Loading ECMAScript modules using `require()`](https://nodejs.org/docs/latest-v20.x/api/modules.html#loading-ecmascript-modules-using-require).

### Minor Changes

- 415410b: This adds a custom filter function to autocompleteMultiselect. It could be used, for example, to support fuzzy searching logic.
- 7bc3301: Prompts now have a `userInput` stored separately from their `value`.
- 8409f2c: feat: add styleFrame option for spinner
- 2837845: Adds suggestion and path prompts
- 99c3530: Adds `format` option to the note prompt to allow formatting of individual lines
- 0aaee4c: Added new `taskLog` prompt for log output which is cleared on success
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

- 44df9af: Adds a new `groupSpacing` option to grouped multi-select prompts. If set to an integer greater than 0, it will add that number of new lines between each group.
- 55645c2: Support wrapping autocomplete and select prompts.
- 9e5bc6c: Add support for signals in prompts, allowing them to be aborted.
- f2c2b89: Adds `AutocompletePrompt` to core with comprehensive tests and implement both `autocomplete` and `autocomplete-multiselect` components in prompts package.
- 38019c7: Updates the API for stopping spinners and progress bars to be clearer

  Previously, both the spinner and progress bar components used a single `stop` method that accepted a code to indicate success, cancellation, or error. This update separates these into distinct methods: `stop()`, `cancel()`, and `error()`:

  ```diff
  const spinner = prompts.spinner();
  spinner.start();

  // Cancelling a spinner
  - spinner.stop(undefined, 1);
  + spinner.cancel();

  // Stopping with an error
  - spinner.stop(undefined, 2);
  + spinner.error();
  ```

  As before, you can pass a message to each method to customize the output displayed:

  ```js
  spinner.cancel("Operation cancelled by user");
  progressBar.error("An error occurred during processing");
  ```

- c45b9fb: Adds support for detecting spinner cancellation via CTRL+C. This allows for graceful handling of user interruptions during long-running operations.
- f10071e: Using the `group` method, task logs can now have groups which themselves can have scrolling windows of logs.
- df4eea1: Remove `suggestion` prompt and change `path` prompt to be an autocomplete prompt.
- 76fd17f: Added new `box` prompt for rendering boxed text, similar a note.
- 9a09318: Adds new `progress` prompt to display a progess-bar
- 1604f97: Add `clearOnError` option to password prompt to automatically clear input when validation fails
- 9bd8072: Add a `required` option to autocomplete multiselect.
- 19558b9: Added support for custom frames in spinner prompt

### Patch Changes

- 46dc0a4: Fixes multiselect only shows hints on the first item in the options list. Now correctly shows hints for all selected options with hint property.
- aea4573: Clamp scrolling windows to 5 rows.
- bfe0dd3: Prevents placeholder from being used as input value in text prompts
- 55eb280: Fix placeholder rendering when using autocomplete.
- 4d1d83b: Fixes rendering of multi-line messages and options in select prompt.
- 6176ced: Add withGuide support to note prompt
- 7b009df: Fix spinner clearing too many lines upwards when non-wrapping.
- 43aed55: Change styling of disabled multi-select options to have strikethrough.
- 17342d2: Exposes a new `SpinnerResult` type to describe the return type of `spinner`
- 282b39e: Wrap spinner output to allow for multi-line/wrapped messages.
- 2feaebb: Fix duplicated logs when scrolling through options with multiline messages by calculating `rowPadding` dynamically based on actual rendered lines instead of using a hardcoded value.
- 69681ea: Strip destructive ANSI codes from task log messages.
- b0fa7d8: Add support for wrapped messages in multi line prompts
- 9999adf: fix note component overflow bug
- 6868c1c: Adds a new `selectableGroups` boolean to the group multi-select prompt. Using `selectableGroups: false` will disable the ability to select a top-level group, but still allow every child to be selected individually.
- 7df841d: Removed all trailing space in prompt output and fixed various padding rendering bugs.
- 2839c66: fix(note): hard wrap text to column limit
- 7a556ad: Updates all prompts to accept a custom `output` and `input` stream
- 17d3650: Use a default import for picocolors to avoid run time errors in some environments.
- 7cc8a55: Messages passed to the `stop` method of a spinner no longer have dots stripped.
- b103ad3: Allow disabled options in multi-select and select prompts.
- 71b5029: Add missing nullish checks around values.
- 1a45f93: Switched from wrap-ansi to fast-wrap-ansi
- f952592: Fixes missing guide when rendering empty log lines.
- 372b526: Add `clear` method to spinner for stopping and clearing.
- d25f6d0: fix(note, box): handle CJK correctly
- 94fee2a: Changes `placeholder` to be a visual hint rather than a tabbable value.
- 7530af0: Fixes wrapping of cancelled and success messages of select prompt
- 4c89dd7: chore: use more accurate type to replace any in group select
- 0b852e1: Handle `stop` calls on spinners which have not yet been started.
- 42adff8: fix: add missing guide line in autocomplete-multiselect
- 8e2e30a: fix: fix autocomplete bar color when validate
- 2048eb1: Fix spinner's dots behavior with custom frames
- acc4c3a: Add a new `withGuide` option to all prompts to disable the default clack border
- 9b92161: Show symbol when withGuide is true for log messages
- 68dbf9b: select-key: Fixed wrapping and added new `caseSensitive` option
- 09e596c: refactor(progress): remove unnecessary return statement in start function
- 2310b43: Allow custom writables as output stream.
- ae84dd0: Update key binding text to show tab/space when navigating, and tab otherwise.
- Updated dependency on `@clack/core` to `1.0.0`

## 0.10.0

### Minor Changes

- 613179d: Adds a new `indicator` option to `spinner`, which supports the original `"dots"` loading animation or a new `"timer"` loading animation.

  ```ts
  import * as p from "@clack/prompts";

  const spin = p.spinner({ indicator: "timer" });
  spin.start("Loading");
  await sleep(3000);
  spin.stop("Loaded");
  ```

- a38b2bc: Adds `stream` API which provides the same methods as `log`, but for iterable (even async) message streams. This is particularly useful for AI responses which are dynamically generated by LLMs.

  ```ts
  import * as p from "@clack/prompts";

  await p.stream.step(
    (async function* () {
      yield* generateLLMResponse(question);
    })()
  );
  ```

## 0.9.1

### Patch Changes

- 8093f3c: Adds `Error` support to the `validate` function
- 98925e3: Exports the `Option` type and improves JSDocannotations
- 1904e57: Replace custom utility for stripping ANSI control sequences with Node's built-in [`stripVTControlCharacters`](https://nodejs.org/docs/latest/api/util.html#utilstripvtcontrolcharactersstr) utility.
- Updated dependencies [8093f3c]
- Updated dependencies [e5ba09a]
- Updated dependencies [8cba8e3]
  - @clack/core@0.4.1

## 0.9.0

### Minor Changes

- a83d2f8: Adds a new `updateSettings()` function to support new global keybindings.

  `updateSettings()` accepts an `aliases` object that maps custom keys to an action (`up | down | left | right | space | enter | cancel`).

  ```ts
  import { updateSettings } from "@clack/prompts";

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

  One example use case is automatically cancelling a prompt after a timeout.

  ```ts
  const shouldContinue = await confirm({
    message: "This message will self destruct in 5 seconds",
    signal: AbortSignal.timeout(5000),
  });
  ```

  Another use case is racing a long running task with a manual prompt.

  ```ts
  const abortController = new AbortController();

  const projectType = await Promise.race([
    detectProjectType({
      signal: abortController.signal,
    }),
    select({
      message: "Pick a project type.",
      options: [
        { value: "ts", label: "TypeScript" },
        { value: "js", label: "JavaScript" },
        { value: "coffee", label: "CoffeeScript", hint: "oh no" },
      ],
      signal: abortController.signal,
    }),
  ]);

  abortController.abort();
  ```

- a83d2f8: Updates default keybindings to support Vim motion shortcuts and map the `escape` key to cancel (`ctrl+c`).

  | alias | action |
  | ----- | ------ |
  | `k`   | up     |
  | `l`   | right  |
  | `j`   | down   |
  | `h`   | left   |
  | `esc` | cancel |

### Patch Changes

- f9f139d: Adapts `spinner` output for static CI environments
- Updated dependencies [a83d2f8]
- Updated dependencies [801246b]
- Updated dependencies [a83d2f8]
- Updated dependencies [51e12bc]
  - @clack/core@0.4.0

## 0.8.2

### Patch Changes

- Updated dependencies [4845f4f]
- Updated dependencies [d7b2fb9]
  - @clack/core@0.3.5

## 0.8.1

### Patch Changes

- 360afeb: feat: adaptative max items

## 0.8.0

### Minor Changes

- 9acccde: Add tasks function for executing tasks in spinners

### Patch Changes

- b5c6b9b: Feat multiselect maxItems option
- 50ed94a: fix: clear `spinner` hooks on `spinner.stop`
- Updated dependencies [a04e418]
- Updated dependencies [4f6fcf5]
  - @clack/core@0.3.4

## 0.7.0

### Minor Changes

- b27a701: add maxItems option to select prompt
- 89371be: added a new method called `spinner.message(msg: string)`

### Patch Changes

- 52183c4: Fix `spinner` conflict with terminal on error between `spinner.start()` and `spinner.stop()`
- ab51d29: Fixes cases where the note title length was miscalculated due to ansi characters
- Updated dependencies [cd79076]
  - @clack/core@0.3.3

## 0.6.3

### Patch Changes

- c96eda5: Enable hard line-wrapping behavior for long words without spaces
- Updated dependencies [c96eda5]
  - @clack/core@0.3.2

## 0.6.2

### Patch Changes

- 58a1df1: Fix line duplication bug by automatically wrapping prompts to `process.stdout.columns`
- Updated dependencies [58a1df1]
  - @clack/core@0.3.1

## 0.6.1

### Patch Changes

- ca08fb6: Support complex value types for `select`, `multiselect` and `groupMultiselect`.

## 0.6.0

### Minor Changes

- 8a4a12f: add `groupMultiselect` prompt
- 165a1b3: Add `log` APIs. Supports `log.info`, `log.success`, `log.warn`, and `log.error`. For low-level control, `log.message` is also exposed.

### Patch Changes

- Updated dependencies [8a4a12f]
- Updated dependencies [8a4a12f]
  - @clack/core@0.3.0

## 0.5.1

### Patch Changes

- cc11917: Update default `password` mask
- Updated dependencies [ec812b6]
  - @clack/core@0.2.1

## 0.5.0

### Minor Changes

- d74dd05: Adds a `selectKey` prompt type
- 54c1bc3: **Breaking Change** `multiselect` has renamed `initialValue` to `initialValues`

### Patch Changes

- Updated dependencies [d74dd05]
- Updated dependencies [54c1bc3]
  - @clack/core@0.2.0

## 0.4.5

### Patch Changes

- 1251132: Multiselect: return `Value[]` instead of `Option[]`.
- 8994382: Add a password prompt to `@clack/prompts`
- Updated dependencies [1251132]
- Updated dependencies [8994382]
  - @clack/core@0.1.9

## 0.4.4

### Patch Changes

- d96071c: Don't mutate `initialValue` in `multiselect`, fix parameter type for `validate()`.

  Credits to @banjo for the bug report and initial PR!

- Updated dependencies [d96071c]
  - @clack/core@0.1.8

## 0.4.3

### Patch Changes

- 83d890e: Fix text cancel display bug

## 0.4.2

### Patch Changes

- Update README

## 0.4.1

### Patch Changes

- 7fb5375: Adds a new `defaultValue` option to the text prompt, removes automatic usage of the placeholder value.
- Updated dependencies [7fb5375]
  - @clack/core@0.1.6

## 0.4.0

### Minor Changes

- 61b88b6: Add `group` construct to group many prompts together

### Patch Changes

- de1314e: Support `required` option for multi-select
- Updated dependencies [de1314e]
  - @clack/core@0.1.5

## 0.3.0

### Minor Changes

- 493c592: Improve types for select/multiselect prompts. Numbers and booleans are now supported as the `value` option.
- 15558e3: Improved Windows/non-unicode support

### Patch Changes

- ca77da1: Fix multiselect initial value logic
- Updated dependencies [ca77da1]
- Updated dependencies [8aed606]
  - @clack/core@0.1.4

## 0.2.2

### Patch Changes

- 94b24d9: Fix CJS `ansi-regex` interop

## 0.2.1

### Patch Changes

- a99c458: Support `initialValue` option for text prompt
- Updated dependencies [a99c458]
  - @clack/core@0.1.3

## 0.2.0

### Minor Changes

- Improved type safety
- b1341d6: Updated styles, new note component

### Patch Changes

- Updated dependencies [7dcad8f]
- Updated dependencies [2242f13]
- Updated dependencies [b1341d6]
  - @clack/core@0.1.2

## 0.1.1

### Patch Changes

- fa09bf5: Use circle for radio, square for checkbox
- Updated dependencies [4be7dbf]
- Updated dependencies [b480679]
  - @clack/core@0.1.1

## 0.1.0

### Minor Changes

- 7015ec9: Create new prompt: multi-select

### Patch Changes

- Updated dependencies [7015ec9]
  - @clack/core@0.1.0

## 0.0.10

### Patch Changes

- e0b49e5: Update spinner so it actually spins

## 0.0.9

### Patch Changes

- Update README

## 0.0.8

### Patch Changes

- Updated dependencies [9d371c3]
  - @clack/core@0.0.12

## 0.0.7

### Patch Changes

- Update README

## 0.0.6

### Patch Changes

- d20ef2a: Update keywords, URLs
- Updated dependencies [441d5b7]
- Updated dependencies [d20ef2a]
- Updated dependencies [fe13c2f]
  - @clack/core@0.0.11

## 0.0.5

### Patch Changes

- Update README

## 0.0.4

### Patch Changes

- 80404ab: Update README

## 0.0.3

### Patch Changes

- a0cb382: Add `main` entrypoint
- Updated dependencies [a0cb382]
  - @clack/core@0.0.10

## 0.0.2

### Patch Changes

- Updated dependencies
  - @clack/core@0.0.9

## 0.0.1

### Patch Changes

- a4b5e13: Initial release
- Updated dependencies [a4b5e13]
  - @clack/core@0.0.8
