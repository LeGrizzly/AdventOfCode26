import { splitLines } from '../../src/utils.ts';

// directions: N=1, S=2, E=4, W=8
const DIR_N = 1;
const DIR_S = 2;
const DIR_E = 4;
const DIR_W = 8;

interface TileSpec {
    char: string;
    dirs: number;
    time: number;
}

const TILES: readonly TileSpec[] = [
    { char: '|', dirs: DIR_N | DIR_S, time: 2 },
    { char: '-', dirs: DIR_E | DIR_W, time: 3 },
    { char: 'F', dirs: DIR_S | DIR_E, time: 5 },
    { char: '7', dirs: DIR_S | DIR_W, time: 7 },
    { char: 'L', dirs: DIR_N | DIR_E, time: 11 },
    { char: 'J', dirs: DIR_N | DIR_W, time: 13 },
];

const ALL_TILES_MASK = (1 << TILES.length) - 1; // 0b111111

const CHAR_TO_MASK = new Map<string, number>(
    TILES.map((t, i) => [t.char, 1 << i]),
);

const POSSIBLE_DIRS = new Uint8Array(64);
const REQUIRED_DIRS = new Uint8Array(64);
const MASK_WITH_DIR: Record<number, number> = {
    [DIR_N]: 0,
    [DIR_S]: 0,
    [DIR_E]: 0,
    [DIR_W]: 0,
};

for (let i = 0; i < TILES.length; i++) {
    for (const dir of [DIR_N, DIR_S, DIR_E, DIR_W]) {
        if (TILES[i].dirs & dir) {
            MASK_WITH_DIR[dir] |= 1 << i;
        }
    }
}

for (let mask = 1; mask < 64; mask++) {
    let any = 0;
    let all = DIR_N | DIR_S | DIR_E | DIR_W;
    for (let i = 0; i < TILES.length; i++) {
        if (mask & (1 << i)) {
            any |= TILES[i].dirs;
            all &= TILES[i].dirs;
        }
    }
    POSSIBLE_DIRS[mask] = any;
    REQUIRED_DIRS[mask] = all;
}

const NEIGHBORS: readonly { dr: number; dc: number; dir: number; opp: number }[] = [
    { dr: -1, dc: 0, dir: DIR_N, opp: DIR_S },
    { dr: 1, dc: 0, dir: DIR_S, opp: DIR_N },
    { dr: 0, dc: 1, dir: DIR_E, opp: DIR_W },
    { dr: 0, dc: -1, dir: DIR_W, opp: DIR_E },
];

export interface GridState {
    rows: number;
    cols: number;
    masks: Uint8Array;
}

export function parseGrid(rawInput: string): GridState {
    const lines = splitLines(rawInput, true);
    const rows = lines.length;
    const cols = rows > 0 ? lines[0].length : 0;
    const masks = new Uint8Array(rows * cols);

    for (let r = 0; r < rows; r++) {
        const line = lines[r];
        for (let c = 0; c < cols; c++) {
            const ch = line[c];
            if (ch === '#') {
                masks[r * cols + c] = 0;
            } else if (ch === '.') {
                masks[r * cols + c] = ALL_TILES_MASK;
            } else {
                const bit = CHAR_TO_MASK.get(ch);
                if (bit === undefined) {
                    throw new Error(`Invalid grid character "${ch}" at (${r}, ${c})`);
                }
                masks[r * cols + c] = bit;
            }
        }
    }

    return { rows, cols, masks };
}

export function deduceGrid(grid: GridState): void {
    const { rows, cols, masks } = grid;
    const inQueue = new Uint8Array(rows * cols);
    const queue: number[] = [];

    for (let idx = 0; idx < rows * cols; idx++) {
        if (masks[idx] !== 0) {
            queue.push(idx);
            inQueue[idx] = 1;
        }
    }

    let head = 0;
    while (head < queue.length) {
        const idx = queue[head++];
        inQueue[idx] = 0;

        const mask = masks[idx];
        if (mask === 0) continue;

        const r = Math.floor(idx / cols);
        const c = idx % cols;
        let newMask = mask;

        for (const { dr, dc, dir, opp } of NEIGHBORS) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) {
                newMask &= ~MASK_WITH_DIR[dir];
                continue;
            }

            const nMask = masks[nr * cols + nc];
            if (nMask === 0 || (POSSIBLE_DIRS[nMask] & opp) === 0) {
                newMask &= ~MASK_WITH_DIR[dir];
            } else if ((REQUIRED_DIRS[nMask] & opp) !== 0) {
                newMask &= MASK_WITH_DIR[dir];
            }
        }

        if (newMask !== mask) {
            masks[idx] = newMask;
            for (const { dr, dc } of NEIGHBORS) {
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                    const nIdx = nr * cols + nc;
                    if (masks[nIdx] !== 0 && inQueue[nIdx] === 0) {
                        queue.push(nIdx);
                        inQueue[nIdx] = 1;
                    }
                }
            }
        }
    }
}

