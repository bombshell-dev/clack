import { cursor } from 'sisteransi';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { default as GroupMultiSelectPrompt } from '../../src/prompts/group-multiselect.js';
import { MockReadable } from '../mock-readable.js';
import { MockWritable } from '../mock-writable.js';

describe('GroupMultiSelectPrompt', () => {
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
		const instance = new GroupMultiSelectPrompt({
			input,
			output,
			render: () => 'foo',
			options: {
				group: [{ value: 'foo' }, { value: 'bar' }],
			},
		});
		instance.prompt();
		expect(output.buffer).to.deep.equal([cursor.hide, 'foo']);
	});

	test('toggles option with ideographic space (U+3000) committed by IME', () => {
		const instance = new GroupMultiSelectPrompt({
			input,
			output,
			render: () => 'foo',
			options: {
				group: [{ value: 'foo' }, { value: 'bar' }],
			},
			selectableGroups: false,
		});
		instance.prompt();

		input.emit('keypress', '　', { sequence: '\u3000' });
		expect(instance.value).toEqual(['foo']);
		input.emit('keypress', '　', { sequence: '\u3000' });
		expect(instance.value).toEqual([]);
	});

	test('does not throw if empty options are provided', () => {
		const instance = new GroupMultiSelectPrompt({
			input,
			output,
			render: () => 'foo',
			options: {},
		});
		instance.prompt();
		expect(() => input.emit('keypress', ' ', { name: 'space' })).not.toThrow();
	});

	test('a toggles all options across groups, skipping disabled ones', () => {
		const instance = new GroupMultiSelectPrompt({
			input,
			output,
			render: () => 'foo',
			options: {
				one: [{ value: 'foo' }, { value: 'bar', disabled: true }],
				two: [{ value: 'baz' }, { value: 'qux', disabled: true }],
			},
			initialValues: ['qux'],
		});
		instance.prompt();

		input.emit('keypress', 'a', { name: 'a' });
		expect(instance.value).toEqual(['qux', 'foo', 'baz']);
		input.emit('keypress', 'a', { name: 'a' });
		expect(instance.value).toEqual(['qux']);
	});

	test('i inverts the selection across groups, keeping selected disabled options', () => {
		const instance = new GroupMultiSelectPrompt({
			input,
			output,
			render: () => 'foo',
			options: {
				one: [{ value: 'foo' }, { value: 'bar', disabled: true }],
				two: [{ value: 'baz' }, { value: 'qux', disabled: true }],
			},
			initialValues: ['foo', 'qux'],
		});
		instance.prompt();

		input.emit('keypress', 'i', { name: 'i' });
		expect(instance.value).toEqual(['qux', 'baz']);
	});

	test('a and i never select group headers when selectableGroups is false', () => {
		const instance = new GroupMultiSelectPrompt({
			input,
			output,
			render: () => 'foo',
			options: {
				one: [{ value: 'foo' }],
				two: [{ value: 'bar' }],
			},
			selectableGroups: false,
		});
		instance.prompt();

		input.emit('keypress', 'a', { name: 'a' });
		expect(instance.value).toEqual(['foo', 'bar']);
		input.emit('keypress', 'i', { name: 'i' });
		expect(instance.value).toEqual([]);
	});
});
