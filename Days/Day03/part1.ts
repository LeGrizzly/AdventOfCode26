import type { Answer } from '../../src/types.ts';
import { countAlignedSquares, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    return countAlignedSquares(parseInput(rawInput));
}
