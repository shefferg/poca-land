import { useEffect, useRef, useState } from 'react';
import { CAPSULE_COST, CLAW_COST, GACHA_TIERS, GACHA_ITEMS, GACHA_BANDS, LIGHTSTICKS } from '../shop.js';

const tierOf = (id) => GACHA_TIERS.find((t) => t.id === id);

/* ---------- Light stick drawing (original shapes) ---------- */
export function LightStick({ shape, color, size = 60, glow = true, label, handle = '#2A2638', accent }) {
  const gid = `ls-${shape}-${color.replace(/[^a-z0-9]/gi, '')}`; // one gradient per shape+color
  const heads = {
    heart: <path d="M30 40s-15-9-15-19c0-5 4-9 8.5-9 3 0 5 1.6 6.5 4 1.5-2.4 3.5-4 6.5-4 4.5 0 8.5 4 8.5 9 0 10-15 19-15 19z" />,
    star: <path d="M30 6l6 12.5 13.5 2-9.8 9.5 2.3 13.5L30 37l-12 6.5 2.3-13.5-9.8-9.5 13.5-2z" />,
    ball: <circle cx="30" cy="24" r="17" />,
    crown: <path d="M12 38l-3-22 11 9 10-15 10 15 11-9-3 22z" />,
    moon: <path d="M38 8a17 17 0 1 0 0 32 14 14 0 0 1 0-32z" />,
    diamond: <path d="M30 6l16 18-16 18-16-18z" />,
    cloud: <path d="M18 38a9 9 0 0 1-1-18 12 12 0 0 1 23-3 9 9 0 0 1 5 21z" />,
    bolt: <path d="M34 4L16 26h11l-4 18 19-24H31z" />
  };
  return (
    <svg width={size} height={size * 2} viewBox="0 0 60 120" className="ls-svg" style={glow ? { filter: `drop-shadow(0 0 8px ${color})` } : undefined} aria-hidden="true">
      <defs>
        <radialGradient id={gid} cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor={color} /><stop offset="1" stopColor={color} stopOpacity=".85" /></radialGradient>
      </defs>
      <rect x="26" y="44" width="8" height="10" rx="2" fill="#E8E5F2" />
      <rect x="24" y="52" width="12" height="62" rx="6" fill={handle} stroke="#4A4363" />
      <rect x="27" y="62" width="6" height="10" rx="3" fill={accent || color} opacity=".9" />
      <circle cx="30" cy="86" r="3" fill="#8A8AA3" />
      {label && <text x="30" y="104" textAnchor="middle" fontSize={label.length > 7 ? 4 : 5.5} fontWeight="800" fill={handle === '#151218' || handle === '#2A2638' ? (accent || color) : '#2A2638'} transform="rotate(-90 30 100)" style={{ letterSpacing: '.3px' }}>{label}</text>}
      <g fill={`url(#${gid})`} stroke="#fff" strokeOpacity=".6" strokeWidth="1.5">{heads[shape]}</g>
    </svg>
  );
}

/* ---------- Gacha capsule machine ---------- */
const DOME_CAPS = Array.from({ length: 18 }, (_, i) => {
  const a = (i * 137.5) * Math.PI / 180, r = 18 + (i % 6) * 12;
  const t = GACHA_TIERS[i % 7 === 0 ? 3 : i % 4 === 0 ? 2 : i % 3 === 0 ? 1 : 0];
  return { x: 130 + Math.cos(a) * r * 1.1, y: 128 + Math.sin(a) * r * 0.8 + 18, c: t.cap, rot: (i * 47) % 360 };
});

function Capsule({ colors, size = 44, open, className }) {
  return (
    <div className={`capsule ${open ? 'open' : ''} ${className || ''}`} style={{ width: size, height: size }}>
      <span className="cap-top" style={{ background: colors[0] }} />
      <span className="cap-bot" style={{ background: colors[1] }} />
      <span className="cap-shine" />
    </div>
  );
}

