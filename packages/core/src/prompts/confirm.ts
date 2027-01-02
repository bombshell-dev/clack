import Prompt, { type PromptOptions } from './prompt.js';

export interface ConfirmOptions extends PromptOptions<boolean, ConfirmPrompt> {
	active: string;
	inactive: string;
	initialValue?: boolean;
}

export default class ConfirmPrompt extends Prompt<boolean> {
	get cursor() {
		return this.value ? 0 : 1;
	}

	private get _value() {
		return this.cursor === 0;
	}

	constructor(opts: ConfirmOptions) {
		super(opts, false);
		this.value = !!opts.initialValue;

		this.on('userInput', () => {
			this.value = this._value;
		});

		this.on('confirm', (confirm) => {
			this.value = confirm;
			this.state = 'submit';
		});

		this.on('cursor', () => {
			this.value = !this.value;
		});
	}
}
