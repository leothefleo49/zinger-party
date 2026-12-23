import { Link } from 'react-router-dom';

export function LogoMark({ size = 40, rounded = true }: { size?: number; rounded?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      aria-hidden="true"
      className="logo-mark"
      style={{ borderRadius: rounded ? size * 0.27 : 0 }}
    >
      <rect width="512" height="512" rx={rounded ? 120 : 0} fill="#C9F73A" />
      <path
        d="M154 112h228c22 0 34 26 19 43L231 352h127c26 0 26 40 0 40H128c-22 0-35-26-20-44l171-196H154c-26 0-26-40 0-40z"
        fill="#17141F"
      />
      <circle cx="384" cy="390" r="34" fill="#FF6B3D" />
    </svg>
  );
}

export function Logo({ to = '/', size = 40 }: { to?: string; size?: number }) {
  return (
    <Link to={to} className="logo" aria-label="Zinger home">
      <LogoMark size={size} />
      <span className="logo-word">
        zinger<span className="logo-dot">.</span>
      </span>
    </Link>
  );
}
