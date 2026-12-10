import type { Answer } from '../../src/types.ts';
import { findMiddleLight, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    return findMiddleLight(parseInput(rawInput));
}
