import { describe, expect, test } from 'vitest';
import { group } from '../src/index.js';

describe('group', () => {
	test('passes previous results to later prompts', async () => {
		const results = await group({
			first: async (): Promise<boolean | symbol> => true,
			second: async ({ results }) => {
				const first: boolean | undefined = results.first;
				return first ? 'yes' : 'no';
			},
		});

		expect(results).toEqual({ first: true, second: 'yes' });
		// Regression test for #234: reading `results` used to make the
		// prompt's result type `unknown`.
		const first: boolean = results.first;
		const second: string = results.second;
		expect([first, second]).toEqual([true, 'yes']);
	});
});
