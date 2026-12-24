import { stripVTControlCharacters } from 'node:util';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as prompts from '../src/index.js';

describe('stream', () => {
	const originalColumns = Object.getOwnPropertyDescriptor(process.stdout, 'columns');
	let written: string;

	const setColumns = (value: number | undefined) => {
		Object.defineProperty(process.stdout, 'columns', { value, configurable: true });
	};

	beforeEach(() => {
		written = '';
		vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
			written += stripVTControlCharacters(String(chunk));
			return true;
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		if (originalColumns) {
			Object.defineProperty(process.stdout, 'columns', originalColumns);
		} else {
			Reflect.deleteProperty(process.stdout, 'columns');
		}
	});

	test.each([undefined, 0])(
		'keeps chunks on one line when stdout has %s columns',
		async (columns) => {
			setColumns(columns);

			await prompts.stream.message(['Hello ', 'there, ', 'friend.']);

			expect(written).toBe(`${prompts.S_BAR}\n${prompts.S_BAR}  Hello there, friend.\n`);
		}
	);

	test('wraps chunks at the terminal width', async () => {
		setColumns(16);

		await prompts.stream.message(['Hello ', 'there, ', 'friend.']);

		expect(written).toBe(
			`${['', '  Hello ', '  there, ', '  friend.'].map((line) => prompts.S_BAR + line).join('\n')}\n`
		);
	});
});
