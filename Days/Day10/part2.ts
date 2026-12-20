import type { Answer } from '../../src/types.ts';
import { minBroadcastInstructions, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    const regions = parseInput(rawInput);
    let product = 1n;
    for (const region of regions) {
        product *= BigInt(minBroadcastInstructions(region));
    }
    return product;
}
