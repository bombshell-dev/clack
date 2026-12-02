import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import * as prompts from '../src/index.js';
import { MockReadable, MockWritable } from './test-utils.js';

describe.each(['true', 'false'])('taskLog (isCI = %s)', (isCI) => {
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
		output.isTTY = isCI === 'false';
		input = new MockReadable();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	test('writes message header', () => {
		prompts.taskLog({
			input,
			output,
			title: 'foo',
		});

		expect(output.buffer).toMatchSnapshot();
	});

	describe('message', () => {
		test('can write line by line', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0');
			log.message('line 1');

			expect(output.buffer).toMatchSnapshot();
		});

		test('can write multiple lines', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0\nline 1');

			expect(output.buffer).toMatchSnapshot();
		});

		test('enforces limit if set', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
				limit: 2,
			});

			log.message('line 0');
			log.message('line 1');
			log.message('line 2');

			expect(output.buffer).toMatchSnapshot();
		});

		test('raw = true appends message text until newline', async () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0', { raw: true });
			log.message('still line 0', { raw: true });
			log.message('\nline 1', { raw: true });

			expect(output.buffer).toMatchSnapshot();
		});

		test('raw = true works when mixed with non-raw messages', async () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0', { raw: true });
			log.message('still line 0', { raw: true });
			log.message('line 1');

			expect(output.buffer).toMatchSnapshot();
		});

		test('raw = true works when started with non-raw messages', async () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0');
			log.message('line 1', { raw: true });
			log.message('still line 1', { raw: true });

			expect(output.buffer).toMatchSnapshot();
		});

		test('prints empty lines', async () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 1');
			log.message('');
			log.message('line 3');

			expect(output.buffer).toMatchSnapshot();
		});

		test('destructive ansi codes are stripped', async () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 1');
			log.message('line 2\x1b[2K bad ansi!');
			log.message('line 3');

			expect(output.buffer).toMatchSnapshot();
		});

		test('raw = true overwrites current line on leading carriage returns', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('◒  Cloning repository', { raw: true });
			log.message('\r◐  Cloning repository', { raw: true });
			log.message('\r◓  Cloning repository', { raw: true });
			log.message('\r◇  Repository cloned\n', { raw: true });
			log.message('Installing dependencies...', { raw: true });

			expect(output.buffer).toMatchSnapshot();
		});

		test('raw = true overwrites current line on trailing carriage returns', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('Downloading 10%\r', { raw: true });
			log.message('Downloading 50%\r', { raw: true });
			log.message('Downloading 100%\r\n', { raw: true });
			log.message('Extracting archive', { raw: true });

			expect(output.buffer).toMatchSnapshot();
		});

		test('preserves CRLF newlines including split chunks while collapsing bare carriage returns', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0\r\nframe 1\rframe 2', { raw: true });
			log.message('\r', { raw: true });
			log.message('\nframe A\rframe B\rframe C', { raw: true });
			log.error('failed!');

			if (isCI === 'false') {
				const finalLog = output.buffer.at(-1);
				expect(finalLog).toContain('line 0');
				expect(finalLog).toContain('frame 2');
				expect(finalLog).toContain('frame C');
				expect(finalLog).not.toContain('frame 1');
				expect(finalLog).not.toContain('frame A');
				expect(finalLog).not.toContain('frame B');
			}
			expect(output.buffer).toMatchSnapshot();
		});

		test('non-raw messages collapse bare carriage returns and preserve CRLF lines', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0\r\n◒  Working\r◐  Working\r◇  Done\r');
			log.error('failed!');

			const finalLog = output.buffer.at(-1);
			expect(finalLog).toContain('line 0');
			expect(finalLog).toContain('◇  Done');
			expect(finalLog).not.toContain('◒  Working');
			expect(finalLog).not.toContain('◐  Working');
			expect(output.buffer).toMatchSnapshot();
		});
	});

	describe('error', () => {
		test('renders output with message', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0');
			log.message('line 1');

			log.error('some error!');

			expect(output.buffer).toMatchSnapshot();
		});

		test('clears output if showLog = false', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0');
			log.message('line 1');

			log.error('some error!', { showLog: false });

			expect(output.buffer).toMatchSnapshot();
		});

		test('clears exact rendered line count and shows only latest spinner frame on error', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('◒  Cloning repository from remote origin', { raw: true });
			log.message('\r◐  Cloning repository from remote origin', { raw: true });
			log.message('\r◓  Cloning repository from remote origin', { raw: true });
			log.message('\r◑  Cloning repository from remote origin', { raw: true });

			log.error('clone failed!');

			const finalLog = output.buffer.at(-1);
			expect(finalLog).toContain('◑  Cloning repository from remote origin');
			expect(finalLog).not.toContain('◒  Cloning repository');
			expect(finalLog).not.toContain('◐  Cloning repository');
			expect(finalLog).not.toContain('◓  Cloning repository');
			expect(output.buffer).toMatchSnapshot();
		});

		test('clears wrapped spinner frame accurately when overwritten by shorter frame', () => {
			output.columns = 30;
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('◒  Downloading a very long package name that wraps across lines', {
				raw: true,
			});
			log.message('\r◇  Downloaded!', { raw: true });
			log.error('verification failed!', { showLog: false });

			expect(output.buffer).toMatchSnapshot();
		});
	});

	describe('success', () => {
		test('clears output and renders message', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0');
			log.message('line 1');

			log.success('success!');

			expect(output.buffer).toMatchSnapshot();
		});

		test('renders output if showLog = true', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('line 0');
			log.message('line 1');

			log.success('success!', { showLog: true });

			expect(output.buffer).toMatchSnapshot();
		});

		test('renders only latest carriage return frame when showLog = true', () => {
			const log = prompts.taskLog({
				input,
				output,
				title: 'foo',
			});

			log.message('◒  Building bundle', { raw: true });
			log.message('\r◐  Building bundle', { raw: true });
			log.message('\r◇  Bundle built', { raw: true });

			log.success('success!', { showLog: true });

			const finalLog = output.buffer.at(-1);
			expect(finalLog).toContain('◇  Bundle built');
			expect(finalLog).not.toContain('◒  Building bundle');
			expect(finalLog).not.toContain('◐  Building bundle');
			expect(output.buffer).toMatchSnapshot();
		});
	});

	describe('retainLog', () => {
		describe.each(['error', 'success'] as const)('%s', (method) => {
			test('retainLog = true outputs full log', () => {
				const log = prompts.taskLog({
					input,
					output,
					title: 'foo',
					retainLog: true,
				});

				for (let i = 0; i < 4; i++) {
					log.message(`line ${i}`);
				}

				log[method]('woo!', { showLog: true });

				expect(output.buffer).toMatchSnapshot();
			});

			test('retainLog = true outputs full log with limit', () => {
				const log = prompts.taskLog({
					input,
					output,
					title: 'foo',
					retainLog: true,
					limit: 2,
				});

				for (let i = 0; i < 4; i++) {
					log.message(`line ${i}`);
				}

				log[method]('woo!', { showLog: true });

				expect(output.buffer).toMatchSnapshot();
			});

			test('retainLog = false outputs full log without limit', () => {
				const log = prompts.taskLog({
					input,
					output,
					title: 'foo',
					retainLog: false,
				});

				for (let i = 0; i < 4; i++) {
					log.message(`line ${i}`);
				}

				log[method]('woo!', { showLog: true });

				expect(output.buffer).toMatchSnapshot();
			});

			test('retainLog = false outputs limited log with limit', () => {
				const log = prompts.taskLog({
					input,
					output,
					title: 'foo',
					retainLog: false,
					limit: 2,
				});

				for (let i = 0; i < 4; i++) {
					log.message(`line ${i}`);
				}

				log[method]('woo!', { showLog: true });

				expect(output.buffer).toMatchSnapshot();
			});

			test('outputs limited log with limit by default', () => {
				const log = prompts.taskLog({
					input,
					output,
					title: 'foo',
					limit: 2,
				});

				for (let i = 0; i < 4; i++) {
					log.message(`line ${i}`);
				}

				log[method]('woo!', { showLog: true });

				expect(output.buffer).toMatchSnapshot();
			});

			test('retainLog = true with limit does not accumulate overwritten spinner frames', () => {
				const log = prompts.taskLog({
					input,
					output,
					title: 'foo',
					retainLog: true,
					limit: 2,
				});

				log.message('step 1\n', { raw: true });
				log.message('◒  step 2', { raw: true });
				log.message('\r◐  step 2', { raw: true });
				log.message('\r◇  step 2 done\n', { raw: true });
				log.message('◒  step 3', { raw: true });
				log.message('\r◇  step 3 done', { raw: true });

				log[method]('woo!', { showLog: true });

				const finalLog = output.buffer.at(-1);
				expect(finalLog).toContain('step 1');
				expect(finalLog).toContain('◇  step 2 done');
				expect(finalLog).toContain('◇  step 3 done');
				expect(finalLog).not.toContain('◒  step 2');
				expect(finalLog).not.toContain('◐  step 2');
				expect(finalLog).not.toContain('◒  step 3');
				expect(output.buffer).toMatchSnapshot();
			});
		});
	});

	describe('group', () => {
		test('can render multiple groups of equal size', async () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
			});
			const group0 = log.group('Group 0');
			const group1 = log.group('Group 1');

			for (let i = 0; i < 5; i++) {
				group0.message(`Group 0 line ${i}`);
				group1.message(`Group 1 line ${i}`);
			}

			expect(output.buffer).toMatchSnapshot();
		});

		test('can render multiple groups of different sizes', async () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
			});
			const group0 = log.group('Group 0');
			const group1 = log.group('Group 1');

			for (let i = 0; i < 3; i++) {
				group0.message(`Group 0 line ${i}`);
			}
			for (let i = 0; i < 5; i++) {
				group1.message(`Group 1 line ${i}`);
			}

			expect(output.buffer).toMatchSnapshot();
		});

		test('renders success state', async () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
			});
			const group = log.group('Group 0');
			group.message('Group 0 line 0');
			group.success('Group success!');

			expect(output.buffer).toMatchSnapshot();
		});

		test('renders error state', async () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
			});
			const group = log.group('Group 0');
			group.message('Group 0 line 0');
			group.error('Group error!');

			expect(output.buffer).toMatchSnapshot();
		});

		test('applies limit per group', async () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
				limit: 2,
			});
			const group0 = log.group('Group 0');
			const group1 = log.group('Group 1');

			for (let i = 0; i < 5; i++) {
				group0.message(`Group 0 line ${i}`);
				group1.message(`Group 1 line ${i}`);
			}

			expect(output.buffer).toMatchSnapshot();
		});

		test('renders group success state', async () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
			});
			const group = log.group('Group 0');
			group.message('Group 0 line 0');
			group.success('Group success!');

			expect(output.buffer).toMatchSnapshot();
		});

		test('renders group error state', async () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
			});
			const group = log.group('Group 0');
			group.message('Group 0 line 0');
			group.error('Group error!');

			expect(output.buffer).toMatchSnapshot();
		});

		test('showLog shows all groups in order', async () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
			});
			const group0 = log.group('Group 0');
			const group1 = log.group('Group 1');

			for (let i = 0; i < 3; i++) {
				group0.message(`Group 0 line ${i}`);
			}
			for (let i = 0; i < 5; i++) {
				group1.message(`Group 1 line ${i}`);
			}

			group0.success('Group 0 success!');
			group1.error('Group 1 error!');

			log.error('overall error', { showLog: true });

			expect(output.buffer).toMatchSnapshot();
		});

		test('handles empty groups', async () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
			});
			const group = log.group('Group 0');

			group.success('Group success!');

			expect(output.buffer).toMatchSnapshot();
		});

		test('tracks raw chunks and carriage returns independently per group', () => {
			const log = prompts.taskLog({
				title: 'Some log',
				input,
				output,
			});
			const group0 = log.group('Group 0');
			const group1 = log.group('Group 1');

			group0.message('◒  Group 0 loading', { raw: true });
			group1.message('Group 1 header');
			group0.message('\r◇  Group 0 ready', { raw: true });
			group1.message('◒  Group 1 step', { raw: true });
			group1.message(' still running', { raw: true });
			group1.message('\r◇  Group 1 done', { raw: true });

			log.error('overall error', { showLog: true });

			const outputText = output.buffer.join('');
			const finalGroupLogs = output.buffer.slice(-4).join('');
			expect(outputText).toContain('overall error');
			expect(finalGroupLogs).toContain('◇  Group 0 ready');
			expect(finalGroupLogs).toContain('Group 1 header');
			expect(finalGroupLogs).toContain('◇  Group 1 done');
			expect(finalGroupLogs).not.toContain('◒  Group 0 loading');
			expect(finalGroupLogs).not.toContain('◒  Group 1 step');
			expect(output.buffer).toMatchSnapshot();
		});
	});
});
