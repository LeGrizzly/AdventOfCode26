import { splitLines } from '../../src/utils.ts';

const BARCODE_PATTERN = /^[roygbv?]+$/;

export function parseInput(rawInput: string): string[] {
    const lines = splitLines(rawInput, true)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

    if (lines.length === 0) {
        throw new Error('Barcode list must not be empty.');
    }

    for (const line of lines) {
        if (!BARCODE_PATTERN.test(line)) {
            throw new Error(`Invalid barcode: "${line}"`);
        }
    }

    return lines;
}

export function minInstructionsForBarcode(barcode: string): number {
    for (let p = 1; p < barcode.length; p++) {
        let valid = true;
        for (let r = 0; r < p && valid; r++) {
            let expected = '';
            for (let i = r; i < barcode.length; i += p) {
                const color = barcode[i];
                if (color === '?') continue;
                if (expected === '') {
                    expected = color;
                } else if (expected !== color) {
                    valid = false;
                    break;
                }
            }
        }
        if (valid) return p;
    }

    return barcode.length;
}
