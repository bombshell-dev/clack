import { stripVTControlCharacters } from 'node:util';
import stringWidth from 'fast-string-width';

let graphemes: Intl.Segmenter | undefined;

function expandPrintedTabs(text: string, previousColumns: number) {
	// A tab moves the cursor; only a subsequent printed cell makes that gap part of the line.
	const chunks = text.replace(/\t+$/, '').split('\t');
	let column = 0;
	return chunks
		.map((chunk, i) => {
			if (i === chunks.length - 1) return chunk;
			column += stringWidth(chunk);
			const spaces = Math.max(0, Math.min(8 - (column % 8), previousColumns - 1 - column));
			column += spaces;
			return chunk + ' '.repeat(spaces);
		})
		.join('');
}

function extraRowsOnResize(line: string, columns: number, previousColumns: number) {
	if (stringWidth(line) <= columns) return 0;
	let text = stripVTControlCharacters(line);
	if (text.includes('\t')) text = expandPrintedTabs(text, previousColumns);
	let cell = 0;
	let rows = 0;
	graphemes ??= new Intl.Segmenter();
	for (const { segment } of graphemes.segment(text)) {
		const width = stringWidth(segment);
		if (cell > 0 && cell + width > columns) {
			rows++;
			cell = 0;
		}
		cell += width;
	}
	return rows;
}

/** Returns zero if the stored line offsets are still valid at the new width. */
export function reflowedRows(frame: string, columns: number, previousColumns: number) {
	if (columns <= 0 || columns >= previousColumns) return 0;
	const lines = frame.split('\n');
	const extra = lines.reduce(
		(sum, line) => sum + extraRowsOnResize(line, columns, previousColumns),
		0
	);
	return extra === 0 ? 0 : lines.length + extra;
}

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
