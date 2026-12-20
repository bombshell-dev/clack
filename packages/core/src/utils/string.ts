export function diffLines(a: string, b: string) {
	if (a === b) return;

	const aLines = a.split('\n');
	const bLines = b.split('\n');
	const numLines = Math.max(aLines.length, bLines.length);
	const diff: number[] = [];

	for (let i = 0; i < numLines; i++) {
		if (aLines[i] !== bLines[i]) diff.push(i);
	}

	return {
		lines: diff,
		numLinesBefore: aLines.length,
		numLinesAfter: bLines.length,
		numLines,
	};
}

// true when `index` sits between the two halves of a surrogate pair (an emoji, for example)
export function isInsideSurrogate(text: string, index: number): boolean {
	return (text.codePointAt(index - 1) ?? 0) > 0xffff;
}
