// The ranked mode (ADR-0029, docs/plans/ranking.md), the part the browser may load: the player's identity, the names
// strangers see, the levels, the ranked rules and the calls' names. The ladder's storage, its API and OpenSkill live
// behind `@tamalou/ranking/server`, for the Worker only (openskill brings a hundred small packages with it).
export * from './identity.ts';
export * from './levels.ts';
export * from './names.ts';
export * from './ops.ts';
export * from './places.ts';
export * from './rules.ts';
export * from './table.ts';
