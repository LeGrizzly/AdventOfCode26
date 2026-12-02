export type Answer = string | number | bigint | undefined;

export type PartNumber = 1 | 2;

export interface DayPartModule {
    solve: (rawInput: string) => Answer | Promise<Answer>;
}

export interface PartExecutionResult {
    part: PartNumber;
    implemented: boolean;
    answer: Answer;
    durationMs: number;
    error?: string;
}

export interface DayRunSummary {
    day: number;
    dirName: string;
    parts: Partial<Record<PartNumber, PartExecutionResult>>;
    totalDurationMs: number;
    hasError: boolean;
}

export interface CliOptions {
    day?: number;
    part?: PartNumber;
    example: boolean;
    all: boolean;
    updateReadme: boolean;
    help: boolean;
}

export interface FetchInputOptions {
    force?: boolean;
}

export interface RunOptions {
    part?: PartNumber;
    example?: boolean;
}
