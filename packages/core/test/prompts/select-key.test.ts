import { describe, expect, test } from 'vitest';
import SelectKeyPrompt from '../../src/prompts/select-key.js';

describe('SelectKeyPrompt', () => {
	test.each([
		{ initialValue: 'B', cursor: 1 },
		{ initialValue: 'quit', cursor: 2 },
		{ initialValue: 'q', cursor: 2 },
		{ initialValue: 'd', cursor: 0 },
		{ initialValue: 'missing', cursor: 0 },
	])('initialValue "$initialValue" highlights option $cursor', ({ initialValue, cursor }) => {
		const prompt = new SelectKeyPrompt({
			options: [{ value: 'a' }, { value: 'B' }, { value: 'quit' }, { value: 'd', disabled: true }],
			initialValue,
			render: () => '',
		});

		expect(prompt.cursor).toBe(cursor);
	});
});
