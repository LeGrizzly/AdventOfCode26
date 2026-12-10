import { splitLines } from '../../src/utils.ts';

const EDGE_LINE_PATTERN = /^(\d+)-(\d+(?:,\d+)*)$/;

export function parseInput(rawInput: string): Map<number, Set<number>> {
    const lines = splitLines(rawInput, true)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

    if (lines.length === 0) {
        throw new Error('Lighting manual must not be empty.');
    }

    const adj = new Map<number, Set<number>>();
    const getOrCreate = (id: number): Set<number> => {
        let neighbors = adj.get(id);
        if (!neighbors) {
            neighbors = new Set<number>();
            adj.set(id, neighbors);
        }
        return neighbors;
    };

    for (const line of lines) {
        const match = line.match(EDGE_LINE_PATTERN);
        if (!match) {
            throw new Error(`Invalid wiring entry: "${line}"`);
        }

        const u = Number(match[1]);
        const uNeighbors = getOrCreate(u);

        for (const rawTarget of match[2].split(',')) {
            const v = Number(rawTarget);
            if (u === v) {
                throw new Error(`Self-loop detected on light ${u}.`);
            }
            uNeighbors.add(v);
            getOrCreate(v).add(u);
        }
    }

    return adj;
}

export function findMiddleLight(adj: ReadonlyMap<number, ReadonlySet<number>>): number {
    const visited = new Set<number>();
    let frontier: number[] = [];

    for (const [id, neighbors] of adj) {
        if (neighbors.size < 4) {
            visited.add(id);
            frontier.push(id);
        }
    }

    if (frontier.length === 0) {
        throw new Error('Grid must contain boundary lights with degree < 4.');
    }

    while (true) {
        const nextFrontier: number[] = [];
        for (const id of frontier) {
            for (const neighbor of adj.get(id)!) {
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    nextFrontier.push(neighbor);
                }
            }
        }
        if (nextFrontier.length === 0) {
            break;
        }
        frontier = nextFrontier;
    }

    if (visited.size !== adj.size || frontier.length !== 1) {
        throw new Error(
            `Expected a connected odd square grid with a unique center, got ${frontier.length} center candidates.`,
        );
    }

    return frontier[0];
}

export interface LightAnchor {
    readonly id: number;
    readonly x: number;
    readonly y: number;
}

export function reconstructGridPositions(
    adj: ReadonlyMap<number, ReadonlySet<number>>,
): Map<number, readonly [number, number]> {
    const n = Math.round(Math.sqrt(adj.size));
    if (n < 2 || n * n !== adj.size) {
        throw new Error(`Expected a square grid of size >= 2x2, got ${adj.size} lights.`);
    }

    let degreeSum = 0;
    let corner: number | undefined;
    for (const [id, neighbors] of adj) {
        degreeSum += neighbors.size;
        if (corner === undefined && neighbors.size === 2) {
            corner = id;
        }
    }

    if (corner === undefined || degreeSum !== 4 * n * (n - 1)) {
        throw new Error('Wiring topology does not form a valid square grid.');
    }

    const grid: number[][] = Array.from({ length: n }, () => new Array<number>(n));
    const placed = new Set<number>([corner]);
    grid[0][0] = corner;

    const firstRight = [...adj.get(corner)!][0];
    grid[0][1] = firstRight;
    placed.add(firstRight);

    for (let c = 2; c < n; c++) {
        const expectedDegree = c === n - 1 ? 2 : 3;
        const next = [...adj.get(grid[0][c - 1])!].find(
            (v) => !placed.has(v) && adj.get(v)!.size === expectedDegree,
        );
        if (next === undefined) {
            throw new Error(`Failed to trace top grid edge at column ${c}.`);
        }
        grid[0][c] = next;
        placed.add(next);
    }

    for (let r = 1; r < n; r++) {
        const first = [...adj.get(grid[r - 1][0])!].find((v) => !placed.has(v));
        if (first === undefined) {
            throw new Error(`Failed to trace left grid edge at row ${r}.`);
        }
        grid[r][0] = first;
        placed.add(first);

        for (let c = 1; c < n; c++) {
            const upNeighbors = adj.get(grid[r - 1][c])!;
            const next = [...adj.get(grid[r][c - 1])!].find(
                (v) => !placed.has(v) && upNeighbors.has(v),
            );
            if (next === undefined) {
                throw new Error(`Failed to place interior light at (${r}, ${c}).`);
            }
            grid[r][c] = next;
            placed.add(next);
        }
    }

    const positions = new Map<number, readonly [number, number]>();
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            positions.set(grid[r][c], [r, c]);
        }
    }
    return positions;
}

export function resolveLightCoordinates(
    adj: ReadonlyMap<number, ReadonlySet<number>>,
    anchors: readonly [LightAnchor, LightAnchor, LightAnchor],
    targetId: number,
): string {
    const positions = reconstructGridPositions(adj);
    const getPos = (id: number): readonly [number, number] => {
        const pos = positions.get(id);
        if (!pos) {
            throw new Error(`Light ${id} not found in grid.`);
        }
        return pos;
    };

    const [a1, a2, a3] = anchors;
    const [r1, c1] = getPos(a1.id);
    const [r2, c2] = getPos(a2.id);
    const [r3, c3] = getPos(a3.id);
    const [rt, ct] = getPos(targetId);

    const u1 = r2 - r1;
    const v1 = c2 - c1;
    const u2 = r3 - r1;
    const v2 = c3 - c1;
    const det = u1 * v2 - u2 * v1;
    if (det === 0) {
        throw new Error('Anchor lights are collinear and cannot determine grid orientation.');
    }

    const dx1 = a2.x - a1.x;
    const dy1 = a2.y - a1.y;
    const dx2 = a3.x - a1.x;
    const dy2 = a3.y - a1.y;

    const ax = (v2 * dx1 - v1 * dx2) / det;
    const bx = (-u2 * dx1 + u1 * dx2) / det;
    const ay = (v2 * dy1 - v1 * dy2) / det;
    const by = (-u2 * dy1 + u1 * dy2) / det;

    if (
        !Number.isInteger(ax) ||
        !Number.isInteger(bx) ||
        !Number.isInteger(ay) ||
        !Number.isInteger(by)
    ) {
        throw new Error('Anchor coordinates are inconsistent with an integer grid orientation.');
    }

    const dr = rt - r1;
    const dc = ct - c1;
    const x = a1.x + ax * dr + bx * dc;
    const y = a1.y + ay * dr + by * dc;

    return `${x === 0 ? 0 : x},${y === 0 ? 0 : y}`;
}
