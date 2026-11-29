import { CALIBRATION_GAMES, LEVEL_RANKS, type Level } from '@tamalou/ranking';
import type { Card } from '@tamalou/shared';
import { CardView } from '../cards/CardView.tsx';
import { plural, rankName, t } from '../i18n/index.ts';

// The level (the owner's pick A on the 2026-11-27 canvas, ADR-0029): the card of the level, drawn by the card theme,
// its name and how far towards the next one. While calibrating, a card face down and the games still to play.

const levelCard = (tier: number): Card => ({ id: -3, rank: LEVEL_RANKS[tier] ?? '2', suit: 'H', deck: 0 });

export function LevelCard({ level, games }: { level: Level; games: number }) {
  if (level.calibrating) {
    return (
      <div className="ranked-level">
        <CardView card={null} label="" size="md" />
        <span className="ranked-words">
          <b>{t('rankedCalibrating')}</b>
          <small className="muted">{plural('rankedCalibratingText', games, { total: CALIBRATION_GAMES })}</small>
          <span className="ranked-bar" aria-hidden="true">
            <i style={{ width: `${(Math.min(games, CALIBRATION_GAMES) / CALIBRATION_GAMES) * 100}%` }} />
          </span>
        </span>
      </div>
    );
  }
  const card = levelCard(level.tier);
  const next = LEVEL_RANKS[level.tier + 1];
  return (
    <div className="ranked-level">
      <CardView card={card} label={rankName(card)} size="md" />
      <span className="ranked-words">
        <b>{t('rankedLevel', { rank: rankName(card) })}</b>
        <small className="muted">{next ? t('rankedNext', { rank: rankName({ rank: next }) }) : t('rankedTop')}</small>
        <span className="ranked-bar" aria-hidden="true">
          <i style={{ width: `${Math.round(level.progress * 100)}%` }} />
        </span>
      </span>
    </div>
  );
}
