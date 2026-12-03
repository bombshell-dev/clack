import { stripVTControlCharacters } from 'node:util';
import { describe, expect, test } from 'vitest';
import type { CommonOptions } from '../src/common.js';
import { S_BAR, S_STEP_ACTIVE, S_STEP_CANCEL, S_STEP_SUBMIT } from '../src/common.js';
import * as prompts from '../src/index.js';
import { MockReadable, MockWritable } from './test-utils.js';

type MessageOptions = CommonOptions & { message: string };

const promptCases = [
	['text', prompts.text],
	['password', prompts.password],
	['multiline', prompts.multiline],
	[
		'date',
		(opts: MessageOptions) =>
			prompts.date({ ...opts, initialValue: new Date(Date.UTC(2025, 0, 15)) }),
	],
	[
		'selectKey',
		(opts: MessageOptions) =>
			prompts.selectKey({ ...opts, options: [{ value: 'a' }], initialValue: 'a' }),
	],
	[
		'groupMultiselect',
		(opts: MessageOptions) =>
			prompts.groupMultiselect({ ...opts, options: { group: [{ value: 'a' }] }, required: false }),
	],
] as const;

describe.each(promptCases)('%s message', (name, prompt) => {
	describe.each([true, false])('withGuide = %s', (withGuide) => {
		test.each(['return', 'escape'])('preserves newline spacing on %s', async (key) => {
			const input = new MockReadable();
			const output = new MockWritable();
			const result = prompt({ message: 'foo\nbar\nbaz', withGuide, input, output });
			const initial = stripVTControlCharacters(output.buffer.join(''));
			output.buffer.length = 0;

			input.emit('keypress', '', { name: key });
			if (name === 'multiline' && key === 'return') {
				input.emit('keypress', '', { name: 'return' });
			}
			const value = await result;

			const continuation = withGuide ? `${S_BAR}  ` : '';
			const message = `foo\n${continuation}bar\n${continuation}baz\n`;
			const finalSymbol = key === 'return' ? S_STEP_SUBMIT : S_STEP_CANCEL;
			expect(initial).toContain(`${S_STEP_ACTIVE}  ${message}`);
			expect(stripVTControlCharacters(output.buffer.join(''))).toContain(
				`${finalSymbol}  ${message}`
			);
			expect(prompts.isCancel(value)).toBe(key === 'escape');
		});
	});
});
