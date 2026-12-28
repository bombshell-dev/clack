import type { CommonOptions } from './common.js';
import { spinner } from './spinner.js';

/**
 * A single task for {@link tasks}
 */
export type Task = {
	/**
	 * The message shown by the spinner while the task runs.
	 */
	title: string;

	/**
	 * The work to do. Call `message` to update the spinner text.
	 * Return a string to replace the title once the task is done.
	 */
	task: (message: (string: string) => void) => string | Promise<string> | void | Promise<void>;

	/**
	 * Set to `false` to skip the task.
	 * @default true
	 */
	enabled?: boolean;
};

/**
 * Run tasks one after another, each with its own {@link spinner}.
 *
 * @param tasks - The tasks to run, in order.
 * @param opts - Options passed to the spinner of every task.
 *
 * @example
 * ```ts
 * import { tasks } from '@clack/prompts';
 *
 * await tasks([
 *   {
 *     title: 'Installing dependencies',
 *     task: async (message) => {
 *       message('Installing with npm');
 *       await install();
 *       return 'Dependencies installed';
 *     },
 *   },
 * ]);
 * ```
 */
export const tasks = async (tasks: Task[], opts?: CommonOptions) => {
	for (const task of tasks) {
		if (task.enabled === false) continue;

		const s = spinner(opts);
		s.start(task.title);
		const result = await task.task(s.message);
		s.stop(result || task.title);
	}
};
