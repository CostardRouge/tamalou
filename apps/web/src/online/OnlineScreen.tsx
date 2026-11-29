import { useEffect, useMemo, useReducer, useState } from 'react';
import { RemoteConnection, RoomClient, type SocketFactory, savedToken } from '../connection/remote.ts';
import { GameScreen } from '../game/GameScreen.tsx';
import { focusOnMount } from '../game/Overlay.tsx';
import { MAX_SEATS } from '../home/modes.ts';
import { rememberedName, rememberName } from '../home/name.ts';
import { type Key, t } from '../i18n/index.ts';
import { rememberedAvatar } from '../profile/avatar.ts';
import { RankedResult } from '../ranked/RankedResult.tsx';
import { reportUsage, startGame } from '../usage.ts';
import { Lobby } from './Lobby.tsx';

// A room, from arriving to leaving: a name to sit down when this device has no seat there yet, then the lobby, the
// game, and back to the lobby when the game master replays. A lost connection shows a banner while the client
// reconnects on its own; a closed room says why and leads home.

interface Props {
  code: string;
  /** The name typed on the home screen (creating or joining from there). */
  name?: string;
  /** How a link brought this device here: its QR code or the link itself (usage statistics, ADR-0024). */
  via?: 'qr' | 'link';
  onExit: () => void;
  /** A ranked room (ADR-0029): the game the ladder opened, and another one after it. */
  ranked?: { gameId?: string | undefined; onAgain: () => void };
  /** Tests hand in fake sockets. */
  socket?: SocketFactory;
}

export function OnlineScreen({ code, name, via = 'link', onExit, ranked, socket }: Props) {
  const [joining, setJoining] = useState<{ name?: string; spectate?: boolean } | null>(() =>
    name || savedToken(code) ? (name ? { name } : {}) : null,
  );
  if (!joining) {
    return (
      <JoinForm
        code={code}
        onJoin={(j) => {
          if (j.name) reportUsage({ kind: 'roomJoined', via });
          setJoining(j);
        }}
        onExit={onExit}
      />
    );
  }
  return <Room code={code} joining={joining} onExit={onExit} ranked={ranked} socket={socket} />;
}

function Room({
  code,
  joining,
  onExit,
  ranked,
  socket,
}: {
  code: string;
  joining: { name?: string; spectate?: boolean };
  onExit: () => void;
  ranked?: Props['ranked'];
  socket?: SocketFactory | undefined;
}) {
  // One client for the screen's life, made in an effect: StrictMode's extra mount disposes its own before it opens.
  const [client, setClient] = useState<RoomClient | null>(null);
  const [, bump] = useReducer((x: number) => x + 1, 0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: one client per room code
  useEffect(() => {
    const c = new RoomClient({ code, ...joining, avatar: rememberedAvatar() }, socket);
    const off = c.subscribe(bump);
    setClient(c);
    return () => {
      off();
      c.dispose();
    };
  }, [code]);
  const conn = useMemo(() => (client ? new RemoteConnection(client) : null), [client]);
  // A game that starts here (ADR-0024): told once per game by the game master's device, ended by the same.
  const playing = client?.lobby?.phase === 'playing' && !!client.game;
  // biome-ignore lint/correctness/useExhaustiveDependencies: once per game, when it starts
  useEffect(() => {
    const lobby = client?.lobby;
    if (!playing || !lobby || !client) return;
    const humans = lobby.seats.filter((s) => s.kind === 'human').length;
    const bots = lobby.seats.filter((s) => s.kind === 'bot');
    startGame(
      {
        mode: 'online',
        players: lobby.seats.length,
        humans,
        bots: bots.length,
        level: bots[0]?.level ?? null,
        preset: lobby.rules.preset,
        rulesChanged: Object.keys(lobby.rules.overrides as object).length > 0,
      },
      client.isGameMaster,
    );
  }, [playing]);
  // A refusal shows for a few seconds.
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!client?.refused) return;
    const left = client.refused.at + 3000 - Date.now();
    if (left <= 0) return;
    const id = setTimeout(() => setNow(Date.now()), left);
    return () => clearTimeout(id);
  });

  if (!client || !conn) return null;

  const leave = () => {
    client.leave();
    onExit();
  };

  if (client.status === 'closed') {
    return (
      <main className="home center-screen">
        <h1>{t('onlineJoinTitle', { code })}</h1>
        <p className="notice">{t(`closed_${client.closedReason ?? 'notFound'}` as Key, { max: MAX_SEATS })}</p>
        <button type="button" className="btn btn-primary" onClick={onExit} ref={focusOnMount}>
          {t('actHome')}
        </button>
      </main>
    );
  }
  if (!client.lobby) {
    return (
      <main className="home center-screen">
        <p className="muted" aria-live="polite">
          {client.status === 'reconnecting' ? t('onlineReconnecting') : t('onlineConnecting')}
        </p>
        <button type="button" className="btn btn-secondary" onClick={onExit}>
          {t('actHome')}
        </button>
      </main>
    );
  }

  // A second tap on a draw already waiting for the window is harmless: no notice for it.
  const refused =
    client.refused && client.refused.at + 3000 > now && client.refused.error !== 'alreadyDrawing'
      ? client.refused
      : null;
  const banner =
    client.status === 'reconnecting' ? (
      <p className="banner" role="status">
        {t('onlineReconnecting')}
      </p>
    ) : refused?.about === 'action' ? (
      <p className="banner" role="status">
        {t(refused.error === 'staleTop' ? 'refused_staleTop' : 'refused_other')}
      </p>
    ) : client.seat === null ? (
      <p className="banner">{t('watching')}</p>
    ) : null;

  if (client.lobby.phase === 'lobby' || !client.game) {
    return (
      <>
        {client.status === 'reconnecting' ? banner : null}
        <Lobby client={client} onLeave={leave} />
      </>
    );
  }
  // A ranked game: its level at the end, and another ranked game rather than the game master's replay.
  const isRanked = client.lobby.ranked === true && client.seat !== null;
  return (
    <GameScreen
      key={client.lobby.phase === 'playing' ? 'game' : 'over'}
      conn={conn}
      banner={banner}
      onQuit={leave}
      {...(isRanked
        ? {
            ending: <RankedResult gameId={ranked?.gameId} />,
            ...(ranked ? { onReplay: ranked.onAgain, replayLabel: t('rankedAgain') } : {}),
          }
        : { onReplay: client.isGameMaster ? () => client.send({ t: 'replay' }) : undefined })}
    />
  );
}

function JoinForm({
  code,
  onJoin,
  onExit,
}: {
  code: string;
  onJoin: (j: { name?: string; spectate?: boolean }) => void;
  onExit: () => void;
}) {
  const [name, setName] = useState(rememberedName);
  return (
    <main className="home">
      <div className="brand">
        <h1>{t('appName')}</h1>
        <p className="tagline">{t('onlineJoinTitle', { code })}</p>
      </div>
      <form
        className="setup"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          rememberName(name);
          onJoin({ name: name.trim() });
        }}
      >
        <p className="muted">{t('onlineJoinHint')}</p>
        <label className="field">
          <span>{t('homeName')}</span>
          <input value={name} maxLength={20} autoComplete="nickname" onChange={(e) => setName(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary btn-big" disabled={!name.trim()}>
          {t('onlineJoin')}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => onJoin({ spectate: true })}>
          {t('onlineWatch')}
        </button>
        <button type="button" className="ghost" onClick={onExit}>
          ← {t('actHome')}
        </button>
      </form>
    </main>
  );
}
