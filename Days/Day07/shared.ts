import { splitLines } from '../../src/utils.ts';

export interface Point {
    x: number;
    y: number;
}

export type Instruction =
    | { kind: 'at'; x: number; y: number }
    | { kind: 'offset'; dx: number; dy: number; ref: string }
    | { kind: 'between'; a: string; b: string };

export type ParsedEquation =
    | { kind: 'at'; target: string; x: number; y: number }
    | { kind: 'offset'; target: string; dx: number; dy: number; ref: string }
    | { kind: 'between'; target: string; a: string; b: string };

const AT_PATTERN = /^([A-Z]+) is at (-?\d+),(-?\d+)$/;
const OFFSET_PATTERN = /^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/;
const BETWEEN_PATTERN = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/;

export function parseEquations(rawInput: string): ParsedEquation[] {
    const equations: ParsedEquation[] = [];
    for (const line of splitLines(rawInput, true)) {
        let match = AT_PATTERN.exec(line);
        if (match) {
            equations.push({
                kind: 'at',
                target: match[1],
                x: Number(match[2]),
                y: Number(match[3]),
            });
            continue;
        }

        match = OFFSET_PATTERN.exec(line);
        if (match) {
            equations.push({
                kind: 'offset',
                target: match[1],
                dx: Number(match[2]),
                dy: Number(match[3]),
                ref: match[4],
            });
            continue;
        }

        match = BETWEEN_PATTERN.exec(line);
        if (match) {
            equations.push({
                kind: 'between',
                target: match[1],
                a: match[2],
                b: match[3],
            });
            continue;
        }

        throw new Error(`Unrecognized instruction: "${line}"`);
    }
    return equations;
}

export function parseInstructions(rawInput: string): Map<string, Instruction> {
    const instructions = new Map<string, Instruction>();
    for (const eq of parseEquations(rawInput)) {
        if (eq.kind === 'at') {
            instructions.set(eq.target, { kind: 'at', x: eq.x, y: eq.y });
        } else if (eq.kind === 'offset') {
            instructions.set(eq.target, { kind: 'offset', dx: eq.dx, dy: eq.dy, ref: eq.ref });
        } else {
            instructions.set(eq.target, { kind: 'between', a: eq.a, b: eq.b });
        }
    }
    return instructions;
}

export function resolveLocation(
    target: string,
    instructions: Map<string, Instruction>,
    memo: Map<string, Point> = new Map(),
): Point {
    const visiting = new Set<string>();

    function resolve(name: string): Point {
        const cached = memo.get(name);
        if (cached !== undefined) {
            return cached;
        }
        if (visiting.has(name)) {
            throw new Error(`Cycle detected while resolving location "${name}"`);
        }

        const instr = instructions.get(name);
        if (instr === undefined) {
            throw new Error(`Missing instruction for location "${name}"`);
        }

        visiting.add(name);
        let point: Point;
        if (instr.kind === 'at') {
            point = { x: instr.x, y: instr.y };
        } else if (instr.kind === 'offset') {
            const ref = resolve(instr.ref);
            point = { x: ref.x + instr.dx, y: ref.y + instr.dy };
        } else {
            const a = resolve(instr.a);
            const b = resolve(instr.b);
            point = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        }
        visiting.delete(name);
        memo.set(name, point);
        return point;
    }

    return resolve(target);
}

function getComponentEquations(target: string, equations: ParsedEquation[]): ParsedEquation[] {
    const adj = new Map<string, Set<string>>();
    const link = (u: string, v: string) => {
        let set = adj.get(u);
        if (!set) {
            set = new Set<string>();
            adj.set(u, set);
        }
        set.add(v);
    };

    for (const eq of equations) {
        if (eq.kind === 'offset') {
            link(eq.target, eq.ref);
            link(eq.ref, eq.target);
        } else if (eq.kind === 'between') {
            link(eq.target, eq.a);
            link(eq.a, eq.target);
            link(eq.target, eq.b);
            link(eq.b, eq.target);
        }
    }

    const visited = new Set<string>([target]);
    const queue = [target];
    for (let i = 0; i < queue.length; i++) {
        for (const next of adj.get(queue[i]) ?? []) {
            if (!visited.has(next)) {
                visited.add(next);
                queue.push(next);
            }
        }
    }

    return equations.filter((eq) => visited.has(eq.target));
}

