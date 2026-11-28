export function Result({ title, pts, lines, againLabel, onAgain, onExit }) {
  return (
    <div className="overlay">
      <div className="result">
        <div style={{ fontSize: 22, fontWeight: 800 }}>{title}</div>
        <div className="pts">+{pts}</div>
        <div className="lines">{lines}</div>
        <div className="actions" style={{ marginTop: 8 }}>
          <button className="btn cyan" onClick={onAgain}>{againLabel}</button>
          <button className="btn ghost" onClick={onExit}>למשחקים</button>
        </div>
      </div>
    </div>
  );
}

export function ExitButton({ onExit }) {
  return <button className="stat" style={{ border: '1px solid var(--line2)', background: 'none', minHeight: 40 }} onClick={onExit}>→ יציאה</button>;
}

