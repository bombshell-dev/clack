import type { Key } from 'node:readline';
import { Prompt, settings } from '@clack/core';
import { beforeEach, describe, expect, test } from 'vitest';
import * as prompts from '../src/index.js';
import { MockReadable, MockWritable } from './test-utils.js';

const ENTER: Key = { name: 'return' };
const DOWN: Key = { name: 'down' };
const SHIFT_TAB: Key = { name: 'tab', shift: true, sequence: '\x1b[Z' };

// biome-ignore lint/suspicious/noControlCharactersInRegex: matching ANSI escapes is the point
const TERMINAL_TOKEN = /\x1b\[(\??)(\d*)([A-Za-z])|\n|[^\x1b\n]/gu;

/** Replays `output` on a minimal terminal and returns what is left on screen. */
function screen(output: MockWritable) {
	const lines = [''];
	let row = 0;
	let col = 0;
	for (const [token, privateMode, n, command] of output.buffer.join('').matchAll(TERMINAL_TOKEN)) {
		if (token === '\n') {
			row++;
			col = 0;
		} else if (command === undefined) {
			const line = (lines[row] ?? '').padEnd(col);
			lines[row] = line.slice(0, col) + token + line.slice(col + 1);
			col++;
		} else if (!privateMode) {
			const count = Number(n || 1);
			if (command === 'A') row = Math.max(0, row - count);
			if (command === 'B') row += count;
			if (command === 'C') col += count;
			if (command === 'D') col = Math.max(0, col - count);
			if (command === 'G') col = 0;
			if (command === 'K') lines[row] = '';
			if (command === 'J') {
				lines[row] = (lines[row] ?? '').slice(0, col);
				lines.length = row + 1;
			}
		}
		lines[row] ??= '';
	}
	return lines.join('\n').trimEnd();
}

describe('group', () => {
	let input: MockReadable;
	let output: MockWritable;
	let visits: string[];

	beforeEach(() => {
		input = new MockReadable();
		output = new MockWritable();
		visits = [];
	});

	/** A step showing a select over `x`/`y` that types the next batch of keys on each visit. */
	const select = (name: string, keysPerVisit: Key[][] = []) => {
		let visit = 0;
		return ({ previous }: { previous?: string }) => {
			visits.push(name);
			const result = prompts.select({
				message: name,
				options: [{ value: 'x' }, { value: 'y' }],
				initialValue: previous,
				input,
				output,
			});
			for (const key of keysPerVisit[visit++] ?? [ENTER]) input.emit('keypress', '', key);
			return result;
		};
	};

	test('goes back to the last step that showed a prompt and restores its answer', async () => {
		const result = await prompts.group(
			{
				a: select('a', [[DOWN, ENTER], [ENTER]]),
				// Shows nothing, even though it is async.
				b: async () => {
					visits.push('b');
					return undefined;
				},
				// Runs work without a prompt.
				c: async () => {
					visits.push('c');
					return 'done';
				},
				d: select('d', [[SHIFT_TAB], [ENTER]]),
			},
			{ navigate: true }
		);

		expect(visits).toEqual(['a', 'b', 'c', 'd', 'a', 'b', 'c', 'd']);
		// `a` was offered `y` back as `previous`, so Enter kept it.
		expect(result).toEqual({ a: 'y', b: undefined, c: 'done', d: 'x' });
		// Leaves no global state behind.
		expect(Prompt.navigator).toBeUndefined();
		expect(settings.aliases.has(SHIFT_TAB.sequence as string)).toBe(false);
	});

	test('going back leaves the same screen as never going back', async () => {
		await prompts.group(
			{ a: select('a'), b: select('b'), c: select('c', [[SHIFT_TAB], [ENTER]]) },
			{ navigate: true }
		);
		const withBack = screen(output);

		output = new MockWritable();
		await prompts.group({ a: select('a'), b: select('b'), c: select('c') }, { navigate: true });

		expect(withBack).toBe(screen(output));
	});

	test('Shift+Tab does nothing on the first step', async () => {
		const result = await prompts.group(
			{ a: select('a', [[SHIFT_TAB, ENTER]]) },
			{ navigate: true }
		);

		expect(visits).toEqual(['a']);
		expect(result).toEqual({ a: 'x' });
	});

	test('Shift+Tab does nothing unless navigate is enabled', async () => {
		const result = await prompts.group({
			a: select('a'),
			b: select('b', [[SHIFT_TAB, DOWN, ENTER]]),
		});

		expect(visits).toEqual(['a', 'b']);
		expect(result).toEqual({ a: 'x', b: 'y' });
	});
});
