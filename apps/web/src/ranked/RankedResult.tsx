import { useEffect, useState } from 'react';
import { ordinal, plural, t } from '../i18n/index.ts';
import { fetchProfile, type RankedPlayer } from './api.ts';
import { LevelCard } from './LevelCard.tsx';
import { rankedSecret } from './store.ts';

// A ranked game's end, in its end-of-game panel: the player's place, how their level moved, the level now. The room
// tells the ladder as the game ends; this asks the ladder a few times until that game shows as the player's last.

const TRIES = 8;
const EVERY_MS = 750;

export function RankedResult({ gameId }: { gameId?: string | undefined }) {
  const [player, setPlayer] = useState<RankedPlayer | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const secret = rankedSecret();
    if (!secret) {
      setFailed(true);
      return;
    }
    let live = true;
    let tries = 0;
    const ask = async () => {
      tries++;
      const r = await fetchProfile(secret);
      if (!live) return;
      const done = r.ok && r.value.last && (!gameId || r.value.last.id === gameId);
      if (r.ok && done) setPlayer(r.value);
      else if (tries < TRIES) setTimeout(() => void ask(), EVERY_MS);
      else setFailed(true);
    };
    void ask();
    return () => {
      live = false;
    };
  }, [gameId]);

  const last = player?.last;
  if (!player || !last) {
    return (
      <p className="ranked-result muted" role="status">
        {t(failed ? 'rankedResultLater' : 'rankedWaiting')}
      </p>
    );
  }
  const moved = last.before.calibrating ? 0 : last.after.tier - last.before.tier;
  return (
    <section className="ranked-result" aria-label={t('rankedResultTitle')}>
      <p className="ranked-result-head">
        <b>{t('rankedPlace', { place: ordinal(last.place), seats: last.seats })}</b>
        {/* While calibrating, the card below says so: no move to tell yet. */}
        {last.after.calibrating ? null : (
          <span className={moved > 0 ? 'up' : moved < 0 ? 'down' : 'muted'}>
            {moved > 0 ? plural('rankedUp', moved) : moved < 0 ? plural('rankedDown', -moved) : t('rankedSame')}
          </span>
        )}
      </p>
      <LevelCard level={player.level} games={player.games} />
    </section>
  );
}
