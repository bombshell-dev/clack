import { styleText } from 'node:util';
import { cursor } from 'sisteransi';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { default as MultiLinePrompt } from '../../src/prompts/multi-line.js';
import { MockReadable } from '../mock-readable.js';
import { MockWritable } from '../mock-writable.js';

describe('MultiLinePrompt', () => {
	let input: MockReadable;
	let output: MockWritable;

	beforeEach(() => {
		input = new MockReadable();
		output = new MockWritable();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('renders render() result', () => {
		const instance = new MultiLinePrompt({
			input,
			output,
			render: () => 'foo',
		});
		instance.prompt();
		expect(output.buffer).to.deep.equal([cursor.hide, 'foo']);
	});

	test('sets default value on finalize if no value', async () => {
		const instance = new MultiLinePrompt({
			input,
			output,
			render: () => 'foo',
			defaultValue: 'bleep bloop',
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		input.emit('keypress', '', { name: 'return' });
		const result = await resultPromise;
		expect(result).to.equal('bleep bloop');
	});

	test('keeps value on finalize', async () => {
		const instance = new MultiLinePrompt({
			input,
			output,
			render: () => 'foo',
			defaultValue: 'bleep bloop',
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', 'x', { name: 'x' });
		input.emit('keypress', '', { name: 'return' });
		input.emit('keypress', '', { name: 'return' });
		const result = await resultPromise;
		expect(result).to.equal('x');
	});

	test('sets initial value from initialValue', async () => {
		const instance = new MultiLinePrompt({
			input,
			output,
			render: () => 'foo',
			initialValue: 'bleep bloop',
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		input.emit('keypress', '', { name: 'return' });
		const result = await resultPromise;
		expect(result).to.equal('bleep bloop');
	});

	test('sets initial value from initialUserInput', async () => {
		const instance = new MultiLinePrompt({
			input,
			output,
			render: () => 'foo',
			initialUserInput: 'bleep bloop',
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		input.emit('keypress', '', { name: 'return' });
		const result = await resultPromise;
		expect(result).to.equal('bleep bloop');
	});

	describe('cursor', () => {
		test('can get cursor', () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});

			expect(instance.cursor).to.equal(0);
		});
	});

	describe('userInputWithCursor', () => {
		test('returns value on submit', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			expect(instance.userInputWithCursor).to.equal('x');
			const value = await resultPromise;
			expect(value).to.equal('x');
		});

		test('double return does not submit mid-value', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			expect(instance.userInput).to.equal('x\n\ny');
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});

		test('highlights cursor position', () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			instance.prompt();
			const keys = 'foo';
			for (let i = 0; i < keys.length; i++) {
				input.emit('keypress', keys[i], { name: keys[i] });
			}
			input.emit('keypress', undefined, { name: 'left' });
			expect(instance.userInputWithCursor).to.equal(`fo${styleText('inverse', 'o')}`);
		});

		test('highlights a whole astral character', () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '👍', { name: undefined });
			input.emit('keypress', undefined, { name: 'left' });
			expect(instance.userInputWithCursor).to.equal(`x${styleText('inverse', '👍')}`);
		});

		test('shows cursor at end if beyond value', () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			instance.prompt();
			const keys = 'foo';
			for (let i = 0; i < keys.length; i++) {
				input.emit('keypress', keys[i], { name: keys[i] });
			}
			input.emit('keypress', undefined, { name: 'right' });
			expect(instance.userInputWithCursor).to.equal('foo█');
		});
	});

	describe('key', () => {
		test('return inserts newline', () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			expect(instance.userInput).to.equal('x\n');
		});

		test('double return submits', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('x');
		});

		test('double return inserts when showSubmit is true', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
				showSubmit: true,
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '\t', { name: 'tab' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('x\n\n');
		});

		test('typing when submit selected jumps back to text', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
				showSubmit: true,
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '\t', { name: 'tab' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '\t', { name: 'tab' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('xy');
		});

		test('space inserts space', () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', ' ', { name: 'space' });
			expect(instance.userInput).to.equal('x ');
		});

		test('shift modifier inserts uppercase characters', () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', 'X', { name: 'x', shift: true });
			expect(instance.userInput).to.equal('xX');
		});

		test('typing continues after an astral character', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', '👍', { name: undefined });
			input.emit('keypress', 'x', { name: 'x' });
			expect(instance.userInput).to.equal('👍x');
			expect(instance.cursor).to.equal(3);
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('👍x');
		});

		test('backspace deletes previous char', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'backspace' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('x');
		});

		test('delete deletes next char', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'delete' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('x');
		});

		test('backspace deletes a whole astral character', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '👍', { name: undefined });
			input.emit('keypress', '\x7f', { name: 'backspace' });
			expect(instance.userInput).to.equal('x');
			expect(instance.cursor).to.equal(1);
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});

		test('delete deletes a whole astral character', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', '👍', { name: undefined });
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'delete' });
			expect(instance.userInput).to.equal('x');
			expect(instance.cursor).to.equal(0);
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});

		test('delete does nothing at end', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'delete' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('x');
		});

		test('backspace does nothing at start', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'backspace' });
			expect(instance.userInput).to.equal('x');
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});

		test('backspace at start does not insert its control character', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			// a terminal sends DEL (or BS) as the character of the backspace key
			input.emit('keypress', '\x7f', { name: 'backspace', sequence: '\x7f' });
			expect(instance.userInput).to.equal('');
			input.emit('keypress', '\b', { name: 'backspace', sequence: '\b' });
			expect(instance.userInput).to.equal('');
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('x');
		});

		test('ctrl key combinations do not insert control characters', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			// ctrl+a and ctrl+u arrive as the control characters SOH and NAK
			input.emit('keypress', '\x01', { name: 'a', sequence: '\x01', ctrl: true });
			input.emit('keypress', '\x15', { name: 'u', sequence: '\x15', ctrl: true });
			expect(instance.userInput).to.equal('x');
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('x');
		});

		test('tab and newline characters are still inserted', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '\t', { name: 'tab', sequence: '\t' });
			input.emit('keypress', '\n', { name: 'enter', sequence: '\n' });
			input.emit('keypress', 'y', { name: 'y' });
			expect(instance.userInput).to.equal('x\t\ny');
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});

		test('left moves left until start', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', 'y', { name: 'y' });
			expect(instance.userInput).to.equal('yx');
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});

		test('right moves right until end', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'right' });
			input.emit('keypress', '', { name: 'right' });
			input.emit('keypress', 'z', { name: 'z' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('xyz');
		});

		test('left and right move over an astral character', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '👍', { name: undefined });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', 'a', { name: 'a' });
			input.emit('keypress', '', { name: 'right' });
			input.emit('keypress', 'b', { name: 'b' });
			expect(instance.userInput).to.equal('xa👍by');
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});

		test('left moves across lines', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', 'z', { name: 'z' });
			expect(instance.userInput).to.equal('xz\ny');
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});

		test('right moves across lines', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'right' });
			input.emit('keypress', '', { name: 'right' });
			input.emit('keypress', 'z', { name: 'z' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('x\nyz');
		});

		test('up moves up a line', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'up' });
			input.emit('keypress', 'z', { name: 'z' });
			expect(instance.userInput).to.equal('xz\ny');
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});

		test('down moves down a line', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'up' });
			input.emit('keypress', '', { name: 'down' });
			input.emit('keypress', 'z', { name: 'z' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('x\nyz');
		});

		test('down does not land inside an astral character', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '👍', { name: undefined });
			input.emit('keypress', '', { name: 'up' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', '', { name: 'down' });
			input.emit('keypress', 'z', { name: 'z' });
			expect(instance.userInput).to.equal('xy\nz👍');
			input.emit('keypress', '', { name: 'escape' });
			await resultPromise;
		});
	});

	describe('submitOnEnter', () => {
		test('submits on a single return', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
				submitOnEnter: true,
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			expect(await resultPromise).to.equal('x');
		});

		test('meta+return inserts a new line', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
				submitOnEnter: true,
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', undefined, { name: 'return', meta: true });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'return' });
			expect(await resultPromise).to.equal('x\ny');
		});

		test('ctrl+j inserts a new line', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
				submitOnEnter: true,
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '\n', { name: 'enter' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'return' });
			expect(await resultPromise).to.equal('x\ny');
		});

		test('meta+return inserts a new line at the cursor', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
				submitOnEnter: true,
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', 'y', { name: 'y' });
			input.emit('keypress', '', { name: 'left' });
			input.emit('keypress', undefined, { name: 'return', meta: true });
			input.emit('keypress', '', { name: 'return' });
			expect(await resultPromise).to.equal('x\ny');
		});

		test('submits on return even when showSubmit is enabled', async () => {
			const instance = new MultiLinePrompt({
				input,
				output,
				render: () => 'foo',
				submitOnEnter: true,
				showSubmit: true,
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			expect(await resultPromise).to.equal('x');
		});
	});
});
