import type { Writable } from 'node:stream';
import { styleText } from 'node:util';
import { getColumns } from '@clack/core';
import { erase } from 'sisteransi';
import {
	type CommonOptions,
	isCI as isCIFn,
	isTTY as isTTYFn,
	S_BAR,
	S_STEP_SUBMIT,
} from './common.js';
import { log } from './log.js';

/**
 * Options for {@link taskLog}
 */
export interface TaskLogOptions extends CommonOptions {
	/**
	 * The title shown above the log.
	 */
	title: string;

	/**
	 * Maximum number of lines to show. Older lines are dropped as new ones arrive.
	 * Each group has its own limit. All lines are shown when it is not set.
	 */
	limit?: number;

	/**
	 * Number of guide lines to write below the title.
	 * @default 1
	 */
	spacing?: number;

	/**
	 * Keep the lines dropped by `limit`, so the whole log is shown if it is
	 * still displayed on completion.
	 * @default false
	 */
	retainLog?: boolean;
}

/**
 * Options for a single {@link taskLog} message
 */
export interface TaskLogMessageOptions {
	/**
	 * Append to the previous raw message instead of starting a new line.
	 * Use it for output that arrives in chunks.
	 * @default false
	 */
	raw?: boolean;
}

/**
 * Options for the `success` and `error` methods of {@link taskLog}
 */
export interface TaskLogCompletionOptions {
	/**
	 * Whether to keep the log on screen below the final message.
	 * @default `true` for `error`, `false` for `success`
	 */
	showLog?: boolean;
}

interface BufferEntry {
	header?: string;
	value: string;
	full: string;
	result?: {
		status: 'success' | 'error';
		message: string;
	};
}

