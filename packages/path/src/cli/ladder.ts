// The path's difficulty, measured (ADR-0032): a reference bot plays each step's table, and how often it wins says
// whether the steps grow harder. Within a chapter, a step should not be easier than the one before it.
//
//   pnpm path                               # medium as the player, 300 games a step
//   pnpm path --as hard --games 500
//
// Exit code 1 if a game crashed, stalled or got stuck.

import { parseArgs } from 'node:util';
import { BOT_LEVELS, type BotLevel, playMatch } from '@tamalou/bots';
import { rulesOf } from '@tamalou/shared';
import { STEPS } from '../steps.ts';

const { values } = parseArgs({
  options: {
    as: { type: 'string', default: 'medium' },
    games: { type: 'string', default: '300' },
    seed: { type: 'string', default: '7000' },
  },
});

if (!(BOT_LEVELS as readonly string[]).includes(values.as)) throw new Error(`unknown level ${values.as}`);
const me = values.as as BotLevel;
const games = Number(values.games);
let broken = 0;
for (const [i, step] of STEPS.entries()) {
  let wins = 0;
  for (let g = 0; g < games; g++) {
    const match = playMatch({
      seed: Number(values.seed) + g * 13,
      rules: rulesOf(step.rules),
      levels: [me, ...step.bots.map((b) => b.level)],
    });
    if (match.outcome !== 'finished') broken++;
    if (match.winners.includes('s0')) wins++;
  }
  const bots = step.bots.map((b) => b.level).join('+');
  console.log(
    `${String(i + 1).padStart(2)} ${step.id.padEnd(12)} ch${step.chapter} ${bots.padEnd(18)} ${((100 * wins) / games).toFixed(0).padStart(3)} %`,
  );
}
if (broken) {
  console.error(`${broken} games did not finish`);
  process.exit(1);
}
