import type { Answer } from '../../src/types.ts';
import { multiplyThreeByFrequency } from './shared.ts';

export function solve(rawInput: string): Answer {
    return multiplyThreeByFrequency(rawInput, 'least');
}
