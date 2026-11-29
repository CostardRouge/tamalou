import { saveToken } from '../connection/remote.ts';
import { rememberedName } from '../home/name.ts';
import { t } from '../i18n/index.ts';
import { rememberedAvatar } from '../profile/avatar.ts';
import { type Answer, playRanked } from './api.ts';
import { rankedSecret } from './store.ts';

// Starting a ranked game against bots (ADR-0029, R1): the ladder opens it, the server makes its room, and the seat's
// token is kept as any room's is, so the room screen takes the seat at once (and again after a reload).

export interface RankedStart {
  code: string;
  gameId: string;
}

export async function startRanked(): Promise<Answer<RankedStart>> {
  const secret = rankedSecret();
  if (!secret) return { ok: false, error: 'unknown' };
  const r = await playRanked(secret, {
    name: rememberedName() || t('homeNameDefault'),
    avatar: rememberedAvatar(),
    botNames: t('botNames').split(','),
  });
  if (!r.ok) return r;
  saveToken(r.value.code, r.value.token);
  return { ok: true, value: { code: r.value.code, gameId: r.value.gameId } };
}
