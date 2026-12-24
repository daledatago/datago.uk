/**
 * One small drawing for each kind of work, so the five do not share a
 * picture. Each shows the thing itself. Decorative: the words beside it
 * carry the meaning.
 */
const glyphs: Record<string, React.ReactNode> = {
  /* A question, and an answer that points at its sources. */
  "practical-ai": (
    <>
      <rect className="g-line" height="16" rx="3" width="52" x="6" y="8" />
      <path className="g-soft" d="M14 16h30" />
      <rect className="g-fill" height="22" rx="3" width="62" x="26" y="32" />
      <path className="g-ink" d="M34 40h38M34 46h24" />
      <path className="g-accent" d="M88 43h14M95 36v14" />
      <circle className="g-dot" cx="110" cy="34" r="3" />
      <circle className="g-dot" cx="110" cy="43" r="3" />
      <circle className="g-dot" cx="110" cy="52" r="3" />
    </>
  ),
  /* Many figures become one agreed figure. */
  analytics: (
    <>
      <path className="g-line" d="M8 54V30M22 54V18M36 54V38M50 54V24" />
      <path className="g-accent" d="M62 36h18" />
      <path className="g-accent" d="M74 30l6 6-6 6" />
      <rect className="g-fill" height="40" rx="3" width="26" x="88" y="14" />
      <path className="g-ink" d="M95 26h12M95 34h12M95 42h8" />
    </>
  ),
  /* A record, its owner and a lock on who may see it. */
  governance: (
    <>
      <rect className="g-line" height="44" rx="3" width="40" x="8" y="10" />
      <path className="g-soft" d="M16 22h24M16 30h24M16 38h16" />
      <path className="g-accent" d="M56 32h14" />
      <rect className="g-fill" height="24" rx="3" width="30" x="78" y="28" />
      <path className="g-line" d="M85 28v-6a8 8 0 0116 0v6" />
      <circle className="g-dot" cx="93" cy="40" r="3" />
    </>
  ),
  /* Separate sources joining into one model. */
  "data-platforms": (
    <>
      <circle className="g-line" cx="14" cy="14" r="7" />
      <circle className="g-line" cx="14" cy="34" r="7" />
      <circle className="g-line" cx="14" cy="54" r="7" />
      <path className="g-accent" d="M22 14c22 0 22 20 44 20M22 34h44M22 54c22 0 22-20 44-20" />
      <rect className="g-fill" height="32" rx="3" width="40" x="70" y="18" />
      <path className="g-ink" d="M78 28h24M78 36h24M78 44h14" />
    </>
  ),
  /* A service running inside a boundary, with a way in. */
  "secure-delivery": (
    <>
      <rect className="g-line" height="48" rx="6" strokeDasharray="4 4" width="92" x="22" y="8" />
      <rect className="g-fill" height="24" rx="3" width="46" x="52" y="20" />
      <path className="g-ink" d="M60 29h30M60 36h20" />
      <path className="g-accent" d="M2 32h30" />
      <path className="g-accent" d="M26 26l6 6-6 6" />
      <circle className="g-dot" cx="40" cy="32" r="3" />
    </>
  ),
};

export function ServiceGlyph({ slug }: { slug: string }) {
  return (
    <svg aria-hidden="true" className="glyph" data-glyph={slug} viewBox="0 0 120 64">
      {glyphs[slug]}
    </svg>
  );
}
