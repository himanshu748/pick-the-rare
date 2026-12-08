import { SAMPLE_REVEAL_LABEL, sampleRarest, sampleReveal } from '../shared/sampleReveal';

const letters = ['A', 'B', 'C', 'D'] as const;

export function SampleReveal({ onClose }: { onClose: () => void }) {
  const { question, answers, shares, yourPick } = sampleReveal;
  const rarest = sampleRarest(shares);
  const max = Math.max(...shares);
  return <section className="splash-card sample-reveal" aria-label={`Sample reveal. ${SAMPLE_REVEAL_LABEL}.`}>
    <p className="sample-label">{SAMPLE_REVEAL_LABEL}</p>
    <h1>{question}</h1>
    <div className="choices sample-choices" aria-hidden="true">{answers.map((a, i) =>
      <div key={i} className={i === yourPick ? 'sample-choice is-picked' : 'sample-choice'}><span>{letters[i]}</span>{a}</div>)}
    </div>
    <div role="table" aria-label="Example distribution">
      {shares.map((pct, i) => {
        const isRarest = rarest.includes(i);
        return <div className={isRarest ? 'result is-rarest' : 'result'} key={i} role="row">
          <span className="result-label" role="cell">
            {letters[i]} · {answers[i]}
            {isRarest && <b className="rarest-badge">RAREST</b>}
            {i === yourPick && <b className="you">YOU</b>}
          </span>
          <meter role="cell" min={0} max={max} value={pct} aria-label={`${letters[i]}: ${pct}% (example)`} />
          <b className="result-count" role="cell">{pct}%</b>
        </div>;
      })}
    </div>
    <p className="small">This is how a round looks after midnight UTC. Real results appear on each day’s post once voting closes.</p>
    <div className="cta"><button className="ghost" onClick={onClose}>Back to today’s question</button></div>
  </section>;
}
