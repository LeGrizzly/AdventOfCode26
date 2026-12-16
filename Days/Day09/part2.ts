import type { Answer } from '../../src/types.ts';
import { computePrintTime, parseGrid, solveSingleLoop } from './shared.ts';

export function solve(rawInput: string): Answer {
    const grid = parseGrid(rawInput);
    solveSingleLoop(grid);
    return computePrintTime(grid);
}
