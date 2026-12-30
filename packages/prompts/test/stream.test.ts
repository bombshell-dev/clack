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

	test('continues the line after a chunk that contains a newline', async () => {
		setColumns(40);

		await prompts.stream.message([
			'Here is the list you asked for:\n- one\n- two',
			' and',
			' more',
		]);

		expect(written).toBe(
			`${['', '  Here is the list you asked for:', '  - one', '  - two and more'].map((line) => prompts.S_BAR + line).join('\n')}\n`
		);
	});

	test('draws one guide bar for a chunk that starts with a newline', async () => {
		setColumns(40);

		await prompts.stream.message(['Intro', '\nthis is a longer next line']);

		expect(written).toBe(
			`${['', '  Intro', '  this is a longer next line'].map((line) => prompts.S_BAR + line).join('\n')}\n`
		);
	});

	test('keeps a blank line after spaces at the end of a full line', async () => {
		setColumns(16);

		await prompts.stream.message(['Twelve chars', ' \n\nfoo']);

		expect(written).toBe(
			`${['', '  Twelve chars', '  ', '  foo'].map((line) => prompts.S_BAR + line).join('\n')}\n`
		);
	});

	test('adds no blank line after styled spaces at the end of a full line', async () => {
		setColumns(16);

		await prompts.stream.message(['Twelve chars', '\x1b[31m \x1b[39m\nfoo']);

		expect(written).toBe(
			`${['', '  Twelve chars', '  foo'].map((line) => prompts.S_BAR + line).join('\n')}\n`
		);
	});

	test('wraps when the text before a newline does not fit', async () => {
		setColumns(16);

		await prompts.stream.message(['Hello ', 'everyone,\nmy ', 'friend.']);

		expect(written).toBe(
			`${['', '  Hello ', '  everyone,', '  my friend.'].map((line) => prompts.S_BAR + line).join('\n')}\n`
		);
	});
});
