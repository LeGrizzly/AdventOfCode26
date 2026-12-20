import { splitBlocks } from '../../src/utils.ts';

export interface Point {
    r: number;
    c: number;
}

export interface Region {
    grid: string[];
    height: number;
    width: number;
    robots: Point[];
    shelters: Point[];
}

export const DIRS: readonly Point[] = [
    { r: -1, c: 0 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
    { r: 0, c: 1 },
];

export function parseInput(rawInput: string): Region[] {
    return splitBlocks(rawInput).map((block) => {
        const grid = block.split('\n').filter((line) => line.length > 0);
        const height = grid.length;
        const width = height > 0 ? grid[0].length : 0;
        const robots: Point[] = [];
        const shelters: Point[] = [];

        for (let r = 0; r < height; r++) {
            const row = grid[r];
            for (let c = 0; c < width; c++) {
                const ch = row[c];
                if (ch === '@') {
                    robots.push({ r, c });
                } else if (ch === 'S') {
                    shelters.push({ r, c });
                }
            }
        }

        return { grid, height, width, robots, shelters };
    });
}

export function bfsDistances(region: Region, start: Point): Int32Array {
    const { grid, height, width } = region;
    const dist = new Int32Array(height * width).fill(-1);
    const queue = new Int32Array(height * width);
    let head = 0;
    let tail = 0;

    const startIdx = start.r * width + start.c;
    dist[startIdx] = 0;
    queue[tail++] = startIdx;

    while (head < tail) {
        const cur = queue[head++];
        const r = Math.floor(cur / width);
        const c = cur % width;
        const nextDist = dist[cur] + 1;

        for (const dir of DIRS) {
            const nr = r + dir.r;
            const nc = c + dir.c;
            if (nr < 0 || nr >= height || nc < 0 || nc >= width) continue;
            if (grid[nr][nc] === '#') continue;
            const nIdx = nr * width + nc;
            if (dist[nIdx] === -1) {
                dist[nIdx] = nextDist;
                queue[tail++] = nIdx;
            }
        }
    }

    return dist;
}

export function minRegionInstructions(region: Region): number {
    const { width, robots, shelters } = region;
    const count = robots.length;
    if (count !== shelters.length) {
        throw new Error(`Expected equal robots and shelters, got ${count} and ${shelters.length}`);
    }

    let total = 0;
    for (let i = 0; i < count; i++) {
        const dists = bfsDistances(region, robots[i]);
        let reachable = 0;
        let d = -1;
        for (let j = 0; j < count; j++) {
            const sIdx = shelters[j].r * width + shelters[j].c;
            if (dists[sIdx] !== -1) {
                reachable++;
                d = dists[sIdx];
            }
        }
        if (reachable !== 1) {
            throw new Error(
                `Robot ${i} reached ${reachable} shelters; general matching/conflict solver needed`,
            );
        }
        total += d;
    }

    return total;
}


interface RobotComponent {
    n: number;
    start: number;
    goal: number;
    isTree: boolean;
    move: Int16Array[];
    rev: number[][][];
}

function extractComponent(region: Region, robotIdx: number): RobotComponent {
    const { grid, height, width, robots } = region;
    const startIdx = robots[robotIdx].r * width + robots[robotIdx].c;
    const idxMap = new Map<number, number>([[startIdx, 0]]);
    const cells = [startIdx];
    let goal = -1;
    let degreeSum = 0;

    for (let h = 0; h < cells.length; h++) {
        const cur = cells[h];
        const r = Math.floor(cur / width);
        const c = cur % width;
        if (grid[r][c] === 'S') {
            if (goal !== -1) {
                throw new Error(`Multiple shelters in robot ${robotIdx} component`);
            }
            goal = h;
        }
        for (const dir of DIRS) {
            const nr = r + dir.r;
            const nc = c + dir.c;
            if (nr < 0 || nr >= height || nc < 0 || nc >= width || grid[nr][nc] === '#') continue;
            degreeSum++;
            const ni = nr * width + nc;
            if (!idxMap.has(ni)) {
                idxMap.set(ni, cells.length);
                cells.push(ni);
            }
        }
    }

    if (goal === -1) {
        throw new Error(`No shelter in robot ${robotIdx} component`);
    }

    const n = cells.length;
    const move = Array.from({ length: 4 }, () => new Int16Array(n));
    const rev: number[][][] = Array.from({ length: 4 }, () => Array.from({ length: n }, () => []));

    for (let u = 0; u < n; u++) {
        const cur = cells[u];
        const r = Math.floor(cur / width);
        const c = cur % width;
        for (let d = 0; d < 4; d++) {
            const nr = r + DIRS[d].r;
            const nc = c + DIRS[d].c;
            let v = u;
            if (nr >= 0 && nr < height && nc >= 0 && nc < width && grid[nr][nc] !== '#') {
                v = idxMap.get(nr * width + nc)!;
            }
            move[d][u] = v;
            rev[d][v].push(u);
        }
    }

    return { n, start: 0, goal, isTree: degreeSum / 2 === n - 1, move, rev };
}

function computeTupleDistances(comps: RobotComponent[], idxs: number[]): Int16Array {
    const m = idxs.length;
    const sub = idxs.map((i) => comps[i]);
    let total = 1;
    const strides = new Array<number>(m);
    for (let k = m - 1; k >= 0; k--) {
        strides[k] = total;
        total *= sub[k].n;
    }

    const dist = new Int16Array(total).fill(-1);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;
    let goalState = 0;
    for (let k = 0; k < m; k++) {
        goalState += sub[k].goal * strides[k];
    }
    dist[goalState] = 0;
    queue[tail++] = goalState;

    const pos = new Int16Array(m);
    const lists = new Array<number[]>(m);

    const enqueuePredecessors = (k: number, acc: number, nd: number): void => {
        if (k === m) {
            if (dist[acc] === -1) {
                dist[acc] = nd;
                queue[tail++] = acc;
            }
            return;
        }
        const list = lists[k];
        const stride = strides[k];
        for (let i = 0; i < list.length; i++) {
            enqueuePredecessors(k + 1, acc + list[i] * stride, nd);
        }
    };

    while (head < tail) {
        const cur = queue[head++];
        const nd = dist[cur] + 1;
        let tmp = cur;
        for (let k = m - 1; k >= 0; k--) {
            pos[k] = tmp % sub[k].n;
            tmp = Math.floor(tmp / sub[k].n);
        }
        for (let d = 0; d < 4; d++) {
            let empty = false;
            for (let k = 0; k < m; k++) {
                const l = sub[k].rev[d][pos[k]];
                if (l.length === 0) {
                    empty = true;
                    break;
                }
                lists[k] = l;
            }
            if (!empty) {
                enqueuePredecessors(0, 0, nd);
            }
        }
    }

    return dist;
}

function computeTreeDirReq(comp: RobotComponent): Int16Array[] {
    const vecs = Array.from({ length: comp.n }, () => new Int16Array(4));
    const visited = new Uint8Array(comp.n);
    const queue = new Int32Array(comp.n);
    let head = 0;
    let tail = 0;

    visited[comp.goal] = 1;
    queue[tail++] = comp.goal;

    while (head < tail) {
        const v = queue[head++];
        for (let d = 0; d < 4; d++) {
            const preds = comp.rev[d][v];
            for (let i = 0; i < preds.length; i++) {
                const u = preds[i];
                if (!visited[u]) {
                    visited[u] = 1;
                    vecs[u].set(vecs[v]);
                    vecs[u][d]++;
                    queue[tail++] = u;
                }
            }
        }
    }

    return vecs;
}

interface HeuristicTable {
    idxs: number[];
    strides: number[];
    dist: Int16Array;
}

function makeHeuristicTable(comps: RobotComponent[], idxs: number[]): HeuristicTable {
    const strides = new Array<number>(idxs.length);
    let stride = 1;
    for (let k = idxs.length - 1; k >= 0; k--) {
        strides[k] = stride;
        stride *= comps[idxs[k]].n;
    }
    return { idxs, strides, dist: computeTupleDistances(comps, idxs) };
}

function evalHeuristicTable(table: HeuristicTable, pos: Int16Array): number {
    let idx = 0;
    const { idxs, strides, dist } = table;
    for (let k = 0; k < idxs.length; k++) {
        idx += pos[idxs[k]] * strides[k];
    }
    return dist[idx];
}

class MinHeap<T> {
    private readonly fVals: number[] = [];
    private readonly gVals: number[] = [];
    private readonly states: T[] = [];

    get size(): number {
        return this.states.length;
    }

    push(f: number, g: number, state: T): void {
        const fVals = this.fVals;
        const gVals = this.gVals;
        const states = this.states;
        let i = states.length;
        fVals.push(f);
        gVals.push(g);
        states.push(state);

        while (i > 0) {
            const p = (i - 1) >> 1;
            if (fVals[p] <= f) break;
            fVals[i] = fVals[p];
            gVals[i] = gVals[p];
            states[i] = states[p];
            i = p;
        }
        fVals[i] = f;
        gVals[i] = g;
        states[i] = state;
    }

    pop(): [number, number, T] {
        const fVals = this.fVals;
        const gVals = this.gVals;
        const states = this.states;
        const topF = fVals[0];
        const topG = gVals[0];
        const topS = states[0];
        const lastIdx = states.length - 1;
        const lastF = fVals.pop()!;
        const lastG = gVals.pop()!;
        const lastS = states.pop()!;

        if (lastIdx > 0) {
            let i = 0;
            while (true) {
                const l = 2 * i + 1;
                if (l >= lastIdx) break;
                const r = l + 1;
                let best = l;
                if (r < lastIdx && fVals[r] < fVals[l]) {
                    best = r;
                }
                if (fVals[best] >= lastF) break;
                fVals[i] = fVals[best];
                gVals[i] = gVals[best];
                states[i] = states[best];
                i = best;
            }
            fVals[i] = lastF;
            gVals[i] = lastG;
            states[i] = lastS;
        }

        return [topF, topG, topS];
    }
}

export function minBroadcastInstructions(region: Region): number {
    const count = region.robots.length;
    if (count !== region.shelters.length) {
        throw new Error(`Expected equal robots and shelters, got ${count} and ${region.shelters.length}`);
    }

    const comps = Array.from({ length: count }, (_, i) => extractComponent(region, i));
    const singleDists = comps.map((_, i) => computeTupleDistances(comps, [i]));
    const allTrees = comps.every((c) => c.isTree);
    const dirReqs = allTrees ? comps.map(computeTreeDirReq) : null;

    const tables: HeuristicTable[] = [];
    const maxPairProduct = 20_000;
    const maxExtraProduct = 150_000;

    let bestPair: HeuristicTable | null = null;
    if (count >= 3) {
        for (let i = 0; i < count; i++) {
            for (let j = i + 1; j < count; j++) {
                if (comps[i].n * comps[j].n > maxPairProduct) continue;
                const tbl = makeHeuristicTable(comps, [i, j]);
                tables.push(tbl);
                if (!bestPair || tbl.dist[0] > bestPair.dist[0]) {
                    bestPair = tbl;
                }
            }
        }
    }

    if (bestPair && count >= 4) {
        let curIdxs = [...bestPair.idxs];
        let curDist = bestPair.dist[0];
        let curSize = curIdxs.reduce((acc, idx) => acc * comps[idx].n, 1);

        while (curIdxs.length < 4 && curIdxs.length < count) {
            let nextTbl: HeuristicTable | null = null;
            for (let k = 0; k < count; k++) {
                if (curIdxs.includes(k)) continue;
                if (curSize * comps[k].n > maxExtraProduct) continue;
                const tbl = makeHeuristicTable(comps, [...curIdxs, k]);
                if (!nextTbl || tbl.dist[0] > nextTbl.dist[0]) {
                    nextTbl = tbl;
                }
            }
            if (!nextTbl || nextTbl.dist[0] <= curDist) break;
            tables.push(nextTbl);
            curIdxs = nextTbl.idxs;
            curDist = nextTbl.dist[0];
            curSize = curIdxs.reduce((acc, idx) => acc * comps[idx].n, 1);
        }
    }

    const heuristic = (pos: Int16Array): number => {
        let h = 0;
        for (let i = 0; i < count; i++) {
            const sd = singleDists[i][pos[i]];
            if (sd > h) h = sd;
        }
        if (dirReqs !== null) {
            let mU = 0;
            let mD = 0;
            let mL = 0;
            let mR = 0;
            for (let i = 0; i < count; i++) {
                const v = dirReqs[i][pos[i]];
                if (v[0] > mU) mU = v[0];
                if (v[1] > mD) mD = v[1];
                if (v[2] > mL) mL = v[2];
                if (v[3] > mR) mR = v[3];
            }
            const hd = mU + mD + mL + mR;
            if (hd > h) h = hd;
        }
        for (let t = 0; t < tables.length; t++) {
            const td = evalHeuristicTable(tables[t], pos);
            if (td > h) h = td;
        }
        return h;
    };

    const bits = comps.map((c) => Math.max(1, Math.ceil(Math.log2(c.n))));
    const masks = bits.map((b) => (1 << b) - 1);
    const shifts: number[] = [];
    let totalBits = 0;
    for (let i = 0; i < count; i++) {
        shifts.push(totalBits);
        totalBits += bits[i];
    }

    const startPos = new Int16Array(count);
    const goalPos = new Int16Array(count);
    for (let i = 0; i < count; i++) {
        startPos[i] = comps[i].start;
        goalPos[i] = comps[i].goal;
    }

    const pos = new Int16Array(count);
    const nextPos = new Int16Array(count);

    if (totalBits <= 30) {
        const encode = (p: Int16Array): number => {
            let s = 0;
            for (let i = 0; i < count; i++) {
                s |= p[i] << shifts[i];
            }
            return s;
        };
        const decode = (s: number, out: Int16Array): void => {
            for (let i = 0; i < count; i++) {
                out[i] = (s >>> shifts[i]) & masks[i];
            }
        };

        const startState = encode(startPos);
        const goalState = encode(goalPos);
        const bestG = new Map<number, number>([[startState, 0]]);
        const pq = new MinHeap<number>();
        pq.push(heuristic(startPos), 0, startState);

        while (pq.size > 0) {
            const [, g, state] = pq.pop();
            if (g !== bestG.get(state)) continue;
            if (state === goalState) return g;
            decode(state, pos);

            for (let d = 0; d < 4; d++) {
                let moved = false;
                for (let i = 0; i < count; i++) {
                    const nv = comps[i].move[d][pos[i]];
                    nextPos[i] = nv;
                    if (nv !== pos[i]) moved = true;
                }
                if (!moved) continue;
                const ns = encode(nextPos);
                const ng = g + 1;
                const prev = bestG.get(ns);
                if (prev === undefined || ng < prev) {
                    bestG.set(ns, ng);
                    pq.push(ng + heuristic(nextPos), ng, ns);
                }
            }
        }
    } else {
        const bigShifts = shifts.map((s) => BigInt(s));
        const bigMasks = masks.map((m) => BigInt(m));
        const encode = (p: Int16Array): bigint => {
            let s = 0n;
            for (let i = 0; i < count; i++) {
                s |= BigInt(p[i]) << bigShifts[i];
            }
            return s;
        };
        const decode = (s: bigint, out: Int16Array): void => {
            for (let i = 0; i < count; i++) {
                out[i] = Number((s >> bigShifts[i]) & bigMasks[i]);
            }
        };

        const startState = encode(startPos);
        const goalState = encode(goalPos);
        const bestG = new Map<bigint, number>([[startState, 0]]);
        const pq = new MinHeap<bigint>();
        pq.push(heuristic(startPos), 0, startState);

        while (pq.size > 0) {
            const [, g, state] = pq.pop();
            if (g !== bestG.get(state)) continue;
            if (state === goalState) return g;
            decode(state, pos);

            for (let d = 0; d < 4; d++) {
                let moved = false;
                for (let i = 0; i < count; i++) {
                    const nv = comps[i].move[d][pos[i]];
                    nextPos[i] = nv;
                    if (nv !== pos[i]) moved = true;
                }
                if (!moved) continue;
                const ns = encode(nextPos);
                const ng = g + 1;
                const prev = bestG.get(ns);
                if (prev === undefined || ng < prev) {
                    bestG.set(ns, ng);
                    pq.push(ng + heuristic(nextPos), ng, ns);
                }
            }
        }
    }

    throw new Error('No broadcast instruction sequence found');
}
