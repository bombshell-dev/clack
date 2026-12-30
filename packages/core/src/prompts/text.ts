import { styleText } from 'node:util';
import { isInsideSurrogate } from '../utils/string.js';
import { validateWithDefault } from '../utils/validation.js';
import Prompt, { type PromptOptions } from './prompt.js';

export interface TextOptions extends PromptOptions<string, TextPrompt> {
	placeholder?: string;
	defaultValue?: string;
}

export default class TextPrompt extends Prompt<string> {
	get userInputWithCursor() {
		if (this.state === 'submit') {
			return this.userInput;
		}
		const userInput = this.userInput;
		if (this.cursor >= userInput.length) {
			return `${this.userInput}█`;
		}
		const cursorEnd = this.cursor + (isInsideSurrogate(userInput, this.cursor + 1) ? 2 : 1);
		const preCursor = userInput.slice(0, this.cursor);
		const cursorChar = userInput.slice(this.cursor, cursorEnd);
		const rest = userInput.slice(cursorEnd);
		return `${preCursor}${styleText('inverse', cursorChar)}${rest}`;
	}
	get cursor() {
		return this._cursor;
	}
	constructor(opts: TextOptions) {
		super({
			...opts,
			initialUserInput: opts.initialUserInput ?? opts.initialValue,
			validate: validateWithDefault(opts.validate, opts.defaultValue),
		});

		this.on('userInput', (input) => {
			this._setValue(input);
		});
		this.on('finalize', () => {
			if (!this.value) {
				this.value = opts.defaultValue;
			}
			if (this.value === undefined) {
				this.value = '';
			}
		});
		this.on('key', () => {
			if (!this.value) {
				this.value = opts.defaultValue;
			}
		});
	}
}
