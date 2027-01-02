import { describe, expect, test } from 'vitest';
import { tasks } from '../src/task.js';
import { MockWritable } from './test-utils.js';

describe('tasks', () => {
	test('runs enabled tasks in order and shows their result', async () => {
		const output = new MockWritable();
		const ran: string[] = [];

		await tasks(
			[
				{
					title: 'First',
					task: async () => {
						ran.push('first');
						return 'First done';
					},
				},
				{
					title: 'Skipped',
					enabled: false,
					task: async () => {
						ran.push('skipped');
					},
				},
				{
					title: 'Second',
					task: async () => {
						ran.push('second');
					},
				},
			],
			{ output }
		);

		expect(ran).toEqual(['first', 'second']);
		expect(output.buffer.join('')).toContain('First done');
		expect(output.buffer.join('')).toContain('Second');
	});

	test('stops the spinner when a task throws', async () => {
		const output = new MockWritable();
		const sigintListeners = process.listenerCount('SIGINT');
		const failure = new Error('boom');

		await expect(
			tasks(
				[
					{
						title: 'Failing task',
						task: async () => {
							throw failure;
						},
					},
				],
				{ output }
			)
		).rejects.toBe(failure);

		expect(output.buffer.join('')).toContain('Failing task');
		expect(process.listenerCount('SIGINT')).toBe(sigintListeners);

		const writes = output.buffer.length;
		await new Promise((resolve) => setTimeout(resolve, 200));
		expect(output.buffer.length).toBe(writes);
	});
});
