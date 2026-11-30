import { FEATS, lastFeat } from '@tamalou/path';
import { useEffect, useState } from 'react';
import { currentLocale, type Key, t } from '../i18n/index.ts';
import { syncFeats, usePathProgress } from './store.ts';

// The achievements (the owner's pick A on the 2026-11-29 canvas): medals, the last one won on top, «Tous / Obtenus /
// À faire», and each medal saying how it is won — nothing secret. ADR-0032.

/** Each medal's colour and drawing, by achievement id. */
export const FEAT_LOOK: Record<string, { color: string; icon: string }> = {
  firstCall: { color: '#b87a00', icon: 'M4 3h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4zM11 5.5v6h2v-6zm0 7.5v2h2v-2z' },
  steal: { color: '#2743f5', icon: 'M13 2 4 14h7l-1 8 9-12h-7z' },
  doubleQuick: { color: '#1f6f8b', icon: 'M8 3 3 12h4l-1 9 6-11H8l3-7zm8 0-5 9h4l-1 9 6-11h-4l3-7z' },
  spy: { color: '#11704b', icon: 'M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 10a3 3 0 1 1 0-6 3 3 0 0 1 0 6z' },
  zero: { color: '#7a3fc4', icon: 'M12 3a7 9 0 1 0 0 18 7 9 0 0 0 0-18zm0 3a4 6 0 1 1 0 12 4 6 0 0 1 0-12z' },
  noPower: { color: '#8a5300', icon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z' },
  queen: { color: '#c2185b', icon: 'M7 4 3 8l4 4V9h10V7H7zM17 12v3H7v2h10v3l4-4z' },
  scholar: {
    color: '#11704b',
    icon: 'M12 5 1 10l11 5 9-4.1V17h2v-7zM5 13.2V17c0 1.7 3.1 3 7 3s7-1.3 7-3v-3.8l-7 3.2z',
  },
  daily: {
    color: '#2743f5',
    icon: 'M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zM5 9h14v11H5z',
  },
  week: { color: '#b5361a', icon: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-6 6-6 9-1-1-2-2-2-4-2 2-3 4-3 7 0 4 4 7 9 7z' },
  grandSlam: {
    color: '#b87a00',
    icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z',
  },
  cafe: {
    color: '#7a1f3d',
    icon: 'M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zm13 1h1.5a2.5 2.5 0 0 1 0 5H17zM3 20h16v2H3z',
  },
  boss: { color: '#13151b', icon: 'M3 18h18l-2-10-5 4-2-7-2 7-5-4z' },
};

export const featName = (id: string) => t(`feat_${id}` as Key);
export const featHow = (id: string) => t(`featHow_${id}` as Key);

export function Medal({ id, won, size = 'md' }: { id: string; won: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const look = FEAT_LOOK[id];
  return (
    <span
      className={`medal medal-${size}${won ? ' won' : ''}`}
      style={won && look ? { background: look.color } : undefined}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={look?.icon ?? ''} />
      </svg>
    </span>
  );
}

/** «Nouveau succès»: the achievements a game just gave. */
export function FeatChips({ ids, dark = false }: { ids: readonly string[]; dark?: boolean }) {
  if (!ids.length) return null;
  return (
    <ul className={`feat-chips${dark ? ' dark' : ''}`} aria-label={t('featNew')}>
      {ids.map((id) => (
        <li key={id}>
          <Medal id={id} won size="sm" />
          <span>{t('featNewLine', { name: featName(id) })}</span>
        </li>
      ))}
    </ul>
  );
}

type Filter = 'all' | 'won' | 'todo';
const FILTER_KEY: Record<Filter, Key> = { all: 'featsAll', won: 'featsWon', todo: 'featsTodo' };

/** «Le 29 novembre». */
function dayText(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Intl.DateTimeFormat(currentLocale(), { day: 'numeric', month: 'long' }).format(
    new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1),
  );
}

export function FeatsScreen({ onClose }: { onClose: () => void }) {
  const p = usePathProgress();
  const [filter, setFilter] = useState<Filter>('all');
  // What the device already gives (lessons passed since, a streak) is counted when the medals are looked at.
  useEffect(() => {
    syncFeats();
  }, []);
  const won = FEATS.filter((f) => f.id in p.feats).length;
  const last = lastFeat(p);
  const shown = FEATS.filter((f) =>
    filter === 'all' ? true : filter === 'won' ? f.id in p.feats : !(f.id in p.feats),
  );
  return (
    <section className="feats" aria-labelledby="feats-title">
      <div className="panel-head">
        <h2 id="feats-title" className="field-title">
          {t('featsTitle')}
        </h2>
        <span className="feats-count">{t('featsCount', { n: won, max: FEATS.length })}</span>
        <button type="button" className="ghost" onClick={onClose}>
          {t('close')}
        </button>
      </div>
      {last ? (
        <div className="feats-last">
          <Medal id={last.id} won size="lg" />
          <span>
            <small>{t('featsLast', { day: dayText(last.day) })}</small>
            <b>{featName(last.id)}</b>
            <span className="muted">{featHow(last.id)}</span>
          </span>
        </div>
      ) : (
        <p className="muted feats-none">{t('featsNone')}</p>
      )}
      <div className="segmented feats-filter">
        {(Object.keys(FILTER_KEY) as Filter[]).map((f) => (
          <label key={f} className={filter === f ? 'on' : ''}>
            <input type="radio" name="feats-filter" checked={filter === f} onChange={() => setFilter(f)} />
            {t(FILTER_KEY[f])}
          </label>
        ))}
      </div>
      <ul className="feats-grid">
        {shown.map((f) => {
          const day = p.feats[f.id];
          return (
            <li key={f.id} className={day ? 'won' : ''}>
              <Medal id={f.id} won={Boolean(day)} />
              <b>{featName(f.id)}</b>
              <small>{featHow(f.id)}</small>
              <span className="sr-only">{day ? t('featWonOn', { day: dayText(day) }) : t('featsTodo')}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