function propagateKnown(equations: ParsedEquation[]): Map<string, Point> {
    const known = new Map<string, Point>();
    for (const eq of equations) {
        if (eq.kind === 'at') {
            known.set(eq.target, { x: eq.x, y: eq.y });
        }
    }

    let changed = true;
    while (changed) {
        changed = false;
        for (const eq of equations) {
            if (eq.kind === 'offset') {
                const src = known.get(eq.ref);
                const dst = known.get(eq.target);
                if (src && !dst) {
                    known.set(eq.target, { x: src.x + eq.dx, y: src.y + eq.dy });
                    changed = true;
                } else if (dst && !src) {
                    known.set(eq.ref, { x: dst.x - eq.dx, y: dst.y - eq.dy });
                    changed = true;
                }
            } else if (eq.kind === 'between') {
                const mid = known.get(eq.target);
                const a = known.get(eq.a);
                const b = known.get(eq.b);
                if (a && b && !mid) {
                    known.set(eq.target, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
                    changed = true;
                } else if (mid && a && !b) {
                    known.set(eq.b, { x: 2 * mid.x - a.x, y: 2 * mid.y - a.y });
                    changed = true;
                } else if (mid && b && !a) {
                    known.set(eq.a, { x: 2 * mid.x - b.x, y: 2 * mid.y - b.y });
                    changed = true;
                }
            }
        }
    }

    return known;
}

export function solveLinearTarget(target: string, equations: ParsedEquation[]): Point {
    const componentEqs = getComponentEquations(target, equations);
    const known = propagateKnown(componentEqs);
    const direct = known.get(target);
    if (direct !== undefined) {
        return direct;
    }

    interface LinearRow {
        terms: [string, number][];
        rhsX: number;
        rhsY: number;
    }

    const rows: LinearRow[] = [];
    const unknownSet = new Set<string>();

    const addTerm = (
        terms: Map<string, number>,
        name: string,
        coeff: number,
        rhs: { x: number; y: number },
    ) => {
        const pt = known.get(name);
        if (pt !== undefined) {
            rhs.x -= coeff * pt.x;
            rhs.y -= coeff * pt.y;
        } else {
            unknownSet.add(name);
            terms.set(name, (terms.get(name) ?? 0) + coeff);
        }
    };

    for (const eq of componentEqs) {
        if (eq.kind === 'at') continue;
        const terms = new Map<string, number>();
        const rhs = eq.kind === 'offset' ? { x: eq.dx, y: eq.dy } : { x: 0, y: 0 };

        if (eq.kind === 'offset') {
            addTerm(terms, eq.target, 1, rhs);
            addTerm(terms, eq.ref, -1, rhs);
        } else {
            addTerm(terms, eq.target, 2, rhs);
            addTerm(terms, eq.a, -1, rhs);
            addTerm(terms, eq.b, -1, rhs);
        }

        const nonZero = [...terms.entries()].filter(([, c]) => c !== 0);
        if (nonZero.length > 0) {
            rows.push({ terms: nonZero, rhsX: rhs.x, rhsY: rhs.y });
        }
    }

    const unknowns = [...unknownSet];
    const colIndex = new Map(unknowns.map((name, i) => [name, i]));
    const targetCol = colIndex.get(target);
    if (targetCol === undefined) {
        throw new Error(`Target "${target}" is not constrained by any equations`);
    }

    const n = unknowns.length;
    const mat = rows.map((row) => {
        const arr = new Float64Array(n + 2);
        for (const [name, coeff] of row.terms) {
            arr[colIndex.get(name)!] += coeff;
        }
        arr[n] = row.rhsX;
        arr[n + 1] = row.rhsY;
        return arr;
    });

    const EPS = 1e-9;
    let pivotRow = 0;
    let targetPivotRow = -1;

    for (let col = 0; col < n && pivotRow < mat.length; col++) {
        let bestRow = pivotRow;
        let bestVal = Math.abs(mat[pivotRow][col]);
        for (let i = pivotRow + 1; i < mat.length; i++) {
            const val = Math.abs(mat[i][col]);
            if (val > bestVal) {
                bestVal = val;
                bestRow = i;
            }
        }
        if (bestVal < EPS) continue;

        [mat[pivotRow], mat[bestRow]] = [mat[bestRow], mat[pivotRow]];
        const div = mat[pivotRow][col];
        for (let j = col; j < n + 2; j++) {
            mat[pivotRow][j] /= div;
        }

        for (let i = 0; i < mat.length; i++) {
            if (i === pivotRow) continue;
            const factor = mat[i][col];
            if (Math.abs(factor) < EPS) continue;
            for (let j = col; j < n + 2; j++) {
                mat[i][j] -= factor * mat[pivotRow][j];
            }
        }

        if (col === targetCol) {
            targetPivotRow = pivotRow;
        }
        pivotRow++;
    }

    if (targetPivotRow === -1) {
        throw new Error(`Target "${target}" has no pivot in linear system`);
    }

    const row = mat[targetPivotRow];
    for (let j = 0; j < n; j++) {
        if (j !== targetCol && Math.abs(row[j]) > 1e-6) {
            throw new Error(`Target "${target}" is underdetermined`);
        }
    }

    const clean = (v: number) => {
        const rounded = Math.round(v);
        return Math.abs(v - rounded) < 1e-6 ? rounded : v;
    };

    return { x: clean(row[n]), y: clean(row[n + 1]) };
}
