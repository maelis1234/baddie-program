const PATHS: Record<string, string> = {
  '/': 'M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1Z',
  '/seance': 'M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11',
  '/reglages': 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4',
  '/mesures': 'M3.5 16.5 16.5 3.5l4 4-13 13Zm4-1 1.5 1.5m1.5-4.5 1.5 1.5m1.5-4.5 2 2m1-5 1.5 1.5',
  '/progres': 'M4 4v16h16M7.5 15l3.5-4 3 3 5-6.5',
}

export function NavIcon({ to, className = '' }: { to: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={`size-6 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[to]} />
    </svg>
  )
}
