import type { StandardSchemaV1 } from './standard-schema.js';

type MaybePromise<T> = T | Promise<T>;

/**
 * A function or [Standard Schema](https://github.com/standard-schema/standard-schema)
 * that validates user input. If a custom function is given, you should return a
 * `string` or `Error` to show as a validation error, or `undefined` to accept the result.
 *
 * @example Using arktype
 * ```ts
 * import { text } from '@clack/prompts';
 * import { type } from 'arktype';
 *
 * const name = await text({
 *   message: 'Enter your name (letters only)',
 *   validate: type('string.alpha').describe('Name can only contain letters'),
 * });
 * ```
 *
 * @example Custom validator
 * ```ts
 * import { text } from '@clack/prompts';
 *
 * const age = await text({
 *   message: 'Enter your age:',
 *   validate(value) {
 *     if (!value) return 'Please enter a value';
 *     const num = parseInt(value);
 *     if (isNaN(num)) return 'Please enter a valid number';
 *     if (num < 0 || num > 120) return 'Age must be between 0 and 120';
 *     return undefined;
 *   },
 * });
 * ```
 */
export type Validate<TValue> =
	| ((value: TValue | undefined) => MaybePromise<string | Error | undefined>)
	| StandardSchemaV1<TValue | undefined, unknown>;

function getValidationMessage(result: StandardSchemaV1.Result<unknown>): string | undefined {
	return result.issues ? result.issues.at(0)?.message || 'Validation failed' : undefined;
}

/**
 * Wraps a `validate` option so that an empty value is validated as the
 * prompt's `defaultValue`, which is the value that will be submitted.
 * Without this, pressing Enter on an empty prompt validates `undefined`
 * (or `''`) even though the default value is what gets returned.
 */
export function validateWithDefault(
	validate: Validate<string> | undefined,
	defaultValue: string | undefined
): Validate<string> | undefined {
	if (!validate || defaultValue === undefined) {
		return validate;
	}
	return (value) => runValidation(validate, value || defaultValue);
}

/**
 * Runs the `validate()` option and normalizes the result
 * @param validate - The validate option
 * @param value - The user input
 * @returns the validation result
 */
export function runValidation<TValue>(
	validate: Validate<TValue>,
	value: TValue | undefined
): MaybePromise<string | Error | undefined> {
	if ('~standard' in validate) {
		const result = validate['~standard'].validate(value);
		if (result instanceof Promise) {
			return result.then(getValidationMessage);
		}
		return getValidationMessage(result);
	}
	return validate(value);
}
