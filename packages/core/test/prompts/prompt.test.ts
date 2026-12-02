import { type } from 'arktype';
import { cursor, erase } from 'sisteransi';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { default as Prompt } from '../../src/prompts/prompt.js';
import { isCancel, settings } from '../../src/utils/index.js';
import { MockReadable } from '../mock-readable.js';
import { MockWritable } from '../mock-writable.js';

const waitForTick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Prompt', () => {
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
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});
		// leave the promise hanging since we don't want to submit in this test
		instance.prompt();
		expect(output.buffer).to.deep.equal([cursor.hide, 'foo']);
	});

	test('submits on return key', async () => {
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		const result = await resultPromise;
		expect(result).to.equal(undefined);
		expect(isCancel(result)).to.equal(false);
		expect(instance.state).to.equal('submit');
		expect(output.buffer).to.deep.equal([cursor.hide, 'foo', '\n', cursor.show]);
	});

	test('cancels on ctrl-c', async () => {
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', '\x03', { name: 'c' });
		const result = await resultPromise;
		expect(isCancel(result)).to.equal(true);
		expect(instance.state).to.equal('cancel');
		expect(output.buffer).to.deep.equal([cursor.hide, 'foo', '\n', cursor.show]);
	});

	test('does not write initialValue to value', () => {
		const eventSpy = vi.fn();
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
			initialValue: 'bananas',
		});
		instance.on('value', eventSpy);
		instance.prompt();
		expect(instance.value).to.equal(undefined);
		expect(eventSpy).not.toHaveBeenCalled();
	});

	test('re-renders on resize', () => {
		const renderFn = vi.fn().mockImplementation(() => 'foo');
		const instance = new Prompt({
			input,
			output,
			render: renderFn,
		});
		instance.prompt();

		expect(renderFn).toHaveBeenCalledTimes(1);

		output.emit('resize');

		expect(renderFn).toHaveBeenCalledTimes(2);
	});

	test.each([
		{ columns: 4, text: 'abcdefgh', wrapped: 'abcd\nefgh' },
		{ columns: 7, text: 'abcdefghijklmnop', wrapped: 'abcdefg\nhijklmn\nop' },
	])(
		'wraps and clears frames using the output width ($columns columns)',
		async ({ columns, text, wrapped }) => {
			Object.assign(output, { columns });
			const render = vi.fn(() => text);
			const instance = new Prompt({ input, output, render });
			const result = instance.prompt();

			expect(output.buffer).to.deep.equal([cursor.hide, wrapped]);

			output.buffer = [];
			render.mockReturnValue('x');
			output.emit('resize');

			expect(output.buffer).to.deep.equal([
				cursor.move(-999, -(wrapped.split('\n').length - 1)),
				erase.down(),
				'x',
			]);
			input.emit('keypress', '\x03', { name: 'c' });
			await result;
		}
	);

	test('state is active after first render', async () => {
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});

		expect(instance.state).to.equal('initial');

		instance.prompt();

		expect(instance.state).to.equal('active');
	});

	test('emits truthy confirm on y press', () => {
		const eventFn = vi.fn();
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});

		instance.on('confirm', eventFn);

		instance.prompt();

		input.emit('keypress', 'y', { name: 'y' });

		expect(eventFn).toBeCalledWith(true);
	});

	test('emits falsey confirm on n press', () => {
		const eventFn = vi.fn();
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});

		instance.on('confirm', eventFn);

		instance.prompt();

		input.emit('keypress', 'n', { name: 'n' });

		expect(eventFn).toBeCalledWith(false);
	});

	test('emits key event for unknown chars', () => {
		const eventSpy = vi.fn();
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});

		instance.on('key', eventSpy);

		instance.prompt();

		input.emit('keypress', 'z', { name: 'z' });

		expect(eventSpy).toBeCalledWith('z', { name: 'z' });
	});

	test('emits cursor events for movement keys', () => {
		const keys = ['up', 'down', 'left', 'right'];
		const eventSpy = vi.fn();
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});

		instance.on('cursor', eventSpy);

		instance.prompt();

		for (const key of keys) {
			input.emit('keypress', key, { name: key });
			expect(eventSpy).toBeCalledWith(key);
		}
	});

	test('emits cursor events for movement key aliases when not tracking', () => {
		const keys = [
			['k', 'up'],
			['j', 'down'],
			['h', 'left'],
			['l', 'right'],
		];
		const eventSpy = vi.fn();
		const instance = new Prompt(
			{
				input,
				output,
				render: () => 'foo',
			},
			false
		);

		instance.on('cursor', eventSpy);

		instance.prompt();

		for (const [alias, key] of keys) {
			input.emit('keypress', alias, { name: alias });
			expect(eventSpy).toBeCalledWith(key);
		}
	});

	test('aborts on abort signal', () => {
		const abortController = new AbortController();

		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
			signal: abortController.signal,
		});

		instance.prompt();

		expect(instance.state).to.equal('active');

		abortController.abort();

		expect(instance.state).to.equal('cancel');
	});

	test('returns immediately if signal is already aborted', () => {
		const abortController = new AbortController();
		abortController.abort();

		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
			signal: abortController.signal,
		});
		instance.prompt();

		expect(instance.state).to.equal('cancel');
	});

	test('cancels when the input ends', async () => {
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});
		const resultPromise = instance.prompt();
		input.close();
		input.resume();

		const result = await resultPromise;
		expect(isCancel(result)).to.equal(true);
		expect(instance.state).to.equal('cancel');
		expect(output.buffer.at(-1)).to.equal(cursor.show);
		expect(input.listenerCount('end')).to.equal(0);
	});

	test('cancels immediately if the input has already ended', async () => {
		input.close();
		input.resume();
		await new Promise((resolve) => input.once('end', resolve));

		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});
		const result = await instance.prompt();
		expect(isCancel(result)).to.equal(true);
		expect(instance.state).to.equal('cancel');
	});

	test('does not cancel a submitted prompt when the input ends afterwards', async () => {
		const instance = new Prompt({
			input,
			output,
			render: () => 'foo',
		});
		const resultPromise = instance.prompt();
		input.emit('keypress', '', { name: 'return' });
		input.close();
		input.resume();

		const result = await resultPromise;
		expect(isCancel(result)).to.equal(false);
		expect(instance.state).to.equal('submit');
	});

	describe('function validation', () => {
		test('accepts invalid initial value', () => {
			const instance = new Prompt({
				input,
				output,
				render: () => 'foo',
				initialValue: 'invalid',
				validate: (value) => (value === 'valid' ? undefined : 'must be valid'),
			});
			instance.prompt();

			expect(instance.state).to.equal('active');
			expect(instance.error).to.equal('');
		});

		test('validates value on return', () => {
			const instance = new Prompt({
				input,
				output,
				render: () => 'foo',
				validate: (value) => (value === 'valid' ? undefined : 'must be valid'),
			});
			instance.prompt();

			instance.value = 'invalid';

			input.emit('keypress', '', { name: 'return' });

			expect(instance.state).to.equal('error');
			expect(instance.error).to.equal('must be valid');
		});

		test('validates value with Error object', () => {
			const instance = new Prompt({
				input,
				output,
				render: () => 'foo',
				validate: (value) => (value === 'valid' ? undefined : new Error('must be valid')),
			});
			instance.prompt();

			instance.value = 'invalid';
			input.emit('keypress', '', { name: 'return' });

			expect(instance.state).to.equal('error');
			expect(instance.error).to.equal('must be valid');
		});

		test('validates value with regex validation', () => {
			const instance = new Prompt<string>({
				input,
				output,
				render: () => 'foo',
				validate: (value) => (/^[A-Z]+$/.test(value ?? '') ? undefined : 'Invalid value'),
			});
			instance.prompt();

			instance.value = 'Invalid Value $$$';
			input.emit('keypress', '', { name: 'return' });

			expect(instance.state).to.equal('error');
			expect(instance.error).to.equal('Invalid value');
		});

		test('accepts valid value with regex validation', () => {
			const instance = new Prompt<string>({
				input,
				output,
				render: () => 'foo',
				validate: (value) => (/^[A-Z]+$/.test(value ?? '') ? undefined : 'Invalid value'),
			});
			instance.prompt();

			instance.value = 'VALID';
			input.emit('keypress', '', { name: 'return' });

			expect(instance.state).to.equal('submit');
			expect(instance.error).to.equal('');
		});
	});

	describe('accessible', () => {
		const originalEnv = process.env.ACCESSIBLE;

		afterEach(() => {
			if (originalEnv === undefined) {
				delete process.env.ACCESSIBLE;
			} else {
				process.env.ACCESSIBLE = originalEnv;
			}
			settings.accessible = undefined;
		});

		test('accessible: true option enables it', () => {
			const instance = new Prompt({
				input,
				output,
				render: () => 'foo',
				accessible: true,
			});

			expect(instance.accessible).to.equal(true);
		});

		test('accessible: false option overrides the env var', () => {
			process.env.ACCESSIBLE = '1';
			const instance = new Prompt({
				input,
				output,
				render: () => 'foo',
				accessible: false,
			});

			expect(instance.accessible).to.equal(false);
		});

		test('falls through to the env var when option is unset', () => {
			delete process.env.ACCESSIBLE;
			const instance = new Prompt({
				input,
				output,
				render: () => 'foo',
			});

			expect(instance.accessible).to.equal(false);
			process.env.ACCESSIBLE = '1';
			expect(instance.accessible).to.equal(true);
		});
	});

	describe('standard schema', () => {
		test('accepts invalid initial value', () => {
			const instance = new Prompt<string>({
				input,
				output,
				render: () => 'foo',
				initialValue: 'invalid',
				validate: type("'valid'"),
			});
			instance.prompt();

			expect(instance.state).to.equal('active');
			expect(instance.error).to.equal('');
		});

		test('validates value on return', () => {
			const instance = new Prompt<string>({
				input,
				output,
				render: () => 'foo',
				validate: type("'valid'"),
			});
			instance.prompt();

			instance.value = 'invalid';

			input.emit('keypress', '', { name: 'return' });

			expect(instance.state).to.equal('error');
			expect(instance.error).to.equal('must be "valid" (was "invalid")');
		});
	});

	test('validates value with async validation', async () => {
		const instance = new Prompt<string>({
			input,
			output,
			render: () => 'foo',
			validate: async (value) => {
				await waitForTick();
				return value === 'valid' ? undefined : 'Invalid value';
			},
		});
		instance.prompt();

		instance.value = 'invalid';
		input.emit('keypress', '', { name: 'return' });

		expect(instance.state).to.equal('validating');
		await waitForTick(); // Wait for the validation to complete
		expect(instance.state).to.equal('error');
		expect(instance.error).to.equal('Invalid value');
	});

	test('accepts valid value with async validation', async () => {
		const instance = new Prompt<string>({
			input,
			output,
			render: () => 'foo',
			validate: async (value) => {
				await waitForTick();
				return value === 'valid' ? undefined : 'Invalid value';
			},
		});
		instance.prompt();

		instance.value = 'valid';
		input.emit('keypress', '', { name: 'return' });

		expect(instance.state).to.equal('validating');
		await waitForTick(); // Wait for the validation to complete
		expect(instance.state).to.equal('submit');
		expect(instance.error).to.equal('');
	});

	test('ignores keypresses while async validation is pending', async () => {
		const eventSpy = vi.fn();
		let resolveValidation: (problem: string | undefined) => void;
		const validation = new Promise<string | undefined>((resolve) => {
			resolveValidation = resolve;
		});
		const instance = new Prompt<string>({
			input,
			output,
			render: () => 'foo',
			validate: () => validation,
		});
		const resultPromise = instance.prompt();

		instance.value = 'valid';
		input.emit('keypress', '', { name: 'return' });

		expect(instance.state).to.equal('validating');

		instance.on('key', eventSpy);
		input.emit('keypress', 'z', { name: 'z' });
		input.emit('keypress', '\x03', { name: 'c' });

		expect(eventSpy).not.toHaveBeenCalled();
		expect(instance.state).to.equal('validating');

		// biome-ignore lint/style/noNonNullAssertion: We know resolveValidation is defined
		resolveValidation!(undefined);
		await resultPromise;

		expect(instance.state).to.equal('submit');
		expect(instance.error).to.equal('');
	});

	describe('navigator', () => {
		const SHIFT_TAB = { name: 'tab', shift: true, sequence: '\x1b[Z' };
		const navigator = (canGoBack: boolean) => ({
			canGoBack: () => canGoBack,
			back: vi.fn(),
			finalized: vi.fn(),
		});

		beforeEach(() => {
			settings.aliases.set(SHIFT_TAB.sequence, 'back');
		});

		afterEach(() => {
			Prompt.navigator = undefined;
			settings.aliases.delete(SHIFT_TAB.sequence);
		});

		test('ignores back without a navigator that allows it', async () => {
			for (const nav of [undefined, navigator(false)]) {
				Prompt.navigator = nav;
				const instance = new Prompt({ input, output, render: () => 'foo' });
				const resultPromise = instance.prompt();
				input.emit('keypress', '', SHIFT_TAB);
				input.emit('keypress', '', { name: 'return' });
				expect(await resultPromise).to.equal(undefined);
				if (nav) expect(nav.back).not.toHaveBeenCalled();
			}
		});

		test('on back, erases its frame and notifies the navigator without resolving', async () => {
			const nav = navigator(true);
			Prompt.navigator = nav;
			const instance = new Prompt({ input, output, render: () => 'foo\nbar' });
			const settled = vi.fn();
			instance.prompt().then(settled);
			input.emit('keypress', '', SHIFT_TAB);
			await waitForTick();

			expect(nav.back).toHaveBeenCalledOnce();
			expect(nav.finalized).not.toHaveBeenCalled();
			expect(settled).not.toHaveBeenCalled();
			expect(output.buffer.slice(-3)).to.deep.equal([
				cursor.move(-999, -1),
				erase.down(),
				cursor.show,
			]);
		});

		test('reports the rows a finalized prompt leaves on screen', async () => {
			const nav = navigator(false);
			Prompt.navigator = nav;
			const instance = new Prompt({ input, output, render: () => 'foo\nbar' });
			const resultPromise = instance.prompt();
			input.emit('keypress', '', { name: 'return' });
			await resultPromise;

			// `foo` and `bar`; the newline written on close puts the cursor below them.
			expect(nav.finalized).toHaveBeenCalledWith(output, 2);
		});
	});
});
