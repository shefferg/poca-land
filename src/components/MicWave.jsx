import { useEffect, useRef } from 'react';

// A live wave of the microphone, so the singer sees that it hears them
export function MicWave({ analyser }) {
  const cv = useRef(null), box = useRef(null);
  useEffect(() => {
    let id; const buf = new Uint8Array(1024);
    const draw = () => {
      const c = cv.current, an = analyser?.current;
      if (c && an) {
        const x = c.getContext('2d'), W = (c.width = c.clientWidth * 2), H = (c.height = c.clientHeight * 2);
        an.getByteTimeDomainData(buf);
        let peak = 0; for (let i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i] - 128));
        const lvl = Math.min(1, peak / 70);
        x.clearRect(0, 0, W, H);
        x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = lvl > 0.08 ? '#fff' : 'rgba(255,255,255,.45)'; x.shadowColor = '#fff'; x.shadowBlur = lvl * 30;
        x.beginPath();
        for (let i = 0; i < buf.length; i += 8) { const px = (i / buf.length) * W, py = H / 2 + ((buf[i] - 128) / 128) * H * 1.6; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
        x.stroke();
        box.current?.style.setProperty('--lvl', lvl.toFixed(2));
      }
      id = requestAnimationFrame(draw);
    };
    id = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(id);
  }, [analyser]);
  return <div className="sm-wave" ref={box}><span>🎙️</span><canvas ref={cv} /><b className="sm-lvl"><i /></b></div>;
}
