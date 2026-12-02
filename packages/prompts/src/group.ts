import type { Writable } from 'node:stream';
import { isCancel, Prompt, settings } from '@clack/core';
import { cursor, erase } from 'sisteransi';

/** Shift+Tab. Bound to the `back` action while a navigable group is running. */
const SHIFT_TAB_SEQUENCE = '\x1b[Z';

type Prettify<T> = {
	[P in keyof T]: T[P];
} & {};

/**
 * The return type of a {@link PromptGroup}.
 * Resolves all prompt results, excluding the cancel symbol.
 */
export type PromptGroupAwaitedReturn<T> = {
	[P in keyof T]: Exclude<Awaited<T[P]>, symbol>;
};

/**
 * Options for the {@link group} utility.
 */
export interface PromptGroupOptions<T> {
	/**
	 * Called when any one of the prompts is canceled.
	 */
	onCancel?: (opts: { results: Prettify<Partial<PromptGroupAwaitedReturn<T>>> }) => void;

	/**
	 * Enable back navigation: pressing `Shift+Tab` during a prompt returns to the
	 * previous step that showed one. Answers are kept, and each step receives its
	 * earlier answer as `previous` so it can be restored. Steps that showed no
	 * prompt (skipped conditional steps, tasks) are passed over going back and run
	 * again going forward.
	 *
	 * @default false
	 */
	navigate?: boolean;
}

/**
 * A group of prompts to be displayed sequentially, with each prompt receiving
 * the results of all previous prompts in the group.
 */
export type PromptGroup<T> = {
	[P in keyof T]: (opts: {
		results: Prettify<Partial<PromptGroupAwaitedReturn<Omit<T, P>>>>;
		/**
		 * This step's earlier answer when it is revisited with `navigate` enabled.
		 * Pass it to the prompt's `initialValue` to restore it.
		 */
		previous?: PromptGroupAwaitedReturn<T>[P];
	}) => undefined | Promise<T[P] | undefined>;
};

/** What a prompt left on screen, so going back can erase it. */
interface Frame {
	output: Writable;
	rows: number;
}

/** Settles the awaited step when the user goes back from it. */
const BACK = Symbol('clack:group-back');

/**
 * The `group` utility provides a consistent way to combine a series of prompts,
 * combining each answer into one object. Each prompt receives the results of
 * all previously completed prompts, and are displayed sequentially.
 *
 * @see https://bomb.sh/docs/clack/packages/prompts/#group
 *
 * @example
 * ```ts
 * import { group, text, password } from '@clack/prompts';
 *
 * const account = await group({
 *   email: () => text({
 *     message: 'What is your email address?',
 *   }),
 *   username: ({ results }) => text({
 *     message: 'What is your username?',
 *     placeholder: results.email?.replace(/@.+$/, '').toLowerCase() ?? '',
 *   }),
 *   password: () => password({
 *     message: 'Define your password',
 *   }),
 * });
 * ```
 *
 * @example
 * ```ts
 * // With `navigate`, `Shift+Tab` goes back; `previous` restores the answer.
 * const answers = await group(
 *   {
 *     name: ({ previous }) => text({ message: 'Name?', initialValue: previous }),
 *     color: ({ previous }) => text({ message: 'Color?', initialValue: previous }),
 *   },
 *   { navigate: true }
 * );
 * ```
 */
export const group = async <T>(
	prompts: PromptGroup<T>,
	opts?: PromptGroupOptions<T>
): Promise<Prettify<PromptGroupAwaitedReturn<T>>> => {
	const results = {} as any;
	const promptNames = Object.keys(prompts);

	// Steps that showed a prompt, in visit order, with what they left on screen.
	const history: { index: number; frames: Frame[] }[] = [];
	let frames: Frame[] = [];
	let goBack = () => {};

	// We bind Shift+Tab -> `back` only while a step that *can* go back is showing,
	// and restore the previous alias state afterwards so we never clobber a user's
	// own binding. We only manage the alias when the user hasn't bound it already.
	const manageAlias = opts?.navigate === true && !settings.aliases.has(SHIFT_TAB_SEQUENCE);
	const setBackEnabled = (enabled: boolean) => {
		if (!manageAlias) return;
		if (enabled) settings.aliases.set(SHIFT_TAB_SEQUENCE, 'back');
		else settings.aliases.delete(SHIFT_TAB_SEQUENCE);
	};

	const parent = Prompt.navigator;
	if (opts?.navigate) {
		Prompt.navigator = {
			canGoBack: () => history.length > 0,
			back: () => goBack(),
			finalized: (output, rows) => {
				frames.push({ output, rows });
				// An enclosing group sees this step's prompts as its own.
				parent?.finalized(output, rows);
			},
		};
	}

	try {
		let index = 0;
		while (index < promptNames.length) {
			// There is nowhere to go back to until a step has shown a prompt, so
			// `back` is disabled then (Shift+Tab does nothing) and enabled after.
			setBackEnabled(history.length > 0);

			// Safe: the loop condition guarantees `index` is in range.
			const name = promptNames[index] as string;
			const prompt = prompts[name as keyof T];
			frames = [];
			const back = new Promise<typeof BACK>((resolve) => {
				goBack = () => resolve(BACK);
			});
			// Going back leaves the step's prompt unresolved, so the step is abandoned
			// rather than handed a value it does not expect.
			const result = await Promise.race([prompt({ results, previous: results[name] }), back]);

			if (result === BACK) {
				// Only offered once a step showed a prompt, so `history` is not empty.
				const target = history.pop() as (typeof history)[number];
				// Erase, bottom up, what this step and the target left on screen so the
				// target redraws in place. Steps in between showed no prompt.
				for (const frame of [...target.frames, ...frames].reverse()) {
					frame.output.write(cursor.move(-999, -frame.rows));
					frame.output.write(erase.down());
				}
				index = target.index;
				continue;
			}

			if (frames.length > 0) {
				history.push({ index, frames });
			}

			// Pass the results to the onCancel function
			// so the user can decide what to do with the results
			// TODO: Switch to callback within core to avoid isCancel Fn
			if (typeof opts?.onCancel === 'function' && isCancel(result)) {
				results[name] = 'canceled';
				opts.onCancel({ results });
				index++;
				continue;
			}

			results[name] = result;
			index++;
		}
	} finally {
		setBackEnabled(false);
		if (opts?.navigate) {
			Prompt.navigator = parent;
		}
	}

	return results;
};