function GachaMachine({ game, onBuy, band, setBand }) {
  const [phase, setPhase] = useState('idle'); // idle → turning → dropped → opening → shown
  const [prize, setPrize] = useState(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const can = game.points >= CAPSULE_COST && (phase === 'idle' || phase === 'shown');

  const turn = () => {
    if (!can) return;
    const r = onBuy(band || null);
    if (!r) return;
    setPrize(r); setPhase('turning');
    later(() => setPhase('dropped'), 1300);
  };
  const open = () => {
    if (phase !== 'dropped') return;
    setPhase('opening');
    later(() => setPhase('shown'), 700);
  };
  const tier = prize && tierOf(prize.item.tier);

  return (
    <div className="machine-card">
      <div className="machine-title"><span>מכונת גאצ'ה</span><b>{CAPSULE_COST} נק׳ לכדור</b></div>
      <label className="band-pick">
        <span>הפתעות של</span>
        <select value={band} onChange={(e) => setBand(e.target.value)} disabled={phase === 'turning' || phase === 'dropped'}>
          <option value="">כל הלהקות (מעורב)</option>
          {GACHA_BANDS.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </label>
      <div className={`gacha ${phase === 'turning' ? 'shake' : ''}`}>
        <svg viewBox="0 0 260 400" className="gacha-svg" aria-hidden="true">
          <defs>
            <radialGradient id="glass" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".6" stopColor="#B9E6FF" stopOpacity=".12" /><stop offset="1" stopColor="#7FB2FF" stopOpacity=".25" /></radialGradient>
            <linearGradient id="body" x1="0" x2="1"><stop offset="0" stopColor="#FF3D8B" /><stop offset="1" stopColor="#E0207A" /></linearGradient>
            <clipPath id="domeclip"><circle cx="130" cy="135" r="98" /></clipPath>
          </defs>
          <rect x="90" y="22" width="80" height="18" rx="9" fill="#FF8FB5" />
          <circle cx="130" cy="135" r="102" fill="#1A1626" stroke="#FF8FB5" strokeWidth="6" />
          <g clipPath="url(#domeclip)" className="dome-caps">
            {DOME_CAPS.map((c, i) => (
              <g key={i} transform={`translate(${c.x} ${c.y}) rotate(${c.rot})`} className="dcap" style={{ animationDelay: `${(i % 5) * 0.07}s` }}>
                <path d="M-14 0a14 14 0 0 1 28 0z" fill={c.c[0]} /><path d="M-14 0a14 14 0 0 0 28 0z" fill={c.c[1]} />
                <ellipse cx="-5" cy="-6" rx="4" ry="2.5" fill="#fff" opacity=".7" />
              </g>
            ))}
          </g>
          <circle cx="130" cy="135" r="98" fill="url(#glass)" />
          <path d="M70 80a75 75 0 0 1 40-30" stroke="#fff" strokeOpacity=".6" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M40 228h180l-8 160H48z" fill="url(#body)" />
          <rect x="40" y="222" width="180" height="16" rx="6" fill="#FF8FB5" />
          <text x="130" y="262" textAnchor="middle" fill="#fff" fontWeight="800" fontSize="15" letterSpacing="2">POCA GACHA</text>
          <rect x="62" y="284" width="30" height="40" rx="6" fill="#B01560" />
          <rect x="73" y="290" width="8" height="22" rx="3" fill="#2A0A1A" />
          <text x="77" y="320" textAnchor="middle" fill="#FFD1E6" fontSize="9" fontWeight="700">50</text>
          <rect x="102" y="340" width="56" height="38" rx="10" fill="#2A0A1A" />
          <g className={`knob ${phase === 'turning' ? 'spin' : ''}`} style={{ transformOrigin: '180px 304px' }}>
            <circle cx="180" cy="304" r="24" fill="#FFF" stroke="#B01560" strokeWidth="4" />
            <rect x="174" y="284" width="12" height="40" rx="6" fill="#FF3D8B" />
          </g>
        </svg>
        {(phase === 'turning' || phase === 'dropped') && prize && (
          <button className={`drop-cap ${phase}`} onClick={open} aria-label="פתחי את הכדור" disabled={phase !== 'dropped'}>
            <Capsule colors={tier.cap} size={52} />
          </button>
        )}
      </div>
      <button className="btn pink big-btn" disabled={!can} onClick={turn}>
        {phase === 'dropped' ? 'לחצי על הכדור כדי לפתוח! 👆' : phase === 'turning' ? 'מסתובב…' : `סובבי את הידית · ${CAPSULE_COST} נק׳`}
      </button>
      {game.points < CAPSULE_COST && phase === 'idle' && <p className="note" style={{ textAlign: 'center' }}>חסרות {CAPSULE_COST - game.points} נקודות — שחקו במשחקים כדי לצבור.</p>}
      <div className="odds-mini">{GACHA_TIERS.map((t) => <span key={t.id}><i style={{ background: t.color }} />{t.label} {t.chance}%</span>)}</div>

      {(phase === 'opening' || phase === 'shown') && prize && (
        <div className="overlay prize-overlay" role="dialog" aria-modal="true" aria-label="ההפתעה שלך">
          <div className={`prize-stage ${phase}`}>
            <div className="rays" style={{ '--c': tier.color }} />
            <Capsule colors={tier.cap} size={120} open className="big-cap" />
            {phase === 'shown' && (
              <div className="prize-item">
                <div className="prize-emoji">{prize.item.emoji}</div>
                <div className="band-badge" style={{ background: prize.item.color }}>{prize.item.band}</div>
                <div className="tag" style={{ background: tier.color, color: '#0E0C16' }}>{tier.label}{prize.isNew ? ' · חדש!' : ` · ×${prize.count}`}</div>
                <h2>{prize.item.name}</h2>
                <p className="note">{prize.item.line}</p>
              </div>
            )}
          </div>
          {phase === 'shown' && (
            <div className="actions">
              <button className="btn pink" disabled={game.points < CAPSULE_COST} onClick={() => { setPhase('idle'); setTimeout(turn, 50); }}>עוד כדור · {CAPSULE_COST} נק׳</button>
              <button className="btn ghost" onClick={() => setPhase('idle')}>לאוסף</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- Claw machine ---------- */
const newPit = () => {
  const xs = [26, 40, 54, 67, 80, 92];
  return xs.map((x, i) => ({ key: Math.random(), x: x + (Math.random() * 4 - 2), ls: LIGHTSTICKS[Math.floor(Math.random() * LIGHTSTICKS.length)], tilt: Math.random() * 30 - 15, low: i % 2 }));
};

function ClawMachine({ game, onPay, onWin }) {
  const [x, setX] = useState(55); // claw position in %
  const [phase, setPhase] = useState('idle'); // idle → down → grab → up → carry → drop (win) / idle
  const [pit, setPit] = useState(newPit);
  const [held, setHeld] = useState(null); // index of the light stick in the claw
  const [msg, setMsg] = useState('');
  const [won, setWon] = useState(null);
  const hold = useRef(null);
  const timers = useRef([]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); clearInterval(hold.current); }, []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const busy = phase !== 'idle';

  const move = (d) => { if (!busy) setX((v) => Math.max(8, Math.min(92, v + d))); };
  const startHold = (d) => { move(d); clearInterval(hold.current); hold.current = setInterval(() => move(d), 40); };
  const stopHold = () => clearInterval(hold.current);
  useEffect(() => {
    const k = (e) => { if (e.key === 'ArrowLeft') move(-2); if (e.key === 'ArrowRight') move(2); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  const grab = () => {
    if (busy || !onPay()) return;
    setMsg('');
    // The nearest light stick, and how well the claw lines up with it
    let best = -1, dist = 99;
    pit.forEach((p, i) => { const d = Math.abs(p.x - x); if (d < dist) { dist = d; best = i; } });
    const chance = dist < 4 ? 0.62 : dist < 8 ? 0.35 : dist < 11 ? 0.12 : 0;
    const roll = Math.random();
    const outcome = roll < chance ? 'win' : roll < chance + (dist < 11 ? 0.3 : 0) ? 'slip' : 'miss';
    setPhase('down');
    later(() => { setPhase('grab'); if (outcome !== 'miss') setHeld(best); }, 900);
    later(() => setPhase('up'), 1300);
    if (outcome === 'slip') later(() => { setHeld(null); setMsg('אוי! כמעט… הלייטסטיק החליק 😭'); }, 1750);
    if (outcome === 'miss') later(() => setMsg(dist < 14 ? 'כמעט! נסי לכוון בדיוק מעל 🎯' : 'פספוס… כווני את הזרוע מעל לייטסטיק'), 2200);
    if (outcome === 'win') {
      later(() => setPhase('carry'), 2200);
      later(() => setPhase('drop'), 3000);
      later(() => {
        const ls = pit[best].ls;
        setWon({ ls, ...onWin(ls.id) });
        setPit((cur) => cur.map((p, i) => (i === best ? { ...newPit()[i], x: p.x } : p)));
        setHeld(null); setPhase('idle'); setX(55);
      }, 3500);
    } else later(() => setPhase('idle'), 2300);
  };

  const clawY = phase === 'down' || phase === 'grab' ? 196 : 0; // how far the claw goes down (px)
  const clawX = phase === 'carry' || phase === 'drop' ? 6 : x;
  const closed = ['grab', 'up', 'carry'].includes(phase);

  return (
    <div className="machine-card claw-card">
      <div className="machine-title"><span>מכונת זרוע</span><b>{CLAW_COST} נק׳ לניסיון</b></div>
      <div className="claw-box">
        <div className="claw-lights" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />)}</div>
        <div className="claw-glass">
          <div className="claw-rail" />
          <div className="claw" style={{ left: `${clawX}%`, '--drop': `${clawY}px`, transitionDuration: phase === 'carry' ? '.8s' : phase === 'idle' ? '.15s' : '.9s' }}>
            <div className="claw-cable" />
            <div className={`claw-head ${closed ? 'closed' : ''}`}>
              <span className="arm l" /><span className="arm r" /><span className="hub" />
              {held !== null && pit[held] && <div className="claw-prize"><LightStick shape={pit[held].ls.shape} color={pit[held].ls.color} handle={pit[held].ls.handle} accent={pit[held].ls.accent} size={30} /></div>}
            </div>
          </div>
          <div className="chute"><span>פרס</span></div>
          <div className="pit">
            {pit.map((p, i) => i !== held && (
              <div key={p.key} className="pit-item" style={{ left: `${p.x}%`, transform: `translateX(-50%) rotate(${p.tilt}deg)`, bottom: p.low ? 4 : 20 }}>
                <LightStick shape={p.ls.shape} color={p.ls.color} handle={p.ls.handle} accent={p.ls.accent} size={30} />
              </div>
            ))}
          </div>
        </div>
        <div className="claw-controls">
          <button className="joy" aria-label="שמאלה" disabled={busy} onPointerDown={() => startHold(-1.5)} onPointerUp={stopHold} onPointerLeave={stopHold}>◀</button>
          <button className="btn pink grab-btn" disabled={busy || game.points < CLAW_COST} onClick={grab}>{busy ? '…' : `🕹 תפסי! · ${CLAW_COST}`}</button>
          <button className="joy" aria-label="ימינה" disabled={busy} onPointerDown={() => startHold(1.5)} onPointerUp={stopHold} onPointerLeave={stopHold}>▶</button>
        </div>
      </div>
      <p className="note claw-msg" style={{ textAlign: 'center', minHeight: 20 }}>{msg || 'הזיזי את הזרוע עם החצים, כווני מעל לייטסטיק ולחצי "תפסי!"'}</p>

      {won && (
        <div className="overlay prize-overlay" role="dialog" aria-modal="true" aria-label="זכית!">
          <div className="prize-stage shown">
            <div className="rays" style={{ '--c': won.ls.color }} />
            <div className="ls-win"><LightStick shape={won.ls.shape} color={won.ls.color} handle={won.ls.handle} accent={won.ls.accent} size={90} label={won.ls.band} /></div>
            <div className="prize-item">
              <div className="tag" style={{ background: won.ls.color, color: '#0E0C16' }}>זכית!{won.isNew ? ' · חדש!' : ` · ×${won.count}`}</div>
              <h2>לייטסטיק <bdi>{won.ls.band}</bdi></h2>
              <p className="note">{won.ls.fan ? <>לכל ה-<bdi>{won.ls.fan}</bdi>! </> : ''}נוסף לאוסף שלך ✨</p>
            </div>
          </div>
          <div className="actions"><button className="btn pink" onClick={() => setWon(null)}>יש!! 🎉</button></div>
        </div>
      )}
    </div>
  );
}

/* ---------- The shop page ---------- */
export function Shop({ game, onCapsule, onClawPay, onClawWin }) {
  const items = game.gacha || {}, sticks = game.lightsticks || {};
  const gotItems = GACHA_ITEMS.filter((i) => items[i.id]).length;
  const biasBand = game.biasKey && GACHA_BANDS.some((g) => game.biasKey.startsWith(g.id + '-')) ? game.biasKey.split('-')[0] : '';
  const [band, setBand] = useState(biasBand);
  const shelfBand = band || (GACHA_BANDS.find((g) => GACHA_ITEMS.some((i) => i.gid === g.id && items[i.id])) || GACHA_BANDS[0]).id;
  const gotSticks = LIGHTSTICKS.filter((l) => sticks[l.id]).length;
  return (
    <div className="wrap shop">
      <div className="shop-sign"><span>✦</span> POCA SHOP <span>✦</span><small>חנות הגאצ'ה של POCA·LAND</small></div>
      <div className="machines">
        <GachaMachine game={game} onBuy={onCapsule} band={band} setBand={setBand} />
        <ClawMachine game={game} onPay={onClawPay} onWin={onClawWin} />
      </div>

      <div className="h2" style={{ marginTop: 26 }}>האוסף שלי <span className="note">הפתעות {gotItems}/{GACHA_ITEMS.length} · לייטסטיקים {gotSticks}/{LIGHTSTICKS.length}</span></div>
      <div className="shelf-title">לייטסטיקים</div>
      <div className="shelf ls-shelf">
        {LIGHTSTICKS.map((l) => (
          <div key={l.id} className={`shelf-item ${sticks[l.id] ? '' : 'missing'}`} title={sticks[l.id] ? l.name : 'עוד לא זכית'}>
            <LightStick shape={l.shape} color={sticks[l.id] ? l.color : '#3A3550'} handle={sticks[l.id] ? l.handle : '#2A2638'} accent={sticks[l.id] ? l.accent : '#3A3550'} size={30} glow={!!sticks[l.id]} />
            <span>{sticks[l.id] ? l.band : '?'}</span>
            {sticks[l.id] > 1 && <b className="cnt">×{sticks[l.id]}</b>}
          </div>
        ))}
      </div>
      <div className="shelf-title">ההפתעות לפי להקה</div>
      <div className="chips band-chips">
        {GACHA_BANDS.map((g) => {
          const all = GACHA_ITEMS.filter((i) => i.gid === g.id), n = all.filter((i) => items[i.id]).length;
          return <button key={g.id} className="chip soft" aria-pressed={shelfBand === g.id} onClick={() => setBand(g.id)}><span className="dot" style={{ background: g.dot }} />{g.name} <span className="n">{n}/{all.length}</span></button>;
        })}
      </div>
      <div className="shelf">
        {GACHA_ITEMS.filter((i) => i.gid === shelfBand).map((it) => {
          const n = items[it.id], t = GACHA_TIERS.find((x) => x.id === it.tier);
          return (
            <div key={it.id} className={`shelf-item ${n ? '' : 'missing'}`} title={n ? `${it.name} — ${it.line}` : 'עוד לא נמצא'} style={n ? { borderColor: it.color } : undefined}>
              <span className="emo">{n ? it.emoji : '?'}</span>
              <span>{n ? it.name : '???'}</span>
              <span className="tier-dot" style={{ color: t.color }}>{t.label}</span>
              {n > 1 && <b className="cnt">×{n}</b>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
