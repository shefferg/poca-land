import { useCallback, useEffect, useRef, useState } from 'react';
import * as store from './store.js';
import { Icon } from './components/Icons.jsx';
import { Album } from './components/Album.jsx';
import { CardModal } from './components/Cards.jsx';
import { Packs } from './components/Packs.jsx';
import { Listen } from './components/Listen.jsx';
import { Onboarding } from './components/Onboarding.jsx';
import { MyCards } from './components/MyCards.jsx';
import { Help } from './components/Help.jsx';
import { Games } from './games/Games.jsx';
import { Events } from './components/Events.jsx';
import { PackPreview } from './components/PackPreview.jsx';
import { LIVE_CARDS as CARDS, RARITIES, liveEventCards, PACK_COST } from './data.js';

// Music comes first: it opens on the clips page. Cards are there too, in the background.
const TABS = [
  { id: 'listen', label: 'מוזיקה', title: 'מוזיקה וקליפים', icon: Icon.listen },
  { id: 'games', label: 'משחקים', title: 'משחקים', icon: Icon.games },
  { id: 'album', label: 'קלפים', title: 'הקלפים שלי', icon: Icon.album },
  { id: 'packs', label: 'חבילות', title: 'חבילות קלפים', icon: Icon.packs },
  { id: 'events', label: 'אירועים', title: 'אירועים', icon: Icon.event }
];
const CARD_TABS = ['album', 'packs', 'events'];

export default function App() {
  const [game, setGameState] = useState(store.load);
  const ref = useRef(game);
  const setGame = useCallback((s) => { ref.current = s; setGameState(s); }, []);
  const [tab, setTab] = useState('listen');
  const [modal, setModal] = useState(null); // { card, badge }
  const [help, setHelp] = useState(false);
  const [preview, setPreview] = useState(null); // pack preview props

  useEffect(() => { store.save(game); }, [game]);
  useEffect(() => { store.requestPersistentStorage(); setGame(store.track(ref.current, 'visit')); }, [setGame]);
  const track = useCallback((key, amount, mode) => setGame(store.track(ref.current, key, amount, mode)), [setGame]);
  const hasEvent = store.activeEvents().length > 0;

  const mult = useCallback((g) => store.multiplier(ref.current, g), []);
  const award = useCallback((g, raw) => { const r = store.award(ref.current, g, raw); setGame(r.state); return r; }, [setGame]);

  const openPack = (gid) => {
    const r = store.openPack(ref.current, gid);
    if (!r) return;
    setGame(r.state); setPreview(null);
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

  const previewPack = (gid, name, color) => {
    const pool = CARDS.filter((c) => !gid || c.gid === gid);
    setPreview({
      kind: 'pack', gid, title: name, color, priceLabel: `${PACK_COST} נק׳`,
      sections: RARITIES.map((r, i) => ({ label: r.label, color: r.color, odds: `${r.weight}%`, cards: pool.filter((c) => c.r === i) })).filter((x) => x.cards.length)
    });
  };
  const previewEventPack = (ev, gid, name) => {
    setPreview({
      kind: 'event', ev, gid, title: `חבילת ${ev.short} · ${name}`, color: ev.color, priceLabel: `${ev.packCost} ${ev.token}`,
      sections: [{ label: `קלפי ${ev.short}`, color: ev.color, odds: 'קלף אחד', cards: liveEventCards(ev.id).filter((c) => !gid || c.gid === gid) }]
    });
  };
  const buyPreview = () => {
    if (preview.kind === 'pack') return openPack(preview.gid);
    const r = store.openEventPack(ref.current, preview.ev.id, preview.gid);
    if (!r) return;
    setGame(r.state); setPreview(null);
    setModal({ card: r.card, badge: r.dup ? { text: `קלף כפול · +${r.gain} אבקת כוכבים`, color: 'var(--cyan)' } : { text: `קלף ${preview.ev.short} חדש!`, color: preview.ev.color } });
  };
  const previewCanBuy = preview && (preview.kind === 'pack' ? game.points >= PACK_COST : store.eventState(game, preview.ev.id).tokens >= preview.ev.packCost);
  const previewMissing = preview && (preview.kind === 'pack'
    ? `חסרות לך ${PACK_COST - game.points} נקודות — שחק/י במשחקים כדי לצבור.`
    : `חסרים לך ${preview.ev.packCost - store.eventState(game, preview.ev.id).tokens} ${preview.ev.token} — השלימ/י משימות באירוע.`);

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
            <div className="pill" title="אבקת כוכבים"><Icon.dust /><span>{game.dust}</span></div>
            <div className="pill" title="נקודות"><Icon.star /><span>{game.points} נק׳</span></div>
          </div>
        </header>
        {tab === 'album' && <div className="wrap" style={{ paddingBottom: 0 }}><MyCards /></div>}
        {tab === 'album' && <Album game={game} onOpen={(card) => setModal({ card })} onToggleBias={(k) => setGame(store.toggleBias(ref.current, k))} />}
        {tab === 'games' && <Games game={game} mult={mult} award={award} track={track} />}
        {tab === 'packs' && <Packs game={game} onPreview={previewPack} />}
        {tab === 'events' && <Events game={game} onClaim={(ev, m) => setGame(store.claimMission(ref.current, ev, m))} onPreviewEventPack={previewEventPack} onOpenCard={(card) => setModal({ card })} />}
        {tab === 'listen' && <Listen game={game} />}
      </main>
      {nav('bottomnav')}
      {modal && <CardModal key={modal.card.id + (modal.badge?.text || '')} card={modal.card} badge={modal.badge} game={game} onClose={() => setModal(null)} onCraft={craft} />}
      {preview && <PackPreview {...preview} owned={game.owned} canBuy={previewCanBuy} missing={previewMissing} onBuy={buyPreview} onClose={() => setPreview(null)} />}
      {help && <Help onClose={() => setHelp(false)} />}
      {!game.onboarded && tab === 'packs' && <Onboarding onChoose={chooseBias} onSkip={() => setTab('listen')} />}
    </div>
  );
}
