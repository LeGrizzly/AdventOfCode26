import type { Answer } from '../../src/types.ts';
import { computeMaxDistance, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    return computeMaxDistance(parseInput(rawInput));
}
