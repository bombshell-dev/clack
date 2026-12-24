import type { Key } from 'node:readline';
import { cursor } from 'sisteransi';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { block, getColumns, getRows } from '../src/utils/index.js';
import { MockReadable } from './mock-readable.js';
import { MockWritable } from './mock-writable.js';

describe('utils', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	describe('block', () => {
		test('clears output on keypress', () => {
			const input = new MockReadable();
			const output = new MockWritable();
			const callback = block({ input, output });

			const event: Key = {
				name: 'x',
			};
			const eventData = Buffer.from('bloop');
			input.emit('keypress', eventData, event);
			callback();
			expect(output.buffer).to.deep.equal([cursor.hide, cursor.move(-1, 0), cursor.show]);
		});

		test('clears output vertically when return pressed', () => {
			const input = new MockReadable();
			const output = new MockWritable();
			const callback = block({ input, output });

			const event: Key = {
				name: 'return',
			};
			const eventData = Buffer.from('bloop');
			input.emit('keypress', eventData, event);
			callback();
			expect(output.buffer).to.deep.equal([cursor.hide, cursor.move(0, -1), cursor.show]);
		});

		test('ignores additional keypresses after dispose', () => {
			const input = new MockReadable();
			const output = new MockWritable();
			const callback = block({ input, output });

			const event: Key = {
				name: 'x',
			};
			const eventData = Buffer.from('bloop');
			input.emit('keypress', eventData, event);
			callback();
			input.emit('keypress', eventData, event);
			expect(output.buffer).to.deep.equal([cursor.hide, cursor.move(-1, 0), cursor.show]);
		});

		test('exits on ctrl-c', () => {
			const input = new MockReadable();
			const output = new MockWritable();
			// purposely don't keep the callback since we would exit the process
			block({ input, output });
			const spy = vi.spyOn(process, 'exit').mockImplementation((() => {
				return;
			}) as () => never);

			const event: Key = {
				name: 'c',
			};
			const eventData = Buffer.from('\x03');
			input.emit('keypress', eventData, event);
			expect(spy).toHaveBeenCalled();
			expect(output.buffer).to.deep.equal([cursor.hide, cursor.show]);
		});

		test('does not clear if overwrite=false', () => {
			const input = new MockReadable();
			const output = new MockWritable();
			const callback = block({ input, output, overwrite: false });

			const event: Key = {
				name: 'c',
			};
			const eventData = Buffer.from('bloop');
			input.emit('keypress', eventData, event);
			callback();
			expect(output.buffer).to.deep.equal([cursor.hide, cursor.show]);
		});
	});

	describe('getColumns and getRows', () => {
		test('use the size of the output', () => {
			const output = Object.assign(new MockWritable(), { columns: 120, rows: 40 });

			expect(getColumns(output)).to.equal(120);
			expect(getRows(output)).to.equal(40);
		});

		test.each([
			{ name: 'has no size', size: {} },
			{ name: 'reports a size of 0', size: { columns: 0, rows: 0 } },
		])('fall back to 80x20 when the output $name', ({ size }) => {
			const output = Object.assign(new MockWritable(), size);

			expect(getColumns(output)).to.equal(80);
			expect(getRows(output)).to.equal(20);
		});
	});
});