export function computePrintTime(grid: GridState): number {
    const { rows, cols, masks } = grid;
    let total = 0;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const mask = masks[r * cols + c];

            if (mask !== 0 && (mask & (mask - 1)) === 0) {
                const tileIdx = 31 - Math.clz32(mask);
                const baseTime = TILES[tileIdx].time;
                const factor = 1 + r + 1000 * c;
                total += baseTime * factor;
            }
        }
    }

    return total;
}


const POPCOUNT = new Uint8Array(64);
for (let m = 0; m < 64; m++) {
    let c = 0;
    for (let b = 0; b < 6; b++) {
        if (m & (1 << b)) c++;
    }
    POPCOUNT[m] = c;
}

export function solveSingleLoop(grid: GridState): void {
    deduceGrid(grid);
    const { rows, cols, masks } = grid;
    const n = rows * cols;
    let totalTraces = 0;
    for (let i = 0; i < n; i++) {
        if (masks[i] !== 0) totalTraces++;
    }

    const vis = new Uint8Array(n);
    const comps: number[][] = [];
    const compOf = new Int32Array(n).fill(-1);

    for (let i = 0; i < n; i++) {
        if (masks[i] === 0 || POPCOUNT[masks[i]] <= 1 || vis[i]) continue;
        const stack = [i];
        vis[i] = 1;
        const cells: number[] = [];
        const cid = comps.length;
        while (stack.length > 0) {
            const cur = stack.pop()!;
            cells.push(cur);
            compOf[cur] = cid;
            const r = Math.floor(cur / cols);
            const c = cur % cols;
            for (const { dr, dc } of NEIGHBORS) {
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                    const ni = nr * cols + nc;
                    if (masks[ni] !== 0 && POPCOUNT[masks[ni]] > 1 && !vis[ni]) {
                        vis[ni] = 1;
                        stack.push(ni);
                    }
                }
            }
        }
        comps.push(cells);
    }

    if (comps.length === 0) return;

    interface GlobalPort {
        cid: number;
        k: number;
        ni: number;
    }
    interface PairingOption {
        pairs: [number, number][];
        sols: Uint8Array[];
    }

    const globalPorts: GlobalPort[] = [];
    const portLookup = new Map<string, number>();
    const compPairings: PairingOption[][] = [];

    for (let cid = 0; cid < comps.length; cid++) {
        const cells = comps[cid];
        const localIdx = new Map(cells.map((id, k) => [id, k]));
        const kLen = cells.length;
        const initMasks = Uint8Array.from(cells, (id) => masks[id]);
        const ports: [number, number, number][] = [];

        for (let k = 0; k < kLen; k++) {
            const idx = cells[k];
            const r = Math.floor(idx / cols);
            const c = idx % cols;
            for (const { dr, dc, dir, opp } of NEIGHBORS) {
                const nr = r + dr;
                const nc = c + dc;
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                const ni = nr * cols + nc;
                if (compOf[ni] === -1 && masks[ni] !== 0 && (REQUIRED_DIRS[masks[ni]] & opp)) {
                    const gp = globalPorts.length;
                    globalPorts.push({ cid, k, ni });
                    portLookup.set(`${idx},${dir}`, gp);
                    ports.push([k, dir, gp]);
                }
            }
        }

        const propLocal = (lm: Uint8Array): boolean => {
            const q = Array.from({ length: kLen }, (_, k) => k);
            const inQ = new Uint8Array(kLen).fill(1);
            let head = 0;

            while (head < q.length) {
                const k = q[head++];
                inQ[k] = 0;
                const idx = cells[k];
                const r = Math.floor(idx / cols);
                const c = idx % cols;
                const m = lm[k];
                let nm = m;

                for (const { dr, dc, dir, opp } of NEIGHBORS) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) {
                        nm &= ~MASK_WITH_DIR[dir];
                        continue;
                    }
                    const ni = nr * cols + nc;
                    const lk = localIdx.get(ni);
                    const nMask = lk !== undefined ? lm[lk] : masks[ni];
                    if (nMask === 0 || (POSSIBLE_DIRS[nMask] & opp) === 0) {
                        nm &= ~MASK_WITH_DIR[dir];
                    } else if ((REQUIRED_DIRS[nMask] & opp) !== 0) {
                        nm &= MASK_WITH_DIR[dir];
                    }
                }

                if (nm === 0) return false;
                if (nm !== m) {
                    lm[k] = nm;
                    for (const { dr, dc } of NEIGHBORS) {
                        const nr = r + dr;
                        const nc = c + dc;
                        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                            const lk = localIdx.get(nr * cols + nc);
                            if (lk !== undefined && !inQ[lk]) {
                                q.push(lk);
                                inQ[lk] = 1;
                            }
                        }
                    }
                }
            }

            const lvis = new Uint8Array(kLen);
            for (let k = 0; k < kLen; k++) {
                if (POPCOUNT[lm[k]] !== 1 || lvis[k]) continue;
                let compSize = 0;
                let closed = true;
                const stack = [k];
                lvis[k] = 1;
                while (stack.length > 0) {
                    const cur = stack.pop()!;
                    compSize++;
                    const idx = cells[cur];
                    const cr = Math.floor(idx / cols);
                    const cc = idx % cols;
                    const dirs = REQUIRED_DIRS[lm[cur]];
                    for (const { dr, dc, dir } of NEIGHBORS) {
                        if ((dirs & dir) === 0) continue;
                        const lk = localIdx.get((cr + dr) * cols + (cc + dc));
                        if (lk === undefined || POPCOUNT[lm[lk]] !== 1) {
                            closed = false;
                            continue;
                        }
                        if (!lvis[lk]) {
                            lvis[lk] = 1;
                            stack.push(lk);
                        }
                    }
                }
                if (closed && compSize < totalTraces) return false;
            }
            return true;
        };

        const sols: Uint8Array[] = [];
        const enumBT = (lm: Uint8Array): void => {
            let pick = -1;
            let bestP = 99;
            for (let k = 0; k < kLen; k++) {
                const p = POPCOUNT[lm[k]];
                if (p > 1 && p < bestP) {
                    bestP = p;
                    pick = k;
                    if (p === 2) break;
                }
            }
            if (pick === -1) {
                sols.push(lm);
                return;
            }
            const m = lm[pick];
            for (let bit = 0; bit < 6; bit++) {
                if ((m & (1 << bit)) === 0) continue;
                const next = lm.slice();
                next[pick] = 1 << bit;
                if (propLocal(next)) enumBT(next);
            }
        };

        if (propLocal(initMasks)) enumBT(initMasks);

        const portByKey = new Map(ports.map(([k, d, gp]) => [`${k},${d}`, gp]));
        const pairingMap = new Map<string, PairingOption>();

        for (const lm of sols) {
            const pairs: [number, number][] = [];
            const seenP = new Set<number>();
            for (const [sk, sdir, sgp] of ports) {
                if (seenP.has(sgp)) continue;
                seenP.add(sgp);
                let cur = sk;
                let fromDir = sdir;
                while (true) {
                    const outDir = REQUIRED_DIRS[lm[cur]] ^ fromDir;
                    const step = NEIGHBORS.find((x) => x.dir === outDir)!;
                    const idx = cells[cur];
                    const r = Math.floor(idx / cols);
                    const c = idx % cols;
                    const lk = localIdx.get((r + step.dr) * cols + (c + step.dc));
                    if (lk === undefined) {
                        const egp = portByKey.get(`${cur},${outDir}`)!;
                        seenP.add(egp);
                        pairs.push([sgp, egp]);
                        break;
                    }
                    cur = lk;
                    fromDir = step.opp;
                }
            }
            pairs.sort((a, b) => Math.min(a[0], a[1]) - Math.min(b[0], b[1]));
            const key = pairs.map((p) => (p[0] < p[1] ? `${p[0]}-${p[1]}` : `${p[1]}-${p[0]}`)).join(',');
            let entry = pairingMap.get(key);
            if (!entry) {
                entry = { pairs, sols: [] };
                pairingMap.set(key, entry);
            }
            entry.sols.push(lm);
        }

        compPairings.push([...pairingMap.values()]);
    }

    const totalPorts = globalPorts.length;
    const otherEnd = new Int32Array(totalPorts).fill(-1);
    for (let gp = 0; gp < totalPorts; gp++) {
        if (otherEnd[gp] !== -1) continue;
        const { cid, k, ni } = globalPorts[gp];
        let prev = comps[cid][k];
        let cur = ni;
        while (compOf[cur] === -1) {
            const dirs = REQUIRED_DIRS[masks[cur]];
            const r = Math.floor(cur / cols);
            const c = cur % cols;
            let nxt = -1;
            for (const { dr, dc, dir } of NEIGHBORS) {
                if ((dirs & dir) === 0) continue;
                const cand = (r + dr) * cols + (c + dc);
                if (cand !== prev) {
                    nxt = cand;
                    break;
                }
            }
            prev = cur;
            cur = nxt;
        }
        const pr = Math.floor(prev / cols);
        const pc = prev % cols;
        const cr = Math.floor(cur / cols);
        const cc = cur % cols;
        const enterDir = NEIGHBORS.find((x) => x.dr === pr - cr && x.dc === pc - cc)!.dir;
        const gp2 = portLookup.get(`${cur},${enterDir}`)!;
        otherEnd[gp] = gp2;
        otherEnd[gp2] = gp;
    }

    const totalEdges = totalPorts / 2;
    const usedComp = new Uint8Array(comps.length);
    const chosen = new Array<PairingOption>(comps.length);

    const canApply = (pairs: [number, number][], remEdges: number): boolean => {
        const overrides = new Map<number, number>();
        const getEnd = (x: number) => overrides.get(x) ?? otherEnd[x];
        let rem = remEdges;
        for (const [a, b] of pairs) {
            const ea = getEnd(a);
            const eb = getEnd(b);
            if (ea === b) {
                if (rem > 1) return false;
            } else {
                overrides.set(ea, eb);
                overrides.set(eb, ea);
            }
            rem--;
        }
        return true;
    };

    const solveComps = (remComps: number, remEdges: number): boolean => {
        if (remComps === 0) return true;
        let bestCid = -1;
        let bestValid: PairingOption[] | null = null;
        for (let cid = 0; cid < comps.length; cid++) {
            if (usedComp[cid]) continue;
            const valid: PairingOption[] = [];
            for (const p of compPairings[cid]) {
                if (canApply(p.pairs, remEdges)) valid.push(p);
            }
            if (valid.length === 0) return false;
            if (valid.length === 1) {
                bestCid = cid;
                bestValid = valid;
                break;
            }
            if (!bestValid || valid.length < bestValid.length) {
                bestCid = cid;
                bestValid = valid;
            }
        }

        usedComp[bestCid] = 1;
        for (const opt of bestValid!) {
            chosen[bestCid] = opt;
            const undo: [number, number, number, number][] = [];
            let rem = remEdges;
            for (const [a, b] of opt.pairs) {
                const ea = otherEnd[a];
                const eb = otherEnd[b];
                if (ea !== b) {
                    undo.push([ea, otherEnd[ea], eb, otherEnd[eb]]);
                    otherEnd[ea] = eb;
                    otherEnd[eb] = ea;
                }
                rem--;
            }
            if (solveComps(remComps - 1, rem)) return true;
            for (let i = undo.length - 1; i >= 0; i--) {
                const [ea, oa, eb, ob] = undo[i];
                otherEnd[ea] = oa;
                otherEnd[eb] = ob;
            }
        }
        usedComp[bestCid] = 0;
        return false;
    };

    if (!solveComps(comps.length, totalEdges)) {
        throw new Error('No single closed loop solution found');
    }

    for (let cid = 0; cid < comps.length; cid++) {
        const cells = comps[cid];
        const sol = chosen[cid].sols[0];
        for (let k = 0; k < cells.length; k++) {
            masks[cells[k]] = sol[k];
        }
    }
}
