export interface ForestGrid {
    readonly rows: number;
    readonly cols: number;
    readonly cells: Uint8Array;
    readonly rowTrees: readonly (readonly number[])[];
}

const TREE_CHAR_CODE = 35; // '#'
const GROUND_CHAR_CODE = 46; // '.'

export function parseInput(rawInput: string): ForestGrid {
    const trimmed = rawInput.replace(/\r\n/g, '\n').replace(/^\n+|\n+$/g, '');
    if (trimmed.trim().length === 0) {
        throw new Error('Forest map must not be empty.');
    }

    const lines = trimmed.split('\n');
    const rows = lines.length;
    const cols = lines[0].length;
    if (cols === 0) {
        throw new Error('Forest map rows must not be empty.');
    }

    const cells = new Uint8Array(rows * cols);
    const rowTrees: number[][] = Array.from({ length: rows }, () => []);

    for (let r = 0; r < rows; r++) {
        const line = lines[r];
        if (line.length !== cols) {
            throw new Error(
                `Inconsistent row length at row ${r}: expected ${cols}, got ${line.length}.`,
            );
        }

        const rowOffset = r * cols;
        const trees = rowTrees[r];
        for (let c = 0; c < cols; c++) {
            const code = line.charCodeAt(c);
            if (code === TREE_CHAR_CODE) {
                cells[rowOffset + c] = 1;
                trees.push(c);
            } else if (code !== GROUND_CHAR_CODE) {
                throw new Error(`Invalid forest character "${line[c]}" at row ${r}, col ${c}.`);
            }
        }
    }

    return { rows, cols, cells, rowTrees };
}

export function countAlignedSquares(forest: ForestGrid): number {
    const { rows, cols, cells, rowTrees } = forest;
    if (rows < 2 || cols < 2) {
        return 0;
    }

    let count = 0;
    for (let r1 = 0; r1 < rows - 1; r1++) {
        const trees = rowTrees[r1];
        const treeCount = trees.length;
        if (treeCount < 2) continue;

        const maxDistance = rows - 1 - r1;
        for (let i = 0; i < treeCount - 1; i++) {
            const c1 = trees[i];
            for (let j = i + 1; j < treeCount; j++) {
                const d = trees[j] - c1;
                if (d > maxDistance) break;

                const bottomOffset = (r1 + d) * cols;
                if (cells[bottomOffset + c1] === 1 && cells[bottomOffset + c1 + d] === 1) {
                    count++;
                }
            }
        }
    }

    return count;
}

function firstGreaterIndex(sorted: readonly number[], target: number): number {
    let lo = 0;
    let hi = sorted.length;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (sorted[mid] <= target) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    return lo;
}

export function countAllSquares(forest: ForestGrid): number {
    const { rows, cols, cells, rowTrees } = forest;
    if (rows < 2 || cols < 2) {
        return 0;
    }

    let count = 0;
    for (let r0 = 0; r0 < rows - 1; r0++) {
        const trees0 = rowTrees[r0];
        const trees0Count = trees0.length;
        if (trees0Count === 0) continue;

        const r0Base = r0 * cols;
        for (let i0 = 0; i0 < trees0Count; i0++) {
            const c0 = trees0[i0];
            if (c0 >= cols - 1) break;

            const maxR1 = Math.min(rows - 2, r0 + c0);
            for (let r1 = r0; r1 <= maxR1; r1++) {
                const trees1 = rowTrees[r1];
                const trees1Count = trees1.length;
                if (trees1Count === 0) continue;

                const dr = r1 - r0;
                const c3 = c0 - dr;
                const maxDc = rows - 1 - r1;
                const startIdx = r1 === r0 ? i0 + 1 : firstGreaterIndex(trees1, c0);

                for (let j = startIdx; j < trees1Count; j++) {
                    const c1 = trees1[j];
                    const dc = c1 - c0;
                    if (dc > maxDc) break;

                    if (
                        cells[r0Base + dc * cols + c3] === 1 &&
                        cells[(r1 + dc) * cols + (c1 - dr)] === 1
                    ) {
                        count++;
                    }
                }
            }
        }
    }

    return count;
}
