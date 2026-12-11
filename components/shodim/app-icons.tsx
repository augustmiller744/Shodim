import Link from "next/link";

const paths = {
  ticket: <><path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z" /><path d="M15 7v2m0 2v2m0 2v2" /></>,
  discover: <><path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z" /></>,
  profile: <><circle cx="12" cy="8" r="3.3" /><path d="M4.6 20a7.5 7.5 0 0 1 14.8 0" /></>,
  admin: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16m0-10h12" /></>,
  arrow: <path d="m9 6 6 6-6 6" />,
  back: <path d="m14 5-7 7 7 7" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4m10-4v4M3 10h18" /></>,
  pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
  filter: <><path d="M3 7h8m4 0h6M3 17h3m4 0h11" /><circle cx="13" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};

export function AppIcon({ name, size = 22 }: { name: keyof typeof paths; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function Brand() {
  return <Link className="brand" href="/" aria-label="Сходим, на главную">
    <span className="brand-symbol"><AppIcon name="ticket" size={23} /></span>сходим
  </Link>;
}
