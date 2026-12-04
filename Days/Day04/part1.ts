import type { Answer } from '../../src/types.ts';
import { minInstructionsForBarcode, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    let total = 0;
    for (const barcode of parseInput(rawInput)) {
        total += minInstructionsForBarcode(barcode);
    }
    return total;
}
