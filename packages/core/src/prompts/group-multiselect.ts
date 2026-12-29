import Prompt, { type PromptOptions } from './prompt.js';

interface OptionLike {
	value: any;
	disabled?: boolean;
}

export interface GroupMultiSelectOptions<T extends OptionLike>
	extends PromptOptions<T['value'][], GroupMultiSelectPrompt<T>> {
	options: Record<string, T[]>;
	initialValues?: T['value'][];
	required?: boolean;
	cursorAt?: T['value'];
	selectableGroups?: boolean;
}
export default class GroupMultiSelectPrompt<T extends OptionLike> extends Prompt<T['value'][]> {
	options: (T & { group: string | boolean })[];
	cursor = 0;
	#selectableGroups: boolean;

	getGroupItems(group: string): T[] {
		return this.options.filter((o) => o.group === group);
	}

	isGroupSelected(group: string) {
		const items = this.getGroupItems(group);
		const value = this.value;
		if (value === undefined) {
			return false;
		}
		return items.every((i) => value.includes(i.value));
	}

	private get _enabledOptions(): T[] {
		return this.options.filter((option) => option.group !== true && option.disabled !== true);
	}

	private toggleAll() {
		const enabledValues = this._enabledOptions.map((v) => v.value);
		const value = this.value ?? [];
		const others = value.filter((v) => !enabledValues.includes(v));
		const allSelected = enabledValues.every((v) => value.includes(v));
		this.value = allSelected ? others : [...others, ...enabledValues];
	}

	private toggleInvert() {
		const value = this.value;
		if (!value) {
			return;
		}
		const enabledValues = this._enabledOptions.map((v) => v.value);
		const others = value.filter((v) => !enabledValues.includes(v));
		const notSelected = enabledValues.filter((v) => !value.includes(v));
		this.value = [...others, ...notSelected];
	}

	private toggleValue() {
		const item = this.options[this.cursor];
		if (item === undefined) {
			return;
		}
		if (this.value === undefined) {
			this.value = [];
		}
		if (item.group === true) {
			const group = item.value;
			const groupedItems = this.getGroupItems(group);
			if (this.isGroupSelected(group)) {
				this.value = this.value.filter(
					(v: string) => groupedItems.findIndex((i) => i.value === v) === -1
				);
			} else {
				this.value = [...this.value, ...groupedItems.map((i) => i.value)];
			}
			this.value = Array.from(new Set(this.value));
		} else {
			const selected = this.value.includes(item.value);
			this.value = selected
				? this.value.filter((v: T['value']) => v !== item.value)
				: [...this.value, item.value];
		}
	}

	constructor(opts: GroupMultiSelectOptions<T>) {
		super(opts, false);
		const { options } = opts;
		this.#selectableGroups = opts.selectableGroups !== false;
		this.options = Object.entries(options).flatMap(([key, option]) => [
			{ value: key, group: true, label: key },
			...option.map((opt) => ({ ...opt, group: key })),
		]) as any;
		this.value = [...(opts.initialValues ?? [])];
		this.cursor = Math.max(
			this.options.findIndex(({ value }) => value === opts.cursorAt),
			this.#selectableGroups ? 0 : 1
		);

		this.on('key', (char, key) => {
			if (key.name === 'a') {
				this.toggleAll();
			}
			if (key.name === 'i') {
				this.toggleInvert();
			}
			// Treat ideographic spaces as if they were normal spaces.
			if (key.name === undefined && char === '　') {
				this.toggleValue();
			}
		});

		this.on('cursor', (key) => {
			switch (key) {
				case 'left':
				case 'up': {
					this.cursor = this.cursor === 0 ? this.options.length - 1 : this.cursor - 1;
					const currentIsGroup = this.options[this.cursor]?.group === true;
					if (!this.#selectableGroups && currentIsGroup) {
						this.cursor = this.cursor === 0 ? this.options.length - 1 : this.cursor - 1;
					}
					break;
				}
				case 'down':
				case 'right': {
					this.cursor = this.cursor === this.options.length - 1 ? 0 : this.cursor + 1;
					const currentIsGroup = this.options[this.cursor]?.group === true;
					if (!this.#selectableGroups && currentIsGroup) {
						this.cursor = this.cursor === this.options.length - 1 ? 0 : this.cursor + 1;
					}
					break;
				}
				case 'space':
					this.toggleValue();
					break;
			}
		});
	}
}
