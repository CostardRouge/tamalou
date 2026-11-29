// The bots' fixed ratings (ADR-0029, `pnpm anchors`): each level plays many ranked-format games against the others, every bot seat
// rated by OpenSkill like a player, and the mean μ per level is printed, shifted so that medium sits at 25 (a new
// player's μ). Paste them into BOT_RATINGS (rating.ts) when a bot level changes.
//
//   pnpm anchors [--games 2000 --pool 12 --seed 1]

import { parseArgs } from 'node:util';
import { BOT_LEVELS, type BotLevel, playMatch } from '@tamalou/bots';
import { rulesOf } from '@tamalou/shared';
import { ordinal, rate, rating } from 'openskill';
import { placesOf } from '../places.ts';
import { RANKED_BOTS, RANKED_RULES } from '../rules.ts';

const { values } = parseArgs({
  options: {
    games: { type: 'string', default: '2000' },
    pool: { type: 'string', default: '12' },
    seed: { type: 'string', default: '1' },
  },
});

const rules = rulesOf(RANKED_RULES);
const pool = Number(values.pool);
const players = BOT_LEVELS.flatMap((level) => Array.from({ length: pool }, () => ({ level, r: rating() })));
let seed = Number(values.seed) >>> 0;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const started = performance.now();
let problems = 0;

for (let g = 0; g < Number(values.games); g++) {
  const table: typeof players = [];
  while (table.length < RANKED_BOTS + 1) {
    const p = players[Math.floor(random() * players.length)];
    if (p && !table.includes(p)) table.push(p);
  }
  const res = playMatch({ seed: Math.floor(random() * 2 ** 32), rules, levels: table.map((p) => p.level) });
  if (res.outcome !== 'finished') {
    problems++;
    continue;
  }
  const places = placesOf(
    res.state.players.map((p) => ({ id: p.id, total: p.total, away: false })),
    res.winners,
  );
  const after = rate(
    table.map((p) => [p.r]),
    { rank: res.state.players.map((p) => places.get(p.id) ?? RANKED_BOTS + 1) },
  );
  table.forEach((p, i) => {
    p.r = after[i]?.[0] ?? p.r;
  });
}

const mean = (level: BotLevel, f: (r: { mu: number; sigma: number }) => number) => {
  const mine = players.filter((p) => p.level === level);
  return mine.reduce((s, p) => s + f(p.r), 0) / mine.length;
};
const shift = 25 - mean('medium', (r) => r.mu);
console.log(
  `${values.games} games of ${RANKED_BOTS + 1}, ${pool} bots per level (${((performance.now() - started) / 1000).toFixed(1)} s)`,
);
for (const level of BOT_LEVELS) {
  console.log(
    `  ${level.padEnd(7)} mu ${(mean(level, (r) => r.mu) + shift).toFixed(2)}  sigma ${mean(level, (r) => r.sigma).toFixed(2)}  ordinal ${(mean(level, ordinal) + shift).toFixed(2)}`,
  );
}
if (problems) {
  console.log(`  ${problems} game(s) did not finish`);
  process.exitCode = 1;
}
