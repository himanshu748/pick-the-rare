import './index.css';
import { context, requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
import { isArchivedRound } from '../shared/splashRound';
import { TodayRound } from './todayRound';

type SplashData = { day?: string; dayNumber?: number; question?: string; tier?: number; playtest?: boolean };
const data = (context.postData ?? {}) as SplashData;
const archived = isArchivedRound(data.day, Date.now());

export function Splash() {
  // A deterministic motif per day keeps the feed tile visually distinct without
  // storing anything on the splash.
  const seed = data.day ? [...data.day].reduce((a, c) => a + c.charCodeAt(0), 0) : 0;
  return <main className={`splash motif-${seed % 4}`}>
    <header><span className="mark" aria-hidden="true">◧</span><strong>Pick the Rare</strong>
      {data.dayNumber ? <span className="edition">DAY {data.dayNumber}</span> : null}
    </header>
    <p className="eyebrow">ONE CHOICE. EVERY DAY.</p>
    <h1>{data.question ?? 'Think outside the crowd.'}</h1>
    <p>{archived ? 'Voting is closed. Open this round to see its result.' : 'Four answers. Pick the least popular. Find out after midnight UTC.'}</p>
    <div className="cta">
      {archived && <TodayRound />}
      <button className={archived ? 'ghost' : 'primary'} onClick={event => requestExpandedMode(event.nativeEvent, 'game')}>{archived ? 'Open past round' : 'Open the question'}</button>
      {!archived && <span className="ghosthand" aria-hidden="true">👆</span>}
    </div>
    {!archived && <p className="small">Inside: play today and suggest future questions for review.</p>}
    {data.playtest ? <p className="small">Labeled playtest question</p> : null}
  </main>;
}
createRoot(document.getElementById('root')!).render(<Splash />);
