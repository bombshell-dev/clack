import { styleText } from 'node:util';
import { cursor } from 'sisteransi';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { default as AutocompletePrompt } from '../../src/prompts/autocomplete.js';
import { MockReadable } from '../mock-readable.js';
import { MockWritable } from '../mock-writable.js';

describe('AutocompletePrompt', () => {
	let input: MockReadable;
	let output: MockWritable;
	const testOptions = [
		{ value: 'apple', label: 'Apple' },
		{ value: 'banana', label: 'Banana' },
		{ value: 'cherry', label: 'Cherry' },
		{ value: 'grape', label: 'Grape' },
		{ value: 'orange', label: 'Orange' },
	];

	beforeEach(() => {
		input = new MockReadable();
		output = new MockWritable();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('renders render() result', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
		});
		instance.prompt();
		expect(output.buffer).to.deep.equal([cursor.hide, 'foo']);
	});

	test('initial options match provided options', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
		});

		instance.prompt();

		// Initial state should have all options
		expect(instance.filteredOptions.length).to.equal(testOptions.length);
		expect(instance.cursor).to.equal(0);
	});

	test('cursor navigation with event emitter', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
		});

		instance.prompt();

		// Initial cursor should be at 0
		expect(instance.cursor).to.equal(0);

		// Directly trigger the cursor event with 'down'
		instance.emit('key', '', { name: 'down' });

		// After down event, cursor should be 1
		expect(instance.cursor).to.equal(1);

		// Trigger cursor event with 'up'
		instance.emit('key', '', { name: 'up' });

		// After up event, cursor should be back to 0
		expect(instance.cursor).to.equal(0);
	});

	test('initialValue selects correct option', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
			initialValue: ['cherry'],
		});

		// The cursor should be initialized to the cherry index
		const cherryIndex = testOptions.findIndex((opt) => opt.value === 'cherry');
		expect(instance.cursor).to.equal(cherryIndex);

		// The selectedValue should be cherry
		expect(instance.selectedValues).to.deep.equal(['cherry']);
	});

	test('initialValue defaults to first option when non-multiple', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
		});

		expect(instance.cursor).to.equal(0);
		expect(instance.selectedValues).to.deep.equal(['apple']);
	});

	test('initialValue is empty when multiple', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
			multiple: true,
		});

		expect(instance.cursor).to.equal(0);
		expect(instance.selectedValues).to.deep.equal([]);
	});

	test('filtering through user input', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
		});

		instance.prompt();

		// Initial state should have all options
		expect(instance.filteredOptions.length).to.equal(testOptions.length);

		// Simulate typing 'a' by emitting keypress event
		input.emit('keypress', 'a', { name: 'a' });

		// Check that filtered options are updated to include options with 'a'
		expect(instance.filteredOptions.length).to.be.lessThan(testOptions.length);

		// Check that 'apple' is in the filtered options
		const hasApple = instance.filteredOptions.some((opt) => opt.value === 'apple');
		expect(hasApple).to.equal(true);
	});

	test('default filter function works correctly', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
		});

		instance.prompt();

		input.emit('keypress', 'a', { name: 'a' });
		input.emit('keypress', 'p', { name: 'p' });

		expect(instance.filteredOptions).toEqual([
			{ value: 'apple', label: 'Apple' },
			{ value: 'grape', label: 'Grape' },
		]);

		input.emit('keypress', 'z', { name: 'z' });

		expect(instance.filteredOptions).toEqual([]);
	});

	test('submit without nav resolves to first option in non-multiple', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
		});

		const promise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		const result = await promise;

		expect(instance.selectedValues).to.deep.equal(['apple']);
		expect(result).to.equal('apple');
	});

	test('submit without nav resolves to [] in multiple', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
			multiple: true,
		});

		const promise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		const result = await promise;

		expect(instance.selectedValues).to.deep.equal([]);
		expect(result).to.deep.equal([]);
	});

	test('starts on the first enabled option when the first option is disabled', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: [{ value: 'apple', disabled: true }, { value: 'banana' }, { value: 'cherry' }],
		});

		expect(instance.cursor).to.equal(1);
		expect(instance.focusedValue).to.equal('banana');
		expect(instance.selectedValues).to.deep.equal(['banana']);

		const promise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		expect(await promise).to.equal('banana');
	});

	test('selects the first enabled option instead of a disabled initialValue in single mode', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: [{ value: 'apple' }, { value: 'banana', disabled: true }],
			initialValue: ['banana'],
		});

		expect(instance.cursor).to.equal(0);
		expect(instance.focusedValue).to.equal('apple');
		expect(instance.selectedValues).to.deep.equal(['apple']);

		const promise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		expect(await promise).to.equal('apple');
	});

	test('selects the first option when initialValue is not an option in single mode', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: [{ value: 'apple' }, { value: 'banana' }],
			initialValue: ['kiwi'],
		});

		expect(instance.focusedValue).to.equal('apple');
		expect(instance.selectedValues).to.deep.equal(['apple']);

		const promise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		expect(await promise).to.equal('apple');
	});

	test('Tab does not select a disabled first option in multiple', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: [{ value: 'apple', disabled: true }, { value: 'banana' }],
			multiple: true,
		});

		expect(instance.cursor).to.equal(1);
		expect(instance.focusedValue).to.equal('banana');

		const promise = instance.prompt();
		input.emit('keypress', '\t', { name: 'tab' });
		input.emit('keypress', '', { name: 'return' });
		expect(await promise).to.deep.equal(['banana']);
	});

	test('keeps a disabled initialValue selected in multiple mode', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: [{ value: 'apple', disabled: true }, { value: 'banana' }],
			initialValue: ['apple'],
			multiple: true,
		});

		expect(instance.cursor).to.equal(1);
		expect(instance.focusedValue).to.equal('banana');
		expect(instance.selectedValues).to.deep.equal(['apple']);

		const promise = instance.prompt();
		input.emit('keypress', '\t', { name: 'tab' });
		input.emit('keypress', '', { name: 'return' });
		expect(await promise).to.deep.equal(['apple', 'banana']);
	});

	test('focuses nothing when every option is disabled', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: [
				{ value: 'apple', disabled: true },
				{ value: 'banana', disabled: true },
			],
		});

		expect(instance.focusedValue).to.equal(undefined);
		expect(instance.selectedValues).to.deep.equal([]);

		const promise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		expect(await promise).to.equal(undefined);
	});

	test('arrow keys do not focus a disabled option when every option is disabled', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: [
				{ value: 'apple', disabled: true },
				{ value: 'banana', disabled: true },
			],
		});

		const promise = instance.prompt();
		input.emit('keypress', '', { name: 'down' });
		input.emit('keypress', '', { name: 'up' });
		expect(instance.focusedValue).to.equal(undefined);
		expect(instance.selectedValues).to.deep.equal([]);

		input.emit('keypress', '', { name: 'return' });
		expect(await promise).to.equal(undefined);
	});

	test('arrow keys do not select a disabled option that is the only search match', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: [{ value: 'apple', disabled: true }, { value: 'banana' }],
		});

		const promise = instance.prompt();
		input.emit('keypress', 'a', { name: 'a' });
		input.emit('keypress', 'p', { name: 'p' });
		input.emit('keypress', '', { name: 'down' });
		expect(instance.focusedValue).to.equal(undefined);

		input.emit('keypress', '', { name: 'return' });
		expect(await promise).to.equal(undefined);
	});

	test('arrow keys then space do not select a disabled option that is the only search match in multiple', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			multiple: true,
			options: [{ value: 'apple', disabled: true }, { value: 'banana' }],
		});

		const promise = instance.prompt();
		input.emit('keypress', 'a', { name: 'a' });
		input.emit('keypress', 'p', { name: 'p' });
		input.emit('keypress', '', { name: 'down' });
		input.emit('keypress', ' ', { name: 'space' });
		expect(instance.selectedValues).to.deep.equal([]);

		input.emit('keypress', '', { name: 'return' });
		expect(await promise).to.deep.equal([]);
	});

	test('Tab with empty input and placeholder fills input and submit returns matching option', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
			placeholder: 'apple',
		});

		const promise = instance.prompt();
		input.emit('keypress', '\t', { name: 'tab' });
		input.emit('keypress', '', { name: 'return' });
		const result = await promise;

		expect(instance.userInput).to.equal('apple');
		expect(result).to.equal('apple');
	});

	test('options as function skips default filter', () => {
		const dynamicOptions = [
			{ value: 'apple', label: 'Apple' },
			{ value: 'banana', label: 'Banana' },
		];
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: () => dynamicOptions,
		});

		instance.prompt();

		input.emit('keypress', 'z', { name: 'z' });

		expect(instance.filteredOptions).toEqual(dynamicOptions);
	});

	test('options as function applies user-provided filter', () => {
		const dynamicOptions = [
			{ value: 'apple', label: 'Apple' },
			{ value: 'banana', label: 'Banana' },
			{ value: 'cherry', label: 'Cherry' },
		];
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: () => dynamicOptions,
			filter: (search, opt) => (opt.label ?? '').toLowerCase().endsWith(search.toLowerCase()),
		});

		instance.prompt();

		input.emit('keypress', 'a', { name: 'a' });

		// 'endsWith' matches Banana but not Apple or Cherry
		expect(instance.filteredOptions).toEqual([{ value: 'banana', label: 'Banana' }]);
	});

	test('Tab with non-matching placeholder does not fill input', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
			placeholder: 'Type to search...',
		});

		instance.prompt();
		input.emit('keypress', '\t', { name: 'tab' });

		// Placeholder does not match any option, so input must not be filled with placeholder
		expect(instance.userInput).not.to.equal('Type to search...');
	});

	test('completeOnTab fills input with focused option and submit returns it', async () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
			completeOnTab: true,
		});

		const promise = instance.prompt();
		input.emit('keypress', 'b', { name: 'b' });
		input.emit('keypress', 'a', { name: 'a' });
		input.emit('keypress', 'n', { name: 'n' });
		input.emit('keypress', '\t', { name: 'tab' });
		input.emit('keypress', '', { name: 'return' });
		const result = await promise;

		expect(instance.userInput).to.equal('banana');
		expect(result).to.equal('banana');
	});

	test('completeOnTab with no matches leaves input unchanged', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
			completeOnTab: true,
		});

		instance.prompt();
		input.emit('keypress', 'z', { name: 'z' });
		input.emit('keypress', 'z', { name: 'z' });
		input.emit('keypress', 'z', { name: 'z' });
		input.emit('keypress', '\t', { name: 'tab' });

		expect(instance.userInput).to.equal('zzz');
	});

	test('Tab does not complete when completeOnTab is not set', () => {
		const instance = new AutocompletePrompt({
			input,
			output,
			render: () => 'foo',
			options: testOptions,
		});

		instance.prompt();
		input.emit('keypress', 'b', { name: 'b' });
		input.emit('keypress', 'a', { name: 'a' });
		input.emit('keypress', 'n', { name: 'n' });
		input.emit('keypress', '\t', { name: 'tab' });

		expect(instance.userInput).to.equal('ban');
	});

	describe('userInputWithCursor', () => {
		test('highlights the character at the text cursor', () => {
			const instance = new AutocompletePrompt({
				input,
				output,
				render: () => 'foo',
				options: testOptions,
			});

			instance.prompt();
			input.emit('keypress', 'a', { name: 'a' });
			input.emit('keypress', 'p', { name: 'p' });
			input.emit('keypress', undefined, { name: 'left' });

			expect(instance.userInputWithCursor).to.equal(`a${styleText('inverse', 'p')}`);
		});

		test('highlights a whole astral character', () => {
			const instance = new AutocompletePrompt({
				input,
				output,
				render: () => 'foo',
				options: testOptions,
			});

			instance.prompt();
			input.emit('keypress', 'a', { name: 'a' });
			input.emit('keypress', '👍', { name: undefined });
			input.emit('keypress', undefined, { name: 'left' });

			expect(instance.userInputWithCursor).to.equal(`a${styleText('inverse', '👍')}`);
		});

		test('keeps the text cursor in place when navigating options', () => {
			const instance = new AutocompletePrompt({
				input,
				output,
				render: () => 'foo',
				options: testOptions,
			});

			instance.prompt();
			input.emit('keypress', 'a', { name: 'a' });
			input.emit('keypress', 'n', { name: 'n' });
			input.emit('keypress', undefined, { name: 'left' });
			input.emit('keypress', undefined, { name: 'left' });
			input.emit('keypress', undefined, { name: 'down' });

			expect(instance.cursor).to.equal(1);
			expect(instance.userInputWithCursor).to.equal(`${styleText('inverse', 'a')}n`);
		});
	});
});
