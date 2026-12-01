// Logotipo: una butaca estilizada + wordmark.
export default function Logo({ light = false, className = '' }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <span className="grid size-9 place-items-center rounded-xl bg-primary shadow-[0_6px_16px_-6px_rgb(224_36_94/0.7)]">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 11V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v5" />
          <path d="M4 11h16v4H4z" />
          <path d="M6 15v5M18 15v5" />
        </svg>
      </span>
      <span className={`font-display text-[1.6rem] font-extrabold tracking-tight ${light ? 'text-white' : 'text-foreground'}`}>
        platea<span className="text-primary">.</span>
      </span>
    </span>
  );
}
