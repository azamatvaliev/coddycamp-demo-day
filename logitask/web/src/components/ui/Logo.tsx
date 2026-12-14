import Link from 'next/link';

/**
 * Fast Logistika logotipi: "F" harfi shaklidagi marshrut + tezlik chiziqlari.
 * Sahifa ochilganda chiziq chizilib paydo bo'ladi (logo-path), oltin nuqta — manzil.
 */
export function LogoMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0 rounded-[11px] shadow-[0_8px_20px_rgba(11,116,200,.25)]">
      <defs>
        <linearGradient id="lt-logo-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2dd4bf" /><stop offset="1" stopColor="#0b74c8" /></linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="#06090f" />
      {/* tezlik chiziqlari */}
      <path d="M8 24 H15 M6 33 H14 M9 42 H15" stroke="#2dd4bf" strokeOpacity=".55" strokeWidth="2.6" strokeLinecap="round" />
      {/* F — asosiy marshrut */}
      <path className="logo-path" d="M24 50 V21 Q24 15 30 15 H47" stroke="url(#lt-logo-g)" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M24 32 H39" stroke="url(#lt-logo-g)" strokeWidth="6.5" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="50" r="4.5" fill="#fff" />
      <circle className="logo-dot" cx="49" cy="15" r="5.5" fill="#d4af6a" />
    </svg>
  );
}

export function Logo({ light = false, size = 38 }: { light?: boolean; size?: number }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 font-headline text-[18px] font-semibold ${light ? 'text-white' : 'text-ink'}`} aria-label="Fast Logistika">
      <LogoMark size={size} />
      <span className="leading-none"><b className="text-brand font-extrabold">Fast</b> Logistika</span>
    </Link>
  );
}
