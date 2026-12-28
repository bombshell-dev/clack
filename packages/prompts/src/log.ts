import { styleText } from 'node:util';
import { settings } from '@clack/core';
import {
	type CommonOptions,
	S_BAR,
	S_ERROR,
	S_INFO,
	S_STEP_SUBMIT,
	S_SUCCESS,
	S_WARN,
} from './common.js';

/**
 * Options for the {@link log} methods
 */
export interface LogMessageOptions extends CommonOptions {
	/**
	 * Symbol shown before the first line of the message.
	 * Only `log.message` uses it, the other methods set their own symbol.
	 * @default a gray `│`
	 */
	symbol?: string;

	/**
	 * Number of guide lines to write before the message.
	 * @default 1
	 */
	spacing?: number;

	/**
	 * Symbol shown before every other line, including the `spacing` lines.
	 * @default a gray `│`
	 */
	secondarySymbol?: string;
}

/**
 * Write static messages that match the style of the prompts.
 *
 * @example
 * ```ts
 * import { log } from '@clack/prompts';
 *
 * log.info('Checking the project...');
 * log.warn('No lockfile found.');
 * log.message(['First line', 'Second line']);
 * ```
 */
export const log = {
	/** Write a message with an optional `symbol`. An array is written as one line per item. */
	message: (
		message: string | string[] = [],
		{
			symbol = styleText('gray', S_BAR),
			secondarySymbol = styleText('gray', S_BAR),
			output = process.stdout,
			spacing = 1,
			withGuide,
		}: LogMessageOptions = {}
	) => {
		const parts: string[] = [];
		const hasGuide = withGuide ?? settings.withGuide;
		const spacingString = !hasGuide ? '' : secondarySymbol;
		const prefix = !hasGuide ? '' : `${symbol}  `;
		const secondaryPrefix = !hasGuide ? '' : `${secondarySymbol}  `;

		for (let i = 0; i < spacing; i++) {
			parts.push(spacingString);
		}

		const messageParts = Array.isArray(message) ? message : message.split('\n');
		if (messageParts.length > 0) {
			const [firstLine, ...lines] = messageParts as [string, ...string[]];
			if (firstLine.length > 0) {
				parts.push(`${prefix}${firstLine}`);
			} else {
				parts.push(hasGuide ? symbol : '');
			}
			for (const ln of lines) {
				if (ln.length > 0) {
					parts.push(`${secondaryPrefix}${ln}`);
				} else {
					parts.push(hasGuide ? secondarySymbol : '');
				}
			}
		}
		output.write(`${parts.join('\n')}\n`);
	},
	/** Write a message with the informational symbol. */
	info: (message: string, opts?: LogMessageOptions) => {
		log.message(message, { ...opts, symbol: styleText('blue', S_INFO) });
	},
	/** Write a message with the success symbol. */
	success: (message: string, opts?: LogMessageOptions) => {
		log.message(message, { ...opts, symbol: styleText('green', S_SUCCESS) });
	},
	/** Write a message with the step symbol. */
	step: (message: string, opts?: LogMessageOptions) => {
		log.message(message, { ...opts, symbol: styleText('green', S_STEP_SUBMIT) });
	},
	/** Write a message with the warning symbol. */
	warn: (message: string, opts?: LogMessageOptions) => {
		log.message(message, { ...opts, symbol: styleText('yellow', S_WARN) });
	},
	/** Alias for `log.warn()`. */
	warning: (message: string, opts?: LogMessageOptions) => {
		log.warn(message, opts);
	},
	/** Write a message with the error symbol. */
	error: (message: string, opts?: LogMessageOptions) => {
		log.message(message, { ...opts, symbol: styleText('red', S_ERROR) });
	},
};
