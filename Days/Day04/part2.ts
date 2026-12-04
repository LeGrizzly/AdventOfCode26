import type { Answer } from '../../src/types.ts';
import { minInstructionsForBarcode, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    return minInstructionsForBarcode(parseInput(rawInput).join(''));
}
