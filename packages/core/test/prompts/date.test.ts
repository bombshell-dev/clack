import { cursor } from 'sisteransi';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { default as DatePrompt } from '../../src/prompts/date.js';
import { isCancel } from '../../src/utils/index.js';
import { MockReadable } from '../mock-readable.js';
import { MockWritable } from '../mock-writable.js';

const d = (iso: string) => {
	const [y, m, day] = iso.slice(0, 10).split('-').map(Number) as [number, number, number];
	return new Date(Date.UTC(y, m - 1, day));
};

describe('DatePrompt', () => {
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
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
		});
		instance.prompt();
		expect(output.buffer).to.deep.equal([cursor.hide, 'foo']);
	});

	test('initial value displays correctly', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			initialValue: d('2025-01-15'),
		});
		instance.prompt();
		expect(instance.userInput).to.equal('2025/01/15');
		expect(instance.value).toBeInstanceOf(Date);
		expect(instance.value?.toISOString().slice(0, 10)).to.equal('2025-01-15');
	});

	test('left/right navigates between segments', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			initialValue: d('2025-01-15'),
		});
		instance.prompt();
		expect(instance.segmentCursor).to.deep.equal({ segmentIndex: 0, positionInSegment: 0 });
		input.emit('keypress', undefined, { name: 'right' });
		expect(instance.segmentCursor).to.deep.equal({ segmentIndex: 1, positionInSegment: 0 });
		input.emit('keypress', undefined, { name: 'right' });
		expect(instance.segmentCursor).to.deep.equal({ segmentIndex: 2, positionInSegment: 0 });
		input.emit('keypress', undefined, { name: 'left' });
		expect(instance.segmentCursor).to.deep.equal({ segmentIndex: 1, positionInSegment: 0 });
	});

	test.each([
		[false, '2025-01-05'],
		[true, '2025-05-01'],
	] as const)('clears a pending digit on Tab (shift: %s)', async (shift, expected) => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'MDY',
			initialValue: d('2025-06-20'),
		});
		const result = instance.prompt();
		if (shift) input.emit('keypress', undefined, { name: 'right' });
		input.emit('keypress', '1', { name: '1' });
		input.emit('keypress', undefined, { name: 'tab', shift });
		input.emit('keypress', '5', { name: '5' });
		input.emit('keypress', undefined, { name: 'return' });
		expect(await result).toEqual(d(expected));
	});

	test('up/down increments and decrements segment', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			initialValue: d('2025-01-15'),
		});
		instance.prompt();
		input.emit('keypress', undefined, { name: 'right' }); // move to month
		input.emit('keypress', undefined, { name: 'up' });
		expect(instance.userInput).to.equal('2025/02/15');
		input.emit('keypress', undefined, { name: 'down' });
		expect(instance.userInput).to.equal('2025/01/15');
	});

	test('up/down on one segment leaves other segments blank', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
		});
		instance.prompt();
		expect(instance.userInput).to.equal('____/__/__');
		input.emit('keypress', undefined, { name: 'up' }); // up on year (first segment)
		expect(instance.userInput).to.equal('0001/__/__');
		input.emit('keypress', undefined, { name: 'right' }); // move to month
		input.emit('keypress', undefined, { name: 'up' });
		expect(instance.userInput).to.equal('0001/01/__');
	});

	test('with minDate/maxDate, up on blank segment starts at min', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			minDate: d('2025-03-10'),
			maxDate: d('2025-11-20'),
		});
		instance.prompt();
		expect(instance.userInput).to.equal('____/__/__');
		input.emit('keypress', undefined, { name: 'up' });
		expect(instance.userInput).to.equal('2025/__/__');
		input.emit('keypress', undefined, { name: 'right' });
		input.emit('keypress', undefined, { name: 'up' });
		expect(instance.userInput).to.equal('2025/03/__');
		input.emit('keypress', undefined, { name: 'right' });
		input.emit('keypress', undefined, { name: 'up' });
		expect(instance.userInput).to.equal('2025/03/10');
	});

	test('with minDate/maxDate, down on blank segment starts at max', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			minDate: d('2025-03-10'),
			maxDate: d('2025-11-20'),
		});
		instance.prompt();
		input.emit('keypress', undefined, { name: 'down' });
		expect(instance.userInput).to.equal('2025/__/__');
		input.emit('keypress', undefined, { name: 'right' });
		input.emit('keypress', undefined, { name: 'down' });
		expect(instance.userInput).to.equal('2025/11/__');
		input.emit('keypress', undefined, { name: 'right' });
		input.emit('keypress', undefined, { name: 'down' });
		expect(instance.userInput).to.equal('2025/11/20');
	});

	test('digit-by-digit editing from left to right', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			initialValue: d('2025-01-15'),
		});
		instance.prompt();
		expect(instance.segmentCursor).to.deep.equal({ segmentIndex: 0, positionInSegment: 0 });
		// Type 2,0,2,3 to change year to 2023 (right-to-left fill)
		input.emit('keypress', '2', { name: undefined, sequence: '2' });
		expect(instance.userInput).to.equal('___2/01/15');
		input.emit('keypress', '0', { name: undefined, sequence: '0' });
		expect(instance.userInput).to.equal('__20/01/15');
		input.emit('keypress', '2', { name: undefined, sequence: '2' });
		expect(instance.userInput).to.equal('_202/01/15');
		input.emit('keypress', '3', { name: undefined, sequence: '3' });
		expect(instance.userInput).to.equal('2023/01/15');
	});

	test('ignores digits beyond year length when year is last segment', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'MDY',
			initialValue: d('2025-01-15'),
		});
		instance.prompt();
		input.emit('keypress', undefined, { name: 'right' });
		input.emit('keypress', undefined, { name: 'right' });
		for (const c of '20235') {
			input.emit('keypress', c, { name: undefined, sequence: c });
		}
		expect(instance.userInput).to.equal('01/15/2023');
		expect(instance.value?.toISOString().slice(0, 10)).to.equal('2023-01-15');
	});

	test('backspace clears entire segment at any cursor position', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			initialValue: d('2025-12-21'),
		});
		instance.prompt();
		expect(instance.userInput).to.equal('2025/12/21');
		input.emit('keypress', undefined, { name: 'backspace', sequence: '\x7f' });
		expect(instance.userInput).to.equal('____/12/21');
		expect(instance.segmentCursor).to.deep.equal({ segmentIndex: 0, positionInSegment: 0 });
	});

	test('backspace clears segment when cursor at first char (2___)', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
		});
		instance.prompt();
		input.emit('keypress', '2', { name: undefined, sequence: '2' });
		expect(instance.userInput).to.equal('___2/__/__');
		input.emit('keypress', '\x7f', { name: undefined, sequence: '\x7f' });
		expect(instance.userInput).to.equal('____/__/__');
		expect(instance.segmentCursor).to.deep.equal({ segmentIndex: 0, positionInSegment: 0 });
	});

	test('digit input updates segment and jumps to next when complete', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
		});
		instance.prompt();
		for (const c of '2025') {
			input.emit('keypress', c, { name: undefined, sequence: c });
		}
		expect(instance.userInput).to.equal('2025/__/__');
		expect(instance.segmentCursor).to.deep.equal({ segmentIndex: 1, positionInSegment: 0 });
	});

	test('submit returns Date for valid date', async () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			initialValue: d('2025-01-31'),
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', undefined, { name: 'return' });
		const result = await resultPromise;
		expect(result).toBeInstanceOf(Date);
		expect((result as Date).toISOString().slice(0, 10)).to.equal('2025-01-31');
	});

	test('can cancel', async () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			initialValue: d('2025-01-15'),
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', 'escape', { name: 'escape' });
		const result = await resultPromise;
		expect(isCancel(result)).toBe(true);
	});

	test('defaultValue used when invalid date submitted', async () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
			defaultValue: d('2025-06-15'),
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', undefined, { name: 'return' });
		const result = await resultPromise;
		expect(result).toBeInstanceOf(Date);
		expect((result as Date).toISOString().slice(0, 10)).to.equal('2025-06-15');
	});

	test('clamps the day once the date is complete', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'MDY',
			initialValue: d('2025-01-15'),
		});
		instance.prompt();
		for (const char of '0231') input.emit('keypress', char, { name: char });
		expect(instance.value).to.deep.equal(d('2025-02-28'));
	});

	test('clamps the day when up/down changes the month', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'MDY',
			initialValue: d('2025-01-31'),
		});
		instance.prompt();
		input.emit('keypress', undefined, { name: 'up' });
		expect(instance.value).to.deep.equal(d('2025-02-28'));
	});

	test('does not clamp the day while the year is incomplete', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'MDY',
			initialValue: d('2024-02-29'),
		});
		instance.prompt();
		input.emit('keypress', undefined, { name: 'right' });
		input.emit('keypress', undefined, { name: 'right' });
		for (const char of '202') input.emit('keypress', char, { name: char });
		expect(instance.segmentValues.day).to.equal('29');
	});

	test('validates the clamped date', () => {
		const validate = vi.fn(() => 'too late');
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'MDY',
			initialValue: d('2025-01-15'),
			validate,
		});
		instance.prompt();
		for (const char of '0231') input.emit('keypress', char, { name: char });
		input.emit('keypress', undefined, { name: 'return' });
		expect(validate).toHaveBeenCalledExactlyOnceWith(d('2025-02-28'));
		expect(instance.state).to.equal('error');
	});

	test('validates the default when the date is incomplete', () => {
		const validate = vi.fn(() => undefined);
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'MDY',
			defaultValue: d('2025-01-15'),
			validate,
		});
		instance.prompt();
		input.emit('keypress', '\x7f', { name: 'backspace' });
		input.emit('keypress', undefined, { name: 'return' });
		expect(validate).toHaveBeenCalledExactlyOnceWith(d('2025-01-15'));
	});

	test('supports MDY format', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'MDY',
			initialValue: d('2025-01-15'),
		});
		instance.prompt();
		expect(instance.userInput).to.equal('01/15/2025');
	});

	test('supports DMY format', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'DMY',
			initialValue: d('2025-01-15'),
		});
		instance.prompt();
		expect(instance.userInput).to.equal('15/01/2025');
	});

	test('rejects invalid month via pending tens digit', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
		});
		instance.prompt();
		// Navigate to month
		input.emit('keypress', undefined, { name: 'right' });
		// Type '1' → '01' with pending tens digit (since 1 <= 1)
		input.emit('keypress', '1', { name: undefined, sequence: '1' });
		expect(instance.segmentValues.month).to.equal('01');
		// Type '3' → tries '13' which is > 12 → inline error
		input.emit('keypress', '3', { name: undefined, sequence: '3' });
		expect(instance.inlineError).to.equal('There are only 12 months in a year');
	});

	test('rejects invalid day via pending tens digit', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
		});
		instance.prompt();
		// Navigate to day
		input.emit('keypress', undefined, { name: 'right' });
		input.emit('keypress', undefined, { name: 'right' });
		// Type '2' → '02' with pending (2 <= 2)
		input.emit('keypress', '2', { name: undefined, sequence: '2' });
		input.emit('keypress', '0', { name: undefined, sequence: '0' });
		expect(instance.inlineError).to.equal('');
	});

	test('accepts day 31 via pending tens digit', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
		});
		instance.prompt();
		for (const c of '2024123') {
			input.emit('keypress', c, { name: undefined, sequence: c });
		}
		// Day '3' → '03' with pending (3 <= 3)
		expect(instance.userInput).to.equal('2024/12/03');
		expect(instance.segmentCursor).to.deep.equal({ segmentIndex: 2, positionInSegment: 0 });
		input.emit('keypress', '1', { name: undefined, sequence: '1' });
		expect(instance.userInput).to.equal('2024/12/31');
		expect(instance.value?.toISOString().slice(0, 10)).to.equal('2024-12-31');
	});

	test('accepts day 31 as first segment in DMY format', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'DMY',
		});
		instance.prompt();
		for (const c of '31122024') {
			input.emit('keypress', c, { name: undefined, sequence: c });
		}
		expect(instance.userInput).to.equal('31/12/2024');
		expect(instance.value?.toISOString().slice(0, 10)).to.equal('2024-12-31');
	});

	test('rejects day above 31 via pending tens digit', () => {
		const instance = new DatePrompt({
			input,
			output,
			render: () => 'foo',
			format: 'YMD',
		});
		instance.prompt();
		// Navigate to day
		input.emit('keypress', undefined, { name: 'right' });
		input.emit('keypress', undefined, { name: 'right' });
		// Type '3' → '03' with pending (3 <= 3)
		input.emit('keypress', '3', { name: undefined, sequence: '3' });
		// Type '2' → tries '32' which is > 31 → inline error
		input.emit('keypress', '2', { name: undefined, sequence: '2' });
		expect(instance.inlineError).to.equal('There are only 31 days in any month');
		expect(instance.segmentValues.day).to.equal('03');
	});

	describe('segmentValues and segmentCursor', () => {
		test('segmentValues reflects current input', () => {
			const instance = new DatePrompt({
				input,
				output,
				render: () => 'foo',
				format: 'YMD',
				initialValue: d('2025-01-15'),
			});
			instance.prompt();
			const segmentValues = instance.segmentValues;
			expect(segmentValues.year).to.equal('2025');
			expect(segmentValues.month).to.equal('01');
			expect(segmentValues.day).to.equal('15');
		});

		test('segmentCursor tracks cursor position', () => {
			const instance = new DatePrompt({
				input,
				output,
				render: () => 'foo',
				format: 'YMD',
				initialValue: d('2025-01-15'),
			});
			instance.prompt();
			input.emit('keypress', undefined, { name: 'right' }); // move to month
			const cursor = instance.segmentCursor;
			expect(cursor.segmentIndex).to.equal(1);
			expect(cursor.positionInSegment).to.equal(0);
		});

		test('segmentValues updates on submit', () => {
			const instance = new DatePrompt({
				input,
				output,
				render: () => 'foo',
				format: 'YMD',
				initialValue: d('2025-01-15'),
			});
			instance.prompt();
			input.emit('keypress', undefined, { name: 'return' });
			const segmentValues = instance.segmentValues;
			expect(segmentValues.year).to.equal('2025');
			expect(segmentValues.month).to.equal('01');
			expect(segmentValues.day).to.equal('15');
		});
	});

	describe('formattedValue and segments', () => {
		test('formattedValue returns formatted string', () => {
			const instance = new DatePrompt({
				input,
				output,
				render: () => 'foo',
				format: 'MDY',
				initialValue: d('2025-03-15'),
			});
			instance.prompt();
			expect(instance.formattedValue).to.equal('03/15/2025');
		});

		test('segments exposes segment config', () => {
			const instance = new DatePrompt({
				input,
				output,
				render: () => 'foo',
				format: 'DMY',
			});
			instance.prompt();
			expect(instance.segments).to.deep.equal([
				{ type: 'day', len: 2 },
				{ type: 'month', len: 2 },
				{ type: 'year', len: 4 },
			]);
		});

		test('separator defaults to / for explicit format', () => {
			const instance = new DatePrompt({
				input,
				output,
				render: () => 'foo',
				format: 'YMD',
			});
			instance.prompt();
			expect(instance.separator).to.equal('/');
		});
	});

	describe('locale detection', () => {
		test('locale auto-detects format from Intl', () => {
			const instance = new DatePrompt({
				input,
				output,
				render: () => 'foo',
				locale: 'en-US',
				initialValue: d('2025-03-15'),
			});
			instance.prompt();
			// en-US is MDY
			expect(instance.segments[0]?.type).to.equal('month');
			expect(instance.segments[1]?.type).to.equal('day');
			expect(instance.segments[2]?.type).to.equal('year');
		});

		test('locale separator ignores text after the last segment', () => {
			const instance = new DatePrompt({
				input,
				output,
				render: () => 'foo',
				locale: 'bg-BG', // formats as 15.03.2025 г.
				initialValue: d('2025-03-15'),
			});
			instance.prompt();
			expect(instance.separator).to.equal('.');
			expect(instance.formattedValue).to.equal('15.03.2025');
		});

		test('explicit format overrides locale', () => {
			const instance = new DatePrompt({
				input,
				output,
				render: () => 'foo',
				format: 'YMD',
				locale: 'en-US', // would be MDY, but format takes precedence
				initialValue: d('2025-03-15'),
			});
			instance.prompt();
			expect(instance.segments[0]?.type).to.equal('year');
		});
	});
});
