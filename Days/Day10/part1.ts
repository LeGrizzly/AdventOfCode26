import type { Answer } from '../../src/types.ts';
import { minRegionInstructions, parseInput } from './shared.ts';

export function solve(rawInput: string): Answer {
    const regions = parseInput(rawInput);
    let product = 1n;
    for (const region of regions) {
        product *= BigInt(minRegionInstructions(region));
    }
    return product;
}
