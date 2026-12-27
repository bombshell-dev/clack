import { existsSync, lstatSync, readdirSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import type { Validate } from '@clack/core';
import { runValidation } from '@clack/core';
import { autocomplete } from './autocomplete.js';
import type { CommonOptions } from './common.js';

/**
 * Options for the {@link path} prompt.
 */
export interface PathOptions extends CommonOptions {
	/**
	 * The message or question shown to the user above the input.
	 */
	message: string;

	/**
	 * The starting directory for path suggestions (defaults to current working directory).
	 */
	root?: string;

	/**
	 * When `true` only **directories** appear in suggestions while you navigate.
	 */
	directory?: boolean;

	/**
	 * The starting path shown when the prompt first renders, which users can edit
	 * before submitting. If not provided it will fall back to the given `root`,
	 * or the current working directory.
	 *
	 * In `directory` mode, if the initial value points to a directory that exists,
	 * pressing enter will submit the input instead of jumping to the first child.
	 */
	initialValue?: string;

	/**
	 * A function or a [Standard Schema](https://github.com/standard-schema/standard-schema)
	 * that validates user input. If a custom function is given, you should return a `string` or `Error`
	 * to show as a validation error, or `undefined` to accept the result.
	 */
	validate?: Validate<string>;
}

/**
 * The `path` prompt extends `autocomplete` to provide file and directory suggestions.
 *
 * @see https://bomb.sh/docs/clack/packages/prompts/#path-selection
 *
 * @example
 * ```ts
 * import { path } from '@clack/prompts';
 *
 * const result = await path({
 *   message: 'Select a file:',
 *   root: process.cwd(),
 *   directory: false,
 * });
 * ```
 */
export const path = (opts: PathOptions) => {
	const validate = opts.validate;

	return autocomplete({
		...opts,
		initialUserInput: opts.initialValue ?? opts.root ?? process.cwd(),
		maxItems: 5,
		completeOnTab: true,
		// `options()` below already filters by the typed path; the default
		// substring filter would reject its results whenever the input
		// contains a `.` segment (e.g. `./f`) that suggestion paths omit.
		filter: () => true,
		validate(value) {
			if (Array.isArray(value)) {
				// Shouldn't ever happen since we don't enable `multiple: true`
				return undefined;
			}
			if (!value) {
				return 'Please select a path';
			}
			if (validate) {
				return runValidation(validate, value);
			}
			return undefined;
		},
		options() {
			const userInput = this.userInput;
			if (userInput === '') {
				return [];
			}

			try {
				let searchPath: string;
				// Accept both separators on every OS: Windows users type `\`
				const hasTrailingSeparator = userInput.endsWith('/') || userInput.endsWith('\\');
				// Collapse `.`/`..` segments (e.g. `/tmp/./f` or `./f`) so the
				// prefix below can match the paths built with `join`, which
				// never contain those segments.
				const normalizedInput = normalize(userInput);

				if (!existsSync(normalizedInput)) {
					searchPath = dirname(normalizedInput);
				} else {
					const stat = lstatSync(normalizedInput);
					if (stat.isDirectory() && (!opts.directory || hasTrailingSeparator)) {
						searchPath = normalizedInput;
					} else {
						searchPath = dirname(normalizedInput);
					}
				}

				// Strip the trailing separator so startsWith matches the directory itself among its siblings
				const prefix =
					normalizedInput.length > 1 && hasTrailingSeparator
						? normalizedInput.slice(0, -1)
						: normalizedInput;

				const items = readdirSync(searchPath)
					.map((item) => {
						const path = join(searchPath, item);
						const stats = lstatSync(path);
						return {
							name: item,
							path,
							isDirectory: stats.isDirectory(),
						};
					})
					.filter(
						({ path, isDirectory }) =>
							// `.`/`./` means "here": every child matches, but
							// `join('.', item)` drops the `./` prefix.
							(prefix === '.' || path.startsWith(prefix)) && (isDirectory || !opts.directory)
					);

				return items.map((item) => ({
					value: item.path,
				}));
			} catch (_e) {
				return [];
			}
		},
	});
};
