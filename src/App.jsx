import { useCallback, useEffect, useRef, useState } from 'react';
import * as store from './store.js';
import { Icon } from './components/Icons.jsx';
import { Album } from './components/Album.jsx';
import { CardModal } from './components/Cards.jsx';
import { Packs } from './components/Packs.jsx';
import { Listen } from './components/Listen.jsx';
import { Onboarding } from './components/Onboarding.jsx';
import { Help } from './components/Help.jsx';
import { Games } from './games/Games.jsx';

const TABS = [
  { id: 'album', label: 'אלבום', title: 'האלבום שלי', icon: Icon.album },
  { id: 'games', label: 'משחקים', title: 'משחקים', icon: Icon.games },
  { id: 'packs', label: 'חבילות', title: 'חבילות קלפים', icon: Icon.packs },
  { id: 'listen', label: 'האזנה', title: 'שירים וקליפים', icon: Icon.listen }
];

export default function App() {
  const [game, setGameState] = useState(store.load);
  const ref = useRef(game);
  const setGame = useCallback((s) => { ref.current = s; setGameState(s); }, []);
  const [tab, setTab] = useState('album');
  const [modal, setModal] = useState(null); // { card, badge }
  const [help, setHelp] = useState(false);

  useEffect(() => { store.save(game); }, [game]);
  useEffect(() => { store.requestPersistentStorage(); }, []);

  const mult = useCallback((g) => store.multiplier(ref.current, g), []);
  const award = useCallback((g, raw) => { const r = store.award(ref.current, g, raw); setGame(r.state); return r; }, [setGame]);

  const openPack = (gid) => {
    const r = store.openPack(ref.current, gid);
    if (!r) return;
    setGame(r.state);
    setModal({ card: r.card, badge: r.dup ? { text: `קלף כפול · +${r.gain} אבקת כוכבים`, color: 'var(--cyan)' } : { text: 'קלף חדש!', color: 'var(--gold)' } });
  };
  const craft = (card) => {
    const s = store.craft(ref.current, card);
    if (s) { setGame(s); setModal({ card, badge: { text: 'קלף חדש!', color: 'var(--gold)' } }); }
  };
  const chooseBias = (mkey) => {
    const r = store.chooseUltimateBias(ref.current, mkey);
    setGame(r.state); setTab('album');
    setModal({ card: r.card, badge: { text: 'הביאס האולטימטיבי שלך · הקלף הראשון באוסף!', color: 'var(--pink2)' } });
  };

  const cur = TABS.find((t) => t.id === tab);
  const nav = (cls) => (
    <nav className={cls} aria-label="ניווט ראשי">
      {cls === 'sidenav' && <div className="logo">POCA<span style={{ color: 'var(--pink)' }}>·</span>LAND</div>}
      {TABS.map((t) => (
        <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => { setTab(t.id); window.scrollTo(0, 0); }}>
          <t.icon /><span>{t.label}</span>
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
            <div className="pill" title="אבקת כוכבים"><Icon.dust /><span>{game.dust}</span></div>
            <div className="pill" title="נקודות"><Icon.star /><span>{game.points} נק׳</span></div>
          </div>
        </header>
        {tab === 'album' && <Album game={game} onOpen={(card) => setModal({ card })} onToggleBias={(k) => setGame(store.toggleBias(ref.current, k))} />}
        {tab === 'games' && <Games game={game} mult={mult} award={award} />}
        {tab === 'packs' && <Packs game={game} onOpenPack={openPack} />}
        {tab === 'listen' && <Listen />}
      </main>
      {nav('bottomnav')}
      {modal && <CardModal key={modal.card.id + (modal.badge?.text || '')} card={modal.card} badge={modal.badge} game={game} onClose={() => setModal(null)} onCraft={craft} />}
      {help && <Help onClose={() => setHelp(false)} />}
      {!game.onboarded && <Onboarding onChoose={chooseBias} />}
    </div>
  );
}
