export const WAYPOINT_COLORS = ['r', 'o', 'y', 'g', 'b', 'v'] as const;
export type WaypointColor = (typeof WAYPOINT_COLORS)[number];

const CYCLE_LENGTH = WAYPOINT_COLORS.length;
const COLOR_INDEX: Readonly<Record<WaypointColor, number>> = {
    r: 0,
    o: 1,
    y: 2,
    g: 3,
    b: 4,
    v: 5,
};

function isWaypointColor(char: string): char is WaypointColor {
    return Object.hasOwn(COLOR_INDEX, char);
}

export function parseInput(rawInput: string): WaypointColor[] {
    const program = rawInput.trim();
    if (program.length === 0) {
        throw new Error('Robot program must not be empty.');
    }

    const colors: WaypointColor[] = [];
    for (const char of program) {
        if (!isWaypointColor(char)) {
            throw new Error(`Invalid waypoint color: "${char}"`);
        }
        colors.push(char);
    }

    return colors;
}

export function computeProgramDistance(program: readonly WaypointColor[]): number {
    let currentIndex = COLOR_INDEX.r;
    let totalDistance = 0;

    for (const targetColor of program) {
        const nextIndex = COLOR_INDEX[targetColor];
        const delta = (nextIndex - currentIndex + CYCLE_LENGTH) % CYCLE_LENGTH;
        totalDistance += delta === 0 ? CYCLE_LENGTH : delta;
        currentIndex = nextIndex;
    }

    return totalDistance;
}

export function computeMaxDistance(program: readonly WaypointColor[]): number {
    const counts = new Array<number>(CYCLE_LENGTH).fill(0);
    for (const color of program) {
        counts[COLOR_INDEX[color]]++;
    }

    let currentIndex = COLOR_INDEX.r;
    let totalDistance = 0;
    let remaining = program.length;

    while (remaining > 0) {
        for (let step = CYCLE_LENGTH; step >= 1; step--) {
            const candidateIndex = (currentIndex + step) % CYCLE_LENGTH;
            const count = counts[candidateIndex];
            if (count === 0) continue;

            totalDistance += step + (count - 1) * CYCLE_LENGTH;
            counts[candidateIndex] = 0;
            remaining -= count;
            currentIndex = candidateIndex;
            break;
        }
    }

    return totalDistance;
}
