import type { Writable } from 'node:stream';
import { styleText } from 'node:util';
import { getColumns } from '@clack/core';
import stringWidth from 'fast-string-width';
import { erase } from 'sisteransi';
import {
	type CommonOptions,
	isCI as isCIFn,
	isTTY as isTTYFn,
	S_BAR,
	S_STEP_SUBMIT,
} from './common.js';
import { log } from './log.js';

export interface TaskLogOptions extends CommonOptions {
	title: string;
	limit?: number;
	spacing?: number;
	retainLog?: boolean;
}

export interface TaskLogMessageOptions {
	raw?: boolean;
}

export interface TaskLogCompletionOptions {
	showLog?: boolean;
}

interface BufferEntry {
	header?: string;
	lines: string[];
	full: string[];
	lineOpen: boolean;
	pendingCR: boolean;
	result?: {
		status: 'success' | 'error';
		message: string;
	};
}

const stripDestructiveANSI = (input: string): string => {
	// biome-ignore lint/suspicious/noControlCharactersInRegex: intentional
	return input.replace(/\x1b\[(?:\d+;)*\d*[ABCDEFGHfJKSTsu]|\x1b\[(s|u)/g, '');
};

const createBuffer = (header?: string): BufferEntry => ({
	header,
	lines: [],
	full: [],
	lineOpen: false,
	pendingCR: false,
});

const resetBuffer = (buffer: BufferEntry): void => {
	buffer.lines = [];
	buffer.full = [];
	buffer.lineOpen = false;
	buffer.pendingCR = false;
	buffer.result = undefined;
};

const collapseCarriageReturn = (line: string): string => {
	if (!line.includes('\r')) {
		return line;
	}
	let current = '';
	for (const segment of line.split('\r')) {
		if (segment !== '') {
			current = segment;
		}
	}
	return current;
};

const appendLineMessage = (buffer: BufferEntry, sanitized: string): void => {
	buffer.lineOpen = false;
	buffer.pendingCR = false;
	if (buffer.lines.length === 0 && sanitized === '') {
		return;
	}
	for (const rawLine of sanitized.split(/\r?\n/)) {
		buffer.lines.push(collapseCarriageReturn(rawLine));
	}
};

const appendRawMessage = (buffer: BufferEntry, sanitized: string): void => {
	let i = 0;
	while (i < sanitized.length) {
		const ch = sanitized[i];
		if (ch === '\r') {
			buffer.pendingCR = true;
			i += 1;
		} else if (ch === '\n') {
			if (buffer.lineOpen) {
				buffer.lineOpen = false;
			} else {
				buffer.lines.push('');
			}
			buffer.pendingCR = false;
			i += 1;
		} else {
			let end = i + 1;
			while (end < sanitized.length && sanitized[end] !== '\r' && sanitized[end] !== '\n') {
				end += 1;
			}
			const segment = sanitized.slice(i, end);
			const lastIndex = buffer.lines.length - 1;
			const lastLine = buffer.lines[lastIndex];
			if (!buffer.lineOpen || lastLine === undefined) {
				buffer.lines.push(segment);
				buffer.lineOpen = true;
			} else if (buffer.pendingCR) {
				buffer.lines[lastIndex] = segment;
			} else {
				buffer.lines[lastIndex] = `${lastLine}${segment}`;
			}
			buffer.pendingCR = false;
			i = end;
		}
	}
};

const countLinesHeight = (lines: string[], columns: number, barSize: number): number => {
	let height = 0;
	for (const line of lines) {
		const width = stringWidth(line);
		if (width === 0) {
			height += 1;
		} else {
			height += Math.ceil((width + barSize) / columns);
		}
	}
	return height;
};

/**
 * Renders a log which clears on success and remains on failure
 */
export const taskLog = (opts: TaskLogOptions) => {
	const output: Writable = opts.output ?? process.stdout;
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

	const buffers: [BufferEntry, ...BufferEntry[]] = [createBuffer()];

	const clear = (clearTitle: boolean): void => {
		if (buffers.length === 0) {
			return;
		}

		const columns = getColumns(output);
		let lines = 0;

		if (clearTitle) {
			lines += spacing + 2;
		}

		for (const buffer of buffers) {
			const { result } = buffer;
			if (result !== undefined) {
				if (result.message.length === 0) {
					continue;
				}
				lines += countLinesHeight(result.message.split('\n'), columns, barSize);
				continue;
			}

			if (buffer.lines.length === 0) {
				continue;
			}

			if (buffer.header !== undefined && buffer.header !== '') {
				lines += countLinesHeight(buffer.header.split('\n'), columns, barSize);
			}

			lines += countLinesHeight(buffer.lines, columns, barSize);
		}

		if (lines > 0) {
			lines += 1;
			output.write(erase.lines(lines));
		}
	};
	const printBuffer = (buffer: BufferEntry, messageSpacing?: number, full?: boolean): void => {
		const messageLines = full ? [...buffer.full, ...buffer.lines] : buffer.lines;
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
			(messageLines.length > 0 ? messageLines : ['']).map((line) => styleText('dim', line)),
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
			const { header, lines, full } = buffer;
			if (
				(header === undefined || header.length === 0) &&
				lines.length === 0 &&
				full.length === 0
			) {
				continue;
			}
			printBuffer(buffer, undefined, retainLog === true && full.length > 0);
		}
	};
	const message = (buffer: BufferEntry, msg: string, mopts?: TaskLogMessageOptions) => {
		clear(false);
		const sanitized = stripDestructiveANSI(msg);
		if (mopts?.raw === true) {
			appendRawMessage(buffer, sanitized);
		} else {
			appendLineMessage(buffer, sanitized);
		}
		if (opts.limit !== undefined) {
			const linesToRemove = buffer.lines.length - opts.limit;
			if (linesToRemove > 0) {
				const removedLines = buffer.lines.splice(0, linesToRemove);
				if (retainLog) {
					buffer.full.push(...removedLines);
				}
				if (buffer.lines.length === 0) {
					buffer.lineOpen = false;
					buffer.pendingCR = false;
				}
			}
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
			} else if (buffer.lines.length > 0) {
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
		message(msg: string, mopts?: TaskLogMessageOptions) {
			message(buffers[0], msg, mopts);
		},
		group(name: string) {
			const buffer = createBuffer(name);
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
		error(message: string, opts?: TaskLogCompletionOptions): void {
			clear(true);
			log.error(message, { output, secondarySymbol, spacing: 1 });
			if (opts?.showLog !== false) {
				renderBuffer();
			}
			// clear buffer since error is an end state
			buffers.splice(1, buffers.length - 1);
			resetBuffer(buffers[0]);
		},
		success(message: string, opts?: TaskLogCompletionOptions): void {
			clear(true);
			log.success(message, { output, secondarySymbol, spacing: 1 });
			if (opts?.showLog === true) {
				renderBuffer();
			}
			// clear buffer since success is an end state
			buffers.splice(1, buffers.length - 1);
			resetBuffer(buffers[0]);
		},
	};
};
