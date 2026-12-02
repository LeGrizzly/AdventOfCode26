import { AdventOfCode } from '../src/AdventOfCode.ts';
import { updateReadmeFile } from '../src/readmeUpdater.ts';

async function main(): Promise<void> {
    const aoc = new AdventOfCode();
    const days = await aoc.discoverDays();
    const updated = await updateReadmeFile(aoc.rootDir, days);
    if (updated) {
        console.log('README.md mis à jour.');
    } else {
        console.error('README.md introuvable ou marqueurs AOC:PROGRESS manquants.');
        Deno.exit(1);
    }
}

if (import.meta.main) {
    await main();
}
