import type { Answer } from '../../src/types.ts';
import { computeProgramDistance, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    return computeProgramDistance(parseInput(rawInput));
}
