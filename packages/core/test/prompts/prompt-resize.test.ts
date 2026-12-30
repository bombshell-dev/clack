import { erase } from 'sisteransi';
import { expect, test } from 'vitest';
import Prompt from '../../src/prompts/prompt.js';
import { MockReadable } from '../mock-readable.js';
import { MockWritable } from '../mock-writable.js';

test.each([
	{
		before: 'Title\nabcdefghijklmn\nstatus',
		after: 'Title\nselected',
		rows: 3,
		clearRows: 3,
	},
	{
		before: 'aaaaa bbbbb cccc',
		after: 'selected',
		rows: 10,
		clearRows: 2,
	},
	{
		before: 'a 👩‍💻👩‍💻aaaa',
		after: 'selected',
		rows: 10,
		clearRows: 2,
	},
	{
		before: '1234567\u001b[32m界\u001b[39m1234567',
		after: 'selected',
		rows: 10,
		clearRows: 3,
	},
	{
		before: 'Title\na\tbc\nstatus',
		after: 'Title\nselected',
		rows: 10,
		clearRows: 4,
	},
])('redraws from the reflowed frame: $before', async ({ before, after, rows, clearRows }) => {
	const input = new MockReadable();
	const output = Object.assign(new MockWritable(), { columns: 16, rows });
	const prompt = new Prompt({
		input,
		output,
		render: () => (output.columns === 16 ? before : after),
	});
	const result = prompt.prompt();
	output.buffer = [];

	output.columns = 8;
	output.emit('resize');

	expect(output.buffer).toEqual([erase.lines(clearRows), after]);
	input.emit('keypress', '\x03', { name: 'c' });
	await result;
});

test.each(['Title\nfirst', 'Title\nabcdefg\t\nstatus'])(
	'keeps the line diff when printed cells still fit: %s',
	async (before) => {
		const input = new MockReadable();
		const output = Object.assign(new MockWritable(), { columns: 16, rows: 10 });
		const prompt = new Prompt({
			input,
			output,
			render: () => (output.columns === 16 ? before : 'Title\nnext'),
		});
		const result = prompt.prompt();
		output.buffer = [];

		output.columns = 8;
		output.emit('resize');

		expect(output.buffer).toContain('next');
		expect(output.buffer.join('')).not.toContain('Title');
		input.emit('keypress', '\x03', { name: 'c' });
		await result;
	}
);
