// @vitest-environment jsdom
import { guideOf, isDone, LESSONS, playAuto, solution, startLesson, stepOf, submit } from '@tamalou/lessons';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FakeClock } from '../../../packages/room/test/clock.ts';
import { HomeScreen } from '../src/home/HomeScreen.tsx';
import { en } from '../src/i18n/en.ts';
import { fr } from '../src/i18n/fr.ts';
import { setLang } from '../src/i18n/index.ts';
import { LessonConnection } from '../src/lessons/connection.ts';
import {
  doneCount,
  isLessonDone,
  lessonProgress,
  markLessonDone,
  markLessonsOffered,
  nextLesson,
  resetLessonProgressCache,
} from '../src/lessons/progress.ts';
import { lessonFiche, lessonSay, lessonSub, lessonTitle, sayKey } from '../src/lessons/words.ts';
import { reloadHistory } from '../src/profile/history.ts';
import { openTab } from './launch.ts';

afterEach(cleanup);
beforeEach(() => {
  localStorage.clear();
  resetLessonProgressCache();
  reloadHistory();
});

const who = { you: 'Moi', malo: 'Malo', avatar: null };

describe('the lessons’ words', () => {
  it.each(['fr', 'en', 'es', 'it', 'pt', 'de', 'ja', 'zh-Hans', 'zh-Hant'] as const)(
    'fill every sentence of every lesson in %s, with no value left out',
    async (lang) => {
      await setLang(lang, false);
      for (const lesson of LESSONS) {
        let { run } = startLesson(lesson, who);
        const said: string[] = [lessonTitle(lesson.id), lessonSub(lesson)];
        const fiche = lessonFiche(lesson);
        said.push(fiche.rule, fiche.tip);
        while (!isDone(run)) {
          const g = guideOf(run);
          if (g) said.push(lessonSay(lesson.id, g.say, g.params));
          const step = stepOf(run);
          if (step && step.who === 'you') {
            said.push(lessonSay(lesson.id, step.wrong ?? 'wrong', g?.params ?? {}));
            // Every key a step names exists in both languages (French is the source; English is typed against it).
            expect(sayKey(lesson.id, step.say) in en).toBe(true);
          }
          const a = solution(run);
          const r = a ? submit(run, a) : playAuto(run);
          if (!r.ok) throw new Error(`${lesson.id}: refused`);
          run = r.run;
        }
        for (const s of said) expect(s, `${lesson.id}: ${s}`).not.toMatch(/\{\w+\}/);
      }
      await setLang('fr', false);
    },
  );

  it('name the powers and the points from the rules', () => {
    const peekOwn = LESSONS[0];
    if (!peekOwn) throw new Error('no lesson');
    expect(lessonSub(peekOwn)).toBe('Pouvoir : 7 ou 8');
    expect(lessonFiche(peekOwn).rule).toContain('7 ou 8');
    const call = LESSONS.find((l) => l.id === 'call');
    if (!call) throw new Error('no call');
    // The red King's 0 and the failed call's 10 points, both read from the default rules.
    expect(lessonFiche(call).tip).toContain('0 point');
    expect(lessonFiche(call).rule).toContain('10 points');
    expect(Object.keys(fr).filter((k) => k.startsWith('lessonTitle_'))).toHaveLength(LESSONS.length);
  });
});

describe('the progress kept on the device', () => {
  it('remembers the lessons passed and which one comes next', () => {
    expect(nextLesson()).toBe('peekOwn');
    markLessonDone('peekOwn', new Date('2026-11-29T10:00:00Z'));
    markLessonDone('blindSwap');
    expect(isLessonDone('peekOwn')).toBe(true);
    expect(nextLesson()).toBe('peekOther');
    expect(doneCount()).toBe(2);
    markLessonsOffered();
    resetLessonProgressCache();
    expect(lessonProgress().done.peekOwn).toBe('2026-11-29');
    expect(lessonProgress().offered).toBe(true);
    for (const l of LESSONS) markLessonDone(l.id);
    expect(nextLesson()).toBeNull();
  });

  it('reads damaged storage as nothing passed, and keeps ids it does not know', () => {
    localStorage.setItem('tamalou-lessons', '{"done":{"peekOwn":"hier","future":"2027-01-01"},"offered":"yes"}');
    resetLessonProgressCache();
    expect(lessonProgress()).toEqual({ done: { future: '2027-01-01' }, offered: false });
    localStorage.setItem('tamalou-lessons', 'not json');
    resetLessonProgressCache();
    expect(lessonProgress()).toEqual({ done: {}, offered: false });
  });
});

