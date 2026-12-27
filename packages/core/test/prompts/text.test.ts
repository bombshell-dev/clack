import { styleText } from 'node:util';
import { cursor } from 'sisteransi';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { default as TextPrompt } from '../../src/prompts/text.js';
import { MockReadable } from '../mock-readable.js';
import { MockWritable } from '../mock-writable.js';

describe('TextPrompt', () => {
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
		const instance = new TextPrompt({
			input,
			output,
			render: () => 'foo',
		});
		// leave the promise hanging since we don't want to submit in this test
		instance.prompt();
		expect(output.buffer).to.deep.equal([cursor.hide, 'foo']);
	});

	test('sets default value on finalize if no value', async () => {
		const instance = new TextPrompt({
			input,
			output,
			render: () => 'foo',
			defaultValue: 'bleep bloop',
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		const result = await resultPromise;
		expect(result).to.equal('bleep bloop');
	});

	test('validates the default value when submitting empty input', async () => {
		const validate = vi.fn((value: string | undefined) =>
			value ? undefined : 'Please enter a value'
		);
		const instance = new TextPrompt({
			input,
			output,
			render: () => 'foo',
			defaultValue: 'bleep bloop',
			validate,
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		const result = await resultPromise;
		expect(validate).toHaveBeenCalledWith('bleep bloop');
		expect(result).to.equal('bleep bloop');
	});

	test('reports a validation error for an invalid default value', async () => {
		const instance = new TextPrompt({
			input,
			output,
			render: () => 'foo',
			defaultValue: 'nope',
			validate: (value) => (value === 'nope' ? 'Invalid value' : undefined),
		});
		instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		expect(instance.state).to.equal('error');
		expect(instance.error).to.equal('Invalid value');
	});

	test('validates typed input instead of the default value', async () => {
		const validate = vi.fn(() => undefined);
		const instance = new TextPrompt({
			input,
			output,
			render: () => 'foo',
			defaultValue: 'bleep bloop',
			validate,
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', 'x', { name: 'x' });
		input.emit('keypress', '', { name: 'return' });
		const result = await resultPromise;
		expect(validate).toHaveBeenCalledWith('x');
		expect(result).to.equal('x');
	});

	test('keeps value on finalize', async () => {
		const instance = new TextPrompt({
			input,
			output,
			render: () => 'foo',
			defaultValue: 'bleep bloop',
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', 'x', { name: 'x' });
		input.emit('keypress', '', { name: 'return' });
		const result = await resultPromise;
		expect(result).to.equal('x');
	});

	describe('cursor', () => {
		test('can get cursor', () => {
			const instance = new TextPrompt({
				input,
				output,
				render: () => 'foo',
			});

			expect(instance.cursor).to.equal(0);
		});
	});

	describe('userInputWithCursor', () => {
		test('returns value on submit', () => {
			const instance = new TextPrompt({
				input,
				output,
				render: () => 'foo',
			});
			instance.prompt();
			input.emit('keypress', 'x', { name: 'x' });
			input.emit('keypress', '', { name: 'return' });
			expect(instance.userInputWithCursor).to.equal('x');
		});

		test('highlights cursor position', () => {
			const instance = new TextPrompt({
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
			const instance = new TextPrompt({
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
			const instance = new TextPrompt({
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

		test('does not use placeholder as value when pressing enter', async () => {
			const instance = new TextPrompt({
				input,
				output,
				render: () => 'foo',
				placeholder: '  (hit Enter to use default)',
				defaultValue: 'default-value',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('default-value');
		});

		test('returns empty string when no value and no default', async () => {
			const instance = new TextPrompt({
				input,
				output,
				render: () => 'foo',
				placeholder: '  (hit Enter to use default)',
			});
			const resultPromise = instance.prompt();
			input.emit('keypress', '', { name: 'return' });
			const result = await resultPromise;
			expect(result).to.equal('');
		});
	});
});
