import { useCallback, useEffect, useRef, useState } from 'react';
import * as store from './store.js';
import { Icon } from './components/Icons.jsx';
import { Album } from './components/Album.jsx';
import { Shop } from './components/Shop.jsx';
import { Onboarding } from './components/Onboarding.jsx';
import { Packs } from './components/Packs.jsx';
import { PackPreview } from './components/PackPreview.jsx';
import { RARITIES, PACK_COST } from './data.js';
import { LIVE_CARDS, LIVE_GROUPS } from './live.js';
import { CardModal } from './components/Cards.jsx';
import { Listen } from './components/Listen.jsx';
import { Help } from './components/Help.jsx';
import { Admin } from './components/Admin.jsx';
import { Songs } from './components/Songs.jsx';
import { Games } from './games/Games.jsx';
import { Events } from './components/Events.jsx';

// Music comes first: it opens on the clips page. Cards are there too, in the background.
const TABS = [
  { id: 'listen', label: 'מוזיקה', title: 'מוזיקה וקליפים', icon: Icon.listen },
  { id: 'games', label: 'משחקים', title: 'משחקים', icon: Icon.games },
  { id: 'songs', label: 'שירים', title: 'שירים של מעריצים', icon: Icon.mic },
  { id: 'album', label: 'אלבום', title: 'האלבום שלי', icon: Icon.album },
  { id: 'packs', label: 'חבילות', title: 'חבילות', icon: Icon.packs },
  { id: 'shop', label: 'חנות', title: 'חנות', icon: Icon.shop },
  // Events are paused for now (the code stays; add this line back to show the tab):
  // { id: 'events', label: 'אירועים', title: 'אירועים', icon: Icon.event }
];

export default function App() {
  const [game, setGameState] = useState(store.load);
  const ref = useRef(game);
  const setGame = useCallback((s) => { ref.current = s; setGameState(s); }, []);
  const [tab, setTab] = useState('listen');
  const [modal, setModal] = useState(null); // { card, badge }
  const [help, setHelp] = useState(false);
  const [admin, setAdmin] = useState(false);

  useEffect(() => { store.save(game); }, [game]);
  useEffect(() => { store.requestPersistentStorage(); setGame(store.track(ref.current, 'visit')); }, [setGame]);
  const track = useCallback((key, amount, mode) => setGame(store.track(ref.current, key, amount, mode)), [setGame]);
  const hasEvent = store.activeEvents().length > 0;

  const mult = useCallback((g) => store.multiplier(ref.current, g), []);
  const award = useCallback((g, raw) => { const r = store.award(ref.current, g, raw); setGame(r.state); return r; }, [setGame]);

  const [preview, setPreview] = useState(null);
  const [albumStart, setAlbumStart] = useState(null);
  const [biasLater, setBiasLater] = useState(false);
  const chooseBias = (mkey) => {
    const r = store.chooseUltimateBias(ref.current, mkey);
    if (!r.card) return;
    setGame(r.state); setAlbumStart('mine'); setTab('album');
    setModal({ card: r.card, surprise: true, badge: { text: 'הביאס האולטימטיבי שלך · הקלף הראשון באלבום!', color: 'var(--pink2)' } });
  };
  const previewPack = (gid, name, color) => {
    const pool = LIVE_CARDS.filter((c) => !gid || c.gid === gid);
    setPreview({ gid, title: name, color, priceLabel: `${PACK_COST} נק׳` });
  };
  const openPack = () => {
    const r = store.openPack(ref.current, preview.gid);
    if (!r) return;
    setGame(r.state); setPreview(null);
    setModal({ card: r.card, surprise: true, badge: { text: r.card.r === 4 ? 'קלף אגיו! הנדיר ביותר 💕' : `קלף חדש · ${r.card.rarityLabel}!`, color: r.card.rc } });
  };
  const previewLeft = preview && LIVE_CARDS.filter((c) => (!preview.gid || c.gid === preview.gid) && !game.owned[c.id]).length;
  const buy = (card) => {
    const s = store.buyCard(ref.current, card);
    if (s) { setGame(s); setModal({ card, badge: { text: 'נוסף לאלבום שלך!', color: 'var(--gold)' } }); }
  };
  const cur = TABS.find((t) => t.id === tab);
  const nav = (cls) => (
    <nav className={cls} aria-label="ניווט ראשי">
      {cls === 'sidenav' && <div className="logo">POCA<span style={{ color: 'var(--pink)' }}>·</span>LAND</div>}
      {TABS.map((t) => (
        <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => { setTab(t.id); setAlbumStart(null); window.scrollTo(0, 0); }}>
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
            {game.bias && <div className="sub">הביאס האולטימטיבי: {game.bias}</div>}
            <h1>{cur.title}</h1>
          </div>
          <div className="pills">
            <button className="help-btn" aria-label="הסבר — איך זה עובד" title="איך זה עובד?" onClick={() => setHelp(true)}>?</button>
            <div className="pill" title="נקודות"><Icon.star /><span>{game.points} נק׳</span></div>
          </div>
        </header>
        {tab === 'shop' && <Shop game={game}
          onCapsule={(gid) => { const r = store.buyCapsule(ref.current, gid); if (!r) return null; setGame(r.state); return r; }}
          onClawPay={() => { const s = store.payClaw(ref.current); if (!s) return false; setGame(s); return true; }}
          onClawWin={(id) => { const r = store.winLightstick(ref.current, id); setGame(r.state); return r; }} />}
        {tab === 'packs' && <Packs game={game} onPreview={previewPack} />}
        {tab === 'album' && <Album key={albumStart || 'a'} start={albumStart} game={game} onOpen={(card) => setModal({ card })} onPacks={() => setTab('packs')} onToggleBias={(k) => setGame(store.toggleBias(ref.current, k))} />}
        {tab === 'games' && <Games game={game} mult={mult} award={award} track={track} />}
        {tab === 'songs' && <Songs mult={mult} award={award} track={track} />}
        {tab === 'events' && <Events game={game} onClaim={(ev, m) => setGame(store.claimMission(ref.current, ev, m))} onOpenCard={(card) => setModal({ card })} />}
        {tab === 'listen' && <Listen game={game} />}
      </main>
      {nav('bottomnav')}
      {modal && <CardModal key={modal.card.id + (modal.badge?.text || '')} card={modal.card} badge={modal.badge} surprise={modal.surprise} game={game} onClose={() => setModal(null)} onBuy={buy} onPack={(gid) => { setModal(null); setTab('packs'); const g = LIVE_GROUPS.find((x) => x.id === gid); if (g) previewPack(g.id, g.name, g.dot); }} />}
      {preview && <PackPreview {...preview} left={previewLeft} onGallery={() => { setPreview(null); setAlbumStart('gallery'); setTab('album'); }} canBuy={game.points >= PACK_COST && previewLeft > 0} missing={previewLeft === 0 ? 'יש לך כבר את כל הקלפים בחבילה הזו!' : `חסרות לך ${PACK_COST - game.points} נקודות — שחק/י במשחקים כדי לצבור.`} onBuy={openPack} onClose={() => setPreview(null)} />}
      {!game.biasKey && !biasLater && ['album', 'packs'].includes(tab) && <Onboarding onChoose={chooseBias} onSkip={() => setBiasLater(true)} />}
      {help && <Help onClose={() => setHelp(false)} onAdmin={() => { setHelp(false); setAdmin(true); }} />}
      {admin && <Admin onClose={() => setAdmin(false)} />}
    </div>
  );
}
