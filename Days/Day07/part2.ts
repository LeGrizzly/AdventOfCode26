import type { Answer } from '../../src/types.ts';
import { parseEquations, solveLinearTarget } from './shared.ts';

export function solve(rawInput: string): Answer {
    const equations = parseEquations(rawInput);
    const xLoc = solveLinearTarget('X', equations);
    return `${xLoc.x},${xLoc.y}`;
}
