import type { Answer } from '../../src/types.ts';
import { parseInstructions, resolveLocation } from './shared.ts';

export function solve(rawInput: string): Answer {
    const instructions = parseInstructions(rawInput);
    const shovel = resolveLocation('SHOVEL', instructions);
    return `${shovel.x},${shovel.y}`;
}
