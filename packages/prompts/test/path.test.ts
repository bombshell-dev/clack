import { vol } from 'memfs';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import * as prompts from '../src/index.js';
import { MockReadable, MockWritable } from './test-utils.js';

vi.mock('node:fs');

describe.each(['true', 'false'])('text (isCI = %s)', (isCI) => {
	let originalCI: string | undefined;
	let output: MockWritable;
	let input: MockReadable;

	beforeAll(() => {
		originalCI = process.env.CI;
		process.env.CI = isCI;
	});

	afterAll(() => {
		process.env.CI = originalCI;
	});

	beforeEach(() => {
		output = new MockWritable();
		input = new MockReadable();
		vol.reset();
		vol.fromJSON(
			{
				'./foo/bar.txt': '1',
				'./foo/baz.text': '2',
				'./hello/world.jpg': '3',
				'./hello/john.jpg': '4',
				'./hello/jeanne.png': '5',
				'./root.zip': '6',
				'./bar': '7',
			},
			'/tmp'
		);
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('renders message', async () => {
		const result = prompts.path({
			message: 'foo',
			input,
			output,
			root: '/tmp/',
		});

		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(output.buffer).toMatchSnapshot();
		expect(value).toBe('/tmp/bar');
	});

	test('can cancel', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			input,
			output,
		});

		input.emit('keypress', 'escape', { name: 'escape' });

		const value = await result;

		expect(prompts.isCancel(value)).toBe(true);
		expect(output.buffer).toMatchSnapshot();
	});

	test('renders cancelled value if one set', async () => {
		const result = prompts.path({
			message: 'foo',
			input,
			output,
			root: '/tmp/',
		});

		input.emit('keypress', 'x', { name: 'x' });
		input.emit('keypress', 'y', { name: 'y' });
		input.emit('keypress', '', { name: 'escape' });

		const value = await result;

		expect(prompts.isCancel(value)).toBe(true);
		expect(output.buffer).toMatchSnapshot();
	});

	test('renders submitted value', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			input,
			output,
		});

		input.emit('keypress', 'b', { name: 'b' });
		input.emit('keypress', 'a', { name: 'a' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/bar');
		expect(output.buffer).toMatchSnapshot();
	});

	test('cannot submit unknown value', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			input,
			output,
		});

		input.emit('keypress', '_', { name: '_' });
		input.emit('keypress', '', { name: 'return' });
		input.emit('keypress', '', { name: 'h', ctrl: true });
		input.emit('keypress', 'b', { name: 'b' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/bar');
		expect(output.buffer).toMatchSnapshot();
	});

	test('tab completes the focused suggestion', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/foo/',
			input,
			output,
		});

		input.emit('keypress', 'b', { name: 'b' });
		input.emit('keypress', '\t', { name: 'tab' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/foo/bar.txt');
		expect(output.buffer).toMatchSnapshot();
	});

	test('tab completion can descend into directories', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			input,
			output,
		});

		input.emit('keypress', 'f', { name: 'f' });
		input.emit('keypress', '\t', { name: 'tab' });
		input.emit('keypress', '/', { name: '/' });
		input.emit('keypress', 'b', { name: 'b' });
		input.emit('keypress', '\t', { name: 'tab' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/foo/bar.txt');
		expect(output.buffer).toMatchSnapshot();
	});

	test('initialValue sets the value', async () => {
		const result = prompts.path({
			message: 'foo',
			initialValue: '/tmp/bar',
			root: '/tmp/',
			input,
			output,
		});

		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/bar');
		expect(output.buffer).toMatchSnapshot();
	});

	test('directory mode only allows selecting directories', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			directory: true,
			input,
			output,
		});

		input.emit('keypress', 'f', { name: 'f' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/foo');
	});

	test('directory mode submits initial directory value on enter', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			initialValue: '/tmp',
			directory: true,
			input,
			output,
		});

		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp');
	});

	test('directory mode traverses into child when trailing slash entered', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			initialValue: '/tmp',
			directory: true,
			input,
			output,
		});

		input.emit('keypress', '/', { name: '/' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/foo');
	});

	// Windows path semantics: node:path is win32 there, and memfs maps C:\\tmp to /tmp.
	test.skipIf(process.platform !== 'win32')(
		'directory mode traverses into child when trailing backslash entered',
		async () => {
			const result = prompts.path({
				message: 'foo',
				initialValue: 'C:\\tmp',
				directory: true,
				input,
				output,
			});

			input.emit('keypress', '\\', { name: '\\' });
			input.emit('keypress', '', { name: 'return' });
			// cancel instead of hanging if return did not submit
			input.emit('keypress', '', { name: 'escape' });

			expect(await result).toBe('C:\\tmp\\foo');
		}
	);

	test.skipIf(process.platform !== 'win32')(
		'directory mode lists children of an initial value ending in a backslash',
		async () => {
			const result = prompts.path({
				message: 'foo',
				initialValue: 'C:\\tmp\\',
				directory: true,
				input,
				output,
			});

			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'escape' });

			expect(await result).toBe('C:\\tmp\\foo');
		}
	);

	test('directory mode can navigate from initial directory to child directory', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			initialValue: '/tmp/',
			directory: true,
			input,
			output,
		});

		input.emit('keypress', 'f', { name: 'f' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/foo');
	});

	describe('symlinks', () => {
		beforeEach(() => {
			vol.symlinkSync('/tmp/hello', '/tmp/link');
			vol.symlinkSync('/tmp/missing', '/tmp/link-broken');
			vol.symlinkSync('/tmp/root.zip', '/tmp/link-file');
		});

		test('directory mode suggests symlinks to directories', async () => {
			const result = prompts.path({
				message: 'foo',
				root: '/tmp/',
				directory: true,
				input,
				output,
			});

			input.emit('keypress', 'l', { name: 'l' });
			input.emit('keypress', '', { name: 'return' });
			// cancel instead of hanging if return did not submit
			input.emit('keypress', '', { name: 'escape' });

			expect(await result).toBe('/tmp/link');
		});

		test('directory mode submits an initial value that is a symlink to a directory', async () => {
			const result = prompts.path({
				message: 'foo',
				initialValue: '/tmp/link',
				directory: true,
				input,
				output,
			});

			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'escape' });

			expect(await result).toBe('/tmp/link');
		});

		test.each(['broken', 'file'])(
			'directory mode does not suggest a symlink that is not a directory (%s)',
			async (kind) => {
				const result = prompts.path({
					message: 'foo',
					initialValue: `/tmp/link-${kind}`,
					directory: true,
					input,
					output,
				});

				input.emit('keypress', '', { name: 'return' });
				input.emit('keypress', '', { name: 'escape' });

				expect(prompts.isCancel(await result)).toBe(true);
			}
		);

		test('default mode lists the contents of a symlinked root', async () => {
			const result = prompts.path({
				message: 'foo',
				root: '/tmp/link',
				input,
				output,
			});

			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'escape' });

			expect(await result).toBe('/tmp/link/jeanne.png');
		});

		test('default mode still allows selecting broken symlinks', async () => {
			const result = prompts.path({
				message: 'foo',
				initialValue: '/tmp/link-broken',
				input,
				output,
			});

			input.emit('keypress', '', { name: 'return' });
			input.emit('keypress', '', { name: 'escape' });

			expect(await result).toBe('/tmp/link-broken');
		});
	});

	test('default mode allows selecting files', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			input,
			output,
		});

		input.emit('keypress', 'r', { name: 'r' });
		input.emit('keypress', 'o', { name: 'o' });
		input.emit('keypress', 'o', { name: 'o' });
		input.emit('keypress', 't', { name: 't' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/root.zip');
	});

	test('validation errors render and clear', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			validate: (val) => (val !== '/tmp/bar' ? 'should be /tmp/bar' : undefined),
			input,
			output,
		});

		// to match `root.zip`
		input.emit('keypress', 'r', { name: 'r' });
		input.emit('keypress', '', { name: 'return' });
		// delete what we had
		input.emit('keypress', '', { name: 'h', ctrl: true });
		input.emit('keypress', 'b', { name: 'b' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/bar');
		expect(output.buffer).toMatchSnapshot();
	});

	test('validation errors render and clear (using Error)', async () => {
		const result = prompts.path({
			message: 'foo',
			root: '/tmp/',
			validate: (val) => (val !== '/tmp/bar' ? new Error('should be /tmp/bar') : undefined),
			input,
			output,
		});

		// to match `root.zip`
		input.emit('keypress', 'r', { name: 'r' });
		input.emit('keypress', '', { name: 'return' });
		// delete what we had
		input.emit('keypress', '', { name: 'h', ctrl: true });
		input.emit('keypress', 'b', { name: 'b' });
		input.emit('keypress', '', { name: 'return' });

		const value = await result;

		expect(value).toBe('/tmp/bar');
		expect(output.buffer).toMatchSnapshot();
	});
});