const stripDestructiveANSI = (input: string): string => {
	// biome-ignore lint/suspicious/noControlCharactersInRegex: intentional
	return input.replace(/\x1b\[(?:\d+;)*\d*[ABCDEFGHfJKSTsu]|\x1b\[(s|u)/g, '');
};

/**
 * Renders a log which clears on success and remains on failure.
 * It suits the output of a sub-process.
 *
 * In CI, or when the output is not a TTY, messages are not rendered as they
 * arrive. Only the title, the final message, and the log if it is kept are written.
 *
 * @param opts - The title and the options for the log.
 *
 * @example
 * ```ts
 * import { taskLog } from '@clack/prompts';
 *
 * const log = taskLog({ title: 'Running npm install', limit: 5 });
 *
 * for await (const line of npmInstall()) {
 *   log.message(line);
 * }
 *
 * log.success('Installed');
 * ```
 */
export const taskLog = (opts: TaskLogOptions) => {
	const output: Writable = opts.output ?? process.stdout;
	const columns = getColumns(output);
	const secondarySymbol = styleText('gray', S_BAR);
	const spacing = opts.spacing ?? 1;
	const barSize = 3;
	const retainLog = opts.retainLog === true;
	const isTTY = !isCIFn() && isTTYFn(output);

	output.write(`${secondarySymbol}\n`);
	output.write(`${styleText('green', S_STEP_SUBMIT)}  ${opts.title}\n`);
	for (let i = 0; i < spacing; i++) {
		output.write(`${secondarySymbol}\n`);
	}

	const buffers: [BufferEntry, ...BufferEntry[]] = [
		{
			value: '',
			full: '',
		},
	];
	let lastMessageWasRaw = false;

	const clear = (clearTitle: boolean): void => {
		if (buffers.length === 0) {
			return;
		}

		let lines = 0;

		if (clearTitle) {
			lines += spacing + 2;
		}

		for (const buffer of buffers) {
			const { value, result } = buffer;
			let text = result?.message ?? value;

			if (text.length === 0) {
				continue;
			}

			if (result === undefined && buffer.header !== undefined && buffer.header !== '') {
				text += `\n${buffer.header}`;
			}

			const bufferHeight = text.split('\n').reduce((count, line) => {
				if (line === '') {
					return count + 1;
				}
				return count + Math.ceil((line.length + barSize) / columns);
			}, 0);

			lines += bufferHeight;
		}

		if (lines > 0) {
			lines += 1;
			output.write(erase.lines(lines));
		}
	};
	const printBuffer = (buffer: BufferEntry, messageSpacing?: number, full?: boolean): void => {
		const messages = full ? `${buffer.full}\n${buffer.value}` : buffer.value;
		if (buffer.header !== undefined && buffer.header !== '') {
			log.message(
				buffer.header.split('\n').map((line) => styleText('bold', line)),
				{
					output,
					secondarySymbol,
					symbol: secondarySymbol,
					spacing: 0,
				}
			);
		}
		log.message(
			messages.split('\n').map((line) => styleText('dim', line)),
			{
				output,
				secondarySymbol,
				symbol: secondarySymbol,
				spacing: messageSpacing ?? spacing,
			}
		);
	};
	const renderBuffer = (): void => {
		for (const buffer of buffers) {
			const { header, value, full } = buffer;
			if ((header === undefined || header.length === 0) && value.length === 0) {
				continue;
			}
			printBuffer(buffer, undefined, retainLog === true && full.length > 0);
		}
	};
	const message = (buffer: BufferEntry, msg: string, mopts?: TaskLogMessageOptions) => {
		clear(false);
		if ((mopts?.raw !== true || !lastMessageWasRaw) && buffer.value !== '') {
			buffer.value += '\n';
		}
		buffer.value += stripDestructiveANSI(msg);
		lastMessageWasRaw = mopts?.raw === true;
		if (opts.limit !== undefined) {
			const lines = buffer.value.split('\n');
			const linesToRemove = lines.length - opts.limit;
			if (linesToRemove > 0) {
				const removedLines = lines.splice(0, linesToRemove);
				if (retainLog) {
					buffer.full += (buffer.full === '' ? '' : '\n') + removedLines.join('\n');
				}
			}
			buffer.value = lines.join('\n');
		}
		if (isTTY) {
			printBuffers();
		}
	};
	const printBuffers = (): void => {
		for (const buffer of buffers) {
			if (buffer.result) {
				if (buffer.result.status === 'error') {
					log.error(buffer.result.message, { output, secondarySymbol, spacing: 0 });
				} else {
					log.success(buffer.result.message, { output, secondarySymbol, spacing: 0 });
				}
			} else if (buffer.value !== '') {
				printBuffer(buffer, 0);
			}
		}
	};
	const completeBuffer = (buffer: BufferEntry, result: BufferEntry['result']): void => {
		clear(false);

		buffer.result = result;

		if (isTTY) {
			printBuffers();
		}
	};

	return {
		/** Add a message to the log. */
		message(msg: string, mopts?: TaskLogMessageOptions) {
			message(buffers[0], msg, mopts);
		},
		/** Add a named group with its own messages and its own `success` or `error` result. */
		group(name: string) {
			const buffer: BufferEntry = {
				header: name,
				value: '',
				full: '',
			};
			buffers.push(buffer);
			return {
				message(msg: string, mopts?: TaskLogMessageOptions) {
					message(buffer, msg, mopts);
				},
				error(message: string) {
					completeBuffer(buffer, {
						status: 'error',
						message,
					});
				},
				success(message: string) {
					completeBuffer(buffer, {
						status: 'success',
						message,
					});
				},
			};
		},
		/** Finish with an error. The log is kept unless `showLog` is `false`. */
		error(message: string, opts?: TaskLogCompletionOptions): void {
			clear(true);
			log.error(message, { output, secondarySymbol, spacing: 1 });
			if (opts?.showLog !== false) {
				renderBuffer();
			}
			// clear buffer since error is an end state
			buffers.splice(1, buffers.length - 1);
			buffers[0].value = '';
			buffers[0].full = '';
		},
		/** Finish successfully. The log is cleared unless `showLog` is `true`. */
		success(message: string, opts?: TaskLogCompletionOptions): void {
			clear(true);
			log.success(message, { output, secondarySymbol, spacing: 1 });
			if (opts?.showLog === true) {
				renderBuffer();
			}
			// clear buffer since success is an end state
			buffers.splice(1, buffers.length - 1);
			buffers[0].value = '';
			buffers[0].full = '';
		},
	};
};
