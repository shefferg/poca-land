import { useEffect, useRef, useState } from 'react';
import { GROUPS } from '../data.js';
import { LIVE_CARDS } from '../live.js';
import { cardImage } from '../images.js';
import { shuffle } from '../store.js';
import { Result, ExitButton } from './Common.jsx';

// "Who's in the photo?": a card spins in, pick the person's name. Each person once per game.
const PEOPLE = (() => {
  const by = {};
  LIVE_CARDS.filter((c) => !c.kind && !c.clip).forEach((c) => { (by[c.mkey] = by[c.mkey] || []).push(c); });
  return Object.values(by).map((cards) => ({ mkey: cards[0].mkey, gid: cards[0].gid, name: cards[0].member, group: cards[0].gid === 'solo' ? 'סולו' : cards[0].group, cards }));
})();
export const PHOTO_GAME_READY = PEOPLE.length >= 4;
const ROUNDS = Math.min(10, PEOPLE.length);

function makeRound(used) {
  const q = shuffle(PEOPLE.filter((p) => !used.has(p.mkey)))[0];
  used.add(q.mkey);
  const card = q.cards[Math.floor(Math.random() * q.cards.length)];
  const g = GROUPS.find((x) => x.id === q.gid);
  // Wrong answers: people from the same band first (harder), then others
  const same = shuffle(g.m.filter((n) => n !== q.name)).map((n) => ({ name: n, group: q.group }));
  const others = shuffle(PEOPLE.filter((p) => p.mkey !== q.mkey && p.gid !== q.gid)).map((p) => ({ name: p.name, group: p.group }));
  const wrong = same.concat(others).slice(0, 3);
  return { ...q, img: cardImage(card.id)?.url, rc: card.rc, opts: shuffle([{ name: q.name, group: q.group }, ...wrong]) };
}

export function PhotoWho({ mult, award, track, onExit, onAgain }) {
  const used = useRef(new Set());
  const [q, setQ] = useState(() => makeRound(used.current));
  const [round, setRound] = useState(1);
  const [picked, setPicked] = useState(null);
  const [st, setSt] = useState({ score: 0, correct: 0, streak: 0, gain: 0 });
  const [res, setRes] = useState(null);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const answer = (o) => {
    if (picked !== null) return;
    const ok = o.name === q.name, streak = ok ? st.streak + 1 : 0;
    const gain = ok ? 10 + (streak >= 3 ? 5 : 0) : 0;
    const ns = { score: st.score + gain, correct: st.correct + (ok ? 1 : 0), streak, gain };
    setSt(ns); setPicked(o.name);
    timer.current = setTimeout(() => {
      if (round >= ROUNDS) { setRes({ ...award('photo', ns.score), ...ns }); track('games'); }
      else { setQ(makeRound(used.current)); setRound(round + 1); setPicked(null); }
    }, 1300);
  };
  const answered = picked !== null;
  return (
    <div className="wrap"><div className="play game-play photo-play">
      <div className="bar">
        <ExitButton onExit={onExit} />
        <div style={{ display: 'flex', gap: 8 }}>
          {st.streak >= 2 && <span className="stat" style={{ color: 'var(--pink2)' }}>🔥 {st.streak}</span>}
          <span className="stat">{round}/{ROUNDS}</span>
          <span className="stat" style={{ color: 'var(--gold)', fontWeight: 700 }}>{st.score} נק׳</span>
        </div>
      </div>
      <div className="photo-stage">
        <div key={q.mkey} className={`photo-card ${answered ? (picked === q.name ? 'ok' : 'bad') : ''}`} style={{ borderColor: q.rc }}>
          {q.img && <img src={q.img} alt="" />}
          <span className="photo-shine" />
          {answered && <div className="photo-name"><b>{q.name}</b><span>{q.group}</span></div>}
        </div>
        <div className="photo-q">מי בתמונה? 📸</div>
      </div>
      <div className="opts">
        {q.opts.map((o) => {
          const cls = answered ? (o.name === q.name ? 'right' : o.name === picked ? 'wrong' : 'faded') : '';
          return <button key={o.name + o.group} className={`opt ${cls}`} style={{ justifyContent: 'center', fontWeight: 700 }} onClick={() => answer(o)}>{o.name} <small className="note">· {o.group}</small></button>;
        })}
      </div>
      {res && <Result title={res.correct === ROUNDS ? 'זיהוי מושלם! 👑' : 'משחק יפה!'} pts={res.pts}
        lines={`${res.correct} מתוך ${ROUNDS} זיהויים\nניקוד ${res.score} × ${Math.round(res.m * 100)}%`}
        againLabel={`שחק שוב (${Math.round(mult('photo') * 100)}%)`} onAgain={onAgain} onExit={onExit} />}
    </div></div>
  );
}
