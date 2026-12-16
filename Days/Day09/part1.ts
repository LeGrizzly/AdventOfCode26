import type { Answer } from '../../src/types.ts';
import { computePrintTime, deduceGrid, parseGrid } from './shared.ts';

export function solve(rawInput: string): Answer {
    const grid = parseGrid(rawInput);
    deduceGrid(grid);
    return computePrintTime(grid);
}
