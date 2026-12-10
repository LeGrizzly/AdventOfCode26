import type { Answer } from '../../src/types.ts';
import { type LightAnchor, parseInput, resolveLightCoordinates } from './shared.ts';

const PUZZLE_ANCHORS: readonly [LightAnchor, LightAnchor, LightAnchor] = [
    { id: 1, x: 47, y: 30 },
    { id: 2, x: 29, y: 59 },
    { id: 3, x: 56, y: 35 },
];
const TARGET_LIGHT_ID = 2026;

export function solve(rawInput: string): Answer {
    return resolveLightCoordinates(parseInput(rawInput), PUZZLE_ANCHORS, TARGET_LIGHT_ID);
}
