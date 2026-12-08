import './index.css';
import { context, requestExpandedMode } from '@devvit/web/client';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { isArchivedRound } from '../shared/splashRound';
import { SampleReveal } from './sampleReveal';
import { TodayRound } from './todayRound';

type SplashData = { day?: string; dayNumber?: number; question?: string; tier?: number; playtest?: boolean };
const data = (context.postData ?? {}) as SplashData;
const archived = isArchivedRound(data.day, Date.now());

export function Splash() {
  // A deterministic motif per day keeps the feed tile visually distinct without
  // storing anything on the splash.
  const seed = data.day ? [...data.day].reduce((a, c) => a + c.charCodeAt(0), 0) : 0;
  const [sample, setSample] = useState(false);
  return <main className={`splash motif-${seed % 4}`}>
    <header><span className="mark" aria-hidden="true">◧</span><strong>Pick the Rare</strong>
      {data.dayNumber ? <span className="edition">DAY {data.dayNumber}</span> : null}
    </header>
    {sample ? <SampleReveal onClose={() => setSample(false)} /> : <section className="splash-card">
      <p className="eyebrow">ONE CHOICE. EVERY DAY.</p>
      <h1>{data.question ?? 'Think outside the crowd.'}</h1>
      <p>{archived ? 'Voting is closed. Open this round to see its result.' : 'Four answers. Pick the least popular. Find out after midnight UTC.'}</p>
      <div className="cta">
        {archived && <TodayRound />}
        <button className={archived ? 'ghost' : 'primary'} onClick={event => requestExpandedMode(event.nativeEvent, 'game')}>{archived ? 'Open past round' : 'Open the question'}</button>
      </div>
      {!archived && <p className="small">Inside: lock today’s pick, predict the #1 answer for a +5.00 bonus, and vote on next week’s community questions.</p>}
      {data.playtest ? <p className="small">Labeled playtest question</p> : null}
      <button className="link-button" onClick={() => setSample(true)}>See an example reveal</button>
    </section>}
  </main>;
}
createRoot(document.getElementById('root')!).render(<Splash />);
