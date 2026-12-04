const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const Icon = {
  album: (p) => <svg width="22" height="22" viewBox="0 0 24 24" {...base} {...p}><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>,
  games: (p) => <svg width="22" height="22" viewBox="0 0 24 24" {...base} {...p}><path d="M6 9h12a3 3 0 0 1 3 3v3a3 3 0 0 1-5.2 2L14 15h-4l-1.8 2A3 3 0 0 1 3 15v-3a3 3 0 0 1 3-3zM8 11v3M6.5 12.5h3M16 12h.01M18 14h.01" /></svg>,
  packs: (p) => <svg width="22" height="22" viewBox="0 0 24 24" {...base} {...p}><path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5L12 12l9-4.5M12 12v9" /></svg>,
  mic: (p) => <svg width="22" height="22" viewBox="0 0 24 24" {...base} {...p}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" /></svg>,
  listen: (p) => <svg width="22" height="22" viewBox="0 0 24 24" {...base} {...p}><path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" /></svg>,
  event: (p) => <svg width="22" height="22" viewBox="0 0 24 24" {...base} {...p}><path d="M12 3l2.2 4.5 4.9.7-3.6 3.5.9 4.9L12 14.3l-4.4 2.3.9-4.9L4.9 8.2l4.9-.7z" /><path d="M5 21h14" /></svg>,
  shop: (p) => <svg width="22" height="22" viewBox="0 0 24 24" {...base} {...p}><circle cx="12" cy="9" r="6" /><path d="M6 9h12M8 15l-1 6h10l-1-6M11 18h2" /></svg>,
  lock: (p) => <svg width="20" height="20" viewBox="0 0 24 24" {...base} {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>,
  close: (p) => <svg width="18" height="18" viewBox="0 0 24 24" {...base} strokeWidth="2" {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  heart: ({ filled, ...p }) => <svg width="20" height="20" viewBox="0 0 24 24" {...base} strokeWidth="2" fill={filled ? 'currentColor' : 'none'} {...p}><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.8 3.6 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.5 3.3 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4z" /></svg>,
  star: (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFC94D" aria-hidden="true" {...p}><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" /></svg>,
  dust: (p) => <svg width="16" height="16" viewBox="0 0 24 24" fill="#B98CFF" aria-hidden="true" {...p}><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></svg>,
  external: (p) => <svg width="14" height="14" viewBox="0 0 24 24" {...base} {...p}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
};
