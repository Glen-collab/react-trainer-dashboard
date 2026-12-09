// The same strip on every coach site: the lion, Be Strong Again, and one way back to the
// coach's dashboard (Glen, 2026-12-09: "make all the webpages and the builder similar").
// Copies live in the tracker, builder and client dashboard; keep them alike.
export default function BsaStrip({ href = 'https://app.bestrongagain.com/dashboard', onBack, label = '← My dashboard' }) {
  return (
    <div style={{ background: '#0f1a2e', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 12, padding: '8px 14px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      <a href={href || undefined} onClick={href ? onBack : undefined} style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <img src="/bsa-lion.png" alt="" width="34" height="34" style={{ borderRadius: '50%' }} />
        <span style={{ fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: 16 }}>
          <span style={{ color: '#e8ecf2' }}>Be Strong </span>
          <span style={{ color: '#1f9bff', textShadow: '0 0 12px rgba(31,155,255,0.55)' }}>Again</span>
        </span>
      </a>
      {href && <a href={href} onClick={onBack} style={{ background: '#1d6fe8', color: '#fff', fontSize: 14, fontWeight: 700,
        padding: '8px 14px', borderRadius: 10, textDecoration: 'none', whiteSpace: 'nowrap' }}>{label}</a>}
    </div>
  );
}
