import { useCallback, useEffect, useRef, useState } from 'react';
import * as store from './store.js';
import { Icon } from './components/Icons.jsx';
import { Album } from './components/Album.jsx';
import { CardModal } from './components/Cards.jsx';
import { Listen } from './components/Listen.jsx';
import { Help } from './components/Help.jsx';
import { Games } from './games/Games.jsx';
import { Events } from './components/Events.jsx';

// Music comes first: it opens on the clips page. Cards are there too, in the background.
const TABS = [
  { id: 'listen', label: 'מוזיקה', title: 'מוזיקה וקליפים', icon: Icon.listen },
  { id: 'games', label: 'משחקים', title: 'משחקים', icon: Icon.games },
  { id: 'album', label: 'קלפים', title: 'קלפים', icon: Icon.album },
  { id: 'events', label: 'אירועים', title: 'אירועים', icon: Icon.event }
];

export default function App() {
  const [game, setGameState] = useState(store.load);
  const ref = useRef(game);
  const setGame = useCallback((s) => { ref.current = s; setGameState(s); }, []);
  const [tab, setTab] = useState('listen');
  const [modal, setModal] = useState(null); // { card, badge }
  const [help, setHelp] = useState(false);

  useEffect(() => { store.save(game); }, [game]);
  useEffect(() => { store.requestPersistentStorage(); setGame(store.track(ref.current, 'visit')); }, [setGame]);
  const track = useCallback((key, amount, mode) => setGame(store.track(ref.current, key, amount, mode)), [setGame]);
  const hasEvent = store.activeEvents().length > 0;

  const mult = useCallback((g) => store.multiplier(ref.current, g), []);
  const award = useCallback((g, raw) => { const r = store.award(ref.current, g, raw); setGame(r.state); return r; }, [setGame]);

  const buy = (card) => {
    const s = store.buyCard(ref.current, card);
    if (s) { setGame(s); setModal({ card, badge: { text: 'נוסף לאלבום שלך!', color: 'var(--gold)' } }); }
  };
  const cur = TABS.find((t) => t.id === tab);
  const nav = (cls) => (
    <nav className={cls} aria-label="ניווט ראשי">
      {cls === 'sidenav' && <div className="logo">POCA<span style={{ color: 'var(--pink)' }}>·</span>LAND</div>}
      {TABS.map((t) => (
        <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => { setTab(t.id); window.scrollTo(0, 0); }}>
          <span style={{ position: 'relative', display: 'inline-flex' }}><t.icon />{t.id === 'events' && hasEvent && <span className="badge-dot" style={{ position: 'absolute', top: -2, insetInlineEnd: -4 }} />}</span><span>{t.label}</span>
        </button>
      ))}
    </nav>
  );

  return (
    <div className="app">
      {nav('sidenav')}
      <main className="main">
        <header className="wrap header">
          <div>
            <div className="sub">{game.bias ? `הביאס האולטימטיבי: ${game.bias}` : 'שלום, מעריץ/ה'}</div>
            <h1>{cur.title}</h1>
          </div>
          <div className="pills">
            <button className="help-btn" aria-label="הסבר — איך זה עובד" title="איך זה עובד?" onClick={() => setHelp(true)}>?</button>
            <div className="pill" title="נקודות"><Icon.star /><span>{game.points} נק׳</span></div>
          </div>
        </header>
        {tab === 'album' && <Album game={game} onOpen={(card) => setModal({ card })} />}
        {tab === 'games' && <Games game={game} mult={mult} award={award} track={track} />}
        {tab === 'events' && <Events game={game} onClaim={(ev, m) => setGame(store.claimMission(ref.current, ev, m))} onOpenCard={(card) => setModal({ card })} />}
        {tab === 'listen' && <Listen game={game} />}
      </main>
      {nav('bottomnav')}
      {modal && <CardModal key={modal.card.id + (modal.badge?.text || '')} card={modal.card} badge={modal.badge} game={game} onClose={() => setModal(null)} onBuy={buy} />}
      {help && <Help onClose={() => setHelp(false)} />}
    </div>
  );
}
