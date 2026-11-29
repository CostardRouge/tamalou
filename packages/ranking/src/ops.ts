// The ranked profile's calls (api.ts answers them): here alone so the browser can name them without loading the server.
export const LADDER_OPS = ['create', 'me', 'rename', 'data', 'delete', 'play', 'board'] as const;
export type LadderOp = (typeof LADDER_OPS)[number];
