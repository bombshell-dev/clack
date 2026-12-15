import type { Key } from 'node:readline';
import { cursor } from 'sisteransi';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { block } from '../src/utils/index.js';
import { MockReadable } from './mock-readable.js';
import { MockWritable } from './mock-writable.js';

type MockTTYReadStream = MockReadable & {
	isTTY: boolean;
	isRaw: boolean;
	rawModeChanges: { mode: boolean; flowing: boolean | null }[];
};

vi.mock('node:tty', async (importOriginal) => {
	const { MockReadable } = await import('./mock-readable.js');
	class ReadStream extends MockReadable {
		isTTY = true;
		isRaw = false;
		rawModeChanges: { mode: boolean; flowing: boolean | null }[] = [];
		setRawMode(mode: boolean) {
			this.rawModeChanges.push({ mode, flowing: this.readableFlowing });
			this.isRaw = mode;
			return this;
		}
	}
	return { ...(await importOriginal<typeof import('node:tty')>()), ReadStream };
});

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

	describe('block raw mode', () => {
		const platform = process.platform;

		afterEach(() => {
			Object.defineProperty(process, 'platform', { value: platform });
		});

		const setup = async (value: NodeJS.Platform) => {
			Object.defineProperty(process, 'platform', { value });
			vi.resetModules();
			const { block } = await import('../src/utils/index.js');
			const { ReadStream } = await import('node:tty');
			const input = new (ReadStream as unknown as new () => MockTTYReadStream)();
			return { block, input, output: new MockWritable() };
		};
		const nextTurn = () => new Promise((resolve) => setImmediate(resolve));

		test('restores raw mode on dispose', async () => {
			const { block, input, output } = await setup('linux');
			const callback = block({ input, output });
			expect(input.isRaw).toBe(true);
			callback();
			expect(input.isRaw).toBe(false);
		});

		test('restores raw mode on windows once input has stopped flowing', async () => {
			const { block, input, output } = await setup('win32');
			const callback = block({ input, output });
			expect(input.isRaw).toBe(true);
			callback();
			await nextTurn();
			expect(input.isRaw).toBe(false);
			expect(input.rawModeChanges.filter(({ mode }) => !mode)).toEqual([
				{ mode: false, flowing: false },
			]);
		});

		test('keeps raw mode on windows when the next prompt takes over input', async () => {
			const { block, input, output } = await setup('win32');
			block({ input, output })();
			const callback = block({ input, output });
			await nextTurn();
			expect(input.isRaw).toBe(true);
			callback();
			await nextTurn();
			expect(input.isRaw).toBe(false);
		});
	});
});