describe('a lesson on the table', () => {
  it('plays Malo after a pause, once the screen is done showing', () => {
    const clock = new FakeClock();
    const lesson = LESSONS.find((l) => l.id === 'quickOwn');
    if (!lesson) throw new Error('quickOwn');
    const conn = new LessonConnection(lesson, who, clock);
    let changes = 0;
    conn.subscribe(() => changes++);
    // A move the lesson does not want is refused and says why; nothing reaches the table.
    const before = conn.view();
    expect(conn.send({ type: 'draw', by: 'you', from: 'deck' }).ok).toBe(false);
    expect(conn.guide().refused?.say).toBe('wrong');
    expect(conn.view()).toBe(before);
    for (const a of [
      { type: 'ready', by: 'you' },
      { type: 'draw', by: 'you', from: 'deck' },
      { type: 'discardDrawn', by: 'you' },
    ] as const) {
      expect(conn.send(a).ok).toBe(true);
    }
    expect(conn.guide().refused).toBeNull();
    // The screen still flies the card: Malo waits for it.
    conn.setShowing(true);
    clock.advance(5000);
    expect(conn.view().current).toBe('malo');
    expect(conn.view().step).toBe('draw');
    conn.setShowing(false);
    clock.advance(900);
    expect(conn.view().step).toBe('place');
    clock.advance(900);
    expect(conn.view().quickDiscardOpen).toBe(true);
    expect(conn.guide().guide?.say).toBe('quick');
    const top = conn.view().discardTop;
    expect(
      conn.send({ type: 'quickDiscard', by: 'you', target: { player: 'you', slot: 2 }, expectTop: top?.id ?? -1 }).ok,
    ).toBe(true);
    expect(conn.guide().done).toBe(true);
    expect(conn.events().some((e) => e.type === 'quickDiscard')).toBe(true);
    // Only what the learner may see: Malo's drawn card never reaches the log.
    expect(conn.events().some((e) => 'to' in e && e.to === 'malo')).toBe(false);
    expect(changes).toBeGreaterThan(0);
    conn.dispose();
    expect(clock.pending()).toBe(0);
  });
});

describe('the launch screen', () => {
  it('offers the lessons on top of a new player’s hand, and lists them on «Progrès»', () => {
    const opened: string[] = [];
    render(<HomeScreen onPlay={() => {}} onLesson={(id) => opened.push(id)} />);
    expect(screen.getByRole('heading', { name: 'Nouveau à Tamalou ?' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
    expect(opened).toEqual(['peekOwn']);
    expect(lessonProgress().offered).toBe(true);
    openTab('Progrès');
    fireEvent.click(screen.getByRole('button', { name: /^Les huit leçons/ }));
    expect(screen.getByText('Commencer : Regarder une de tes cartes')).toBeTruthy();
    fireEvent.click(screen.getByText('La défausse ratée'));
    expect(opened).toEqual(['peekOwn', 'quickMiss']);
  });

  it('carries on from the next lesson not passed', () => {
    markLessonDone('peekOwn');
    render(<HomeScreen onPlay={() => {}} onLesson={() => {}} lessons />);
    expect(screen.queryByText('Nouveau à Tamalou ?')).toBeNull();
    expect(screen.getByRole('tab', { name: 'Progrès', selected: true })).toBeTruthy();
    expect(screen.getByText('Continuer : Regarder la carte d’un autre')).toBeTruthy();
    expect(screen.getByLabelText('Réussie')).toBeTruthy();
  });
});
