import { existsSync, lstatSync, readdirSync } from 'node:fs';
import { basename, dirname, join, sep } from 'node:path';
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
				const trailing = userInput.endsWith('/') || userInput.endsWith(sep);
				const directory = existsSync(userInput) && lstatSync(userInput).isDirectory();
				if (trailing && !directory) return [];
				const listChildren = directory && (!opts.directory || trailing);
				const name = basename(userInput);
				if (directory && !listChildren && (name === '.' || name === '..')) {
					return [{ value: userInput }];
				}

				const searchPath = listChildren ? userInput : dirname(userInput);
				const fragment = listChildren ? '' : name;
				// Keep the spelling the user typed so autocomplete can match the full input.
				const prefix =
					listChildren && !trailing
						? userInput + sep
						: userInput.slice(0, userInput.length - fragment.length);
				return readdirSync(searchPath)
					.filter((item) => item.startsWith(fragment))
					.filter((item) => !opts.directory || lstatSync(join(searchPath, item)).isDirectory())
					.map((item) => ({ value: prefix + item }));
			} catch (_e) {
				return [];
			}
		},
	});
};
