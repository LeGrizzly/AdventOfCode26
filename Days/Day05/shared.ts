import { sum } from '../../src/utils.ts';

export type Button =
    | { readonly kind: 'append'; readonly digits: string; readonly value: number }
    | { readonly kind: 'mul'; readonly factor: number }
    | { readonly kind: 'div'; readonly divisor: number }
    | { readonly kind: 'replace'; readonly from: string; readonly to: string }
    | { readonly kind: 'oct' }
    | { readonly kind: 'bksp' };

export function parseInput(rawInput: string): Button[] {
    const trimmed = rawInput.trim();
    if (trimmed.length === 0) {
        throw new Error('Button list must not be empty.');
    }

    return trimmed.split(/\s+/).map((token): Button => {
        const bracketed = token.match(/^\[([^\]]+)\]$/);
        if (!bracketed) {
            throw new Error(`Invalid button token: "${token}"`);
        }

        const spec = bracketed[1];
        if (spec === 'oct') return { kind: 'oct' };
        if (spec === 'bksp') return { kind: 'bksp' };

        const mul = spec.match(/^\*(\d+)$/);
        if (mul) return { kind: 'mul', factor: Number(mul[1]) };

        const div = spec.match(/^\/(\d+)$/);
        if (div) {
            const divisor = Number(div[1]);
            if (divisor === 0) throw new Error('Division by zero button is invalid.');
            return { kind: 'div', divisor };
        }

        const replace = spec.match(/^(\d+)->(\d+)$/);
        if (replace) return { kind: 'replace', from: replace[1], to: replace[2] };

        if (/^\d+$/.test(spec)) {
            return { kind: 'append', digits: spec, value: Number(spec) };
        }

        throw new Error(`Invalid button operation: "${token}"`);
    });
}

export function applyButton(value: number, button: Button): number {
    switch (button.kind) {
        case 'append':
            return value === 0 ? button.value : Number(`${value}${button.digits}`);
        case 'mul':
            return value * button.factor;
        case 'div':
            return Math.floor(value / button.divisor);
        case 'replace':
            return Number(String(value).replaceAll(button.from, button.to));
        case 'oct':
            return Number(value.toString(8));
        case 'bksp':
            return Math.floor(value / 10);
    }
}

export function sumReachableNumbers(
    buttons: readonly Button[],
    maxPresses: number,
    maxValue = Infinity,
): number {
    const visited = new Set<number>([0]);
    let frontier = [0];

    for (let step = 0; step < maxPresses && frontier.length > 0; step++) {
        const nextFrontier: number[] = [];
        for (const value of frontier) {
            for (const button of buttons) {
                const next = applyButton(value, button);
                if (next <= maxValue && !visited.has(next)) {
                    visited.add(next);
                    nextFrontier.push(next);
                }
            }
        }
        frontier = nextFrontier;
    }

    return sum(visited);
}
