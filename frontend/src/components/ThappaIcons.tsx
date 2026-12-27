/**
 * Hand-authored geometric vector icon family matching Thappa's design DNA.
 * Pure SVG + Rive-style cubic-eased CSS micro-motion (0 KB WASM, zero genAI).
 * Canonical spec: 24×24 viewBox, 2px safe pad, 1.75px round stroke,
 * #162038 primary mass, #324468 bevel/collar, #FFFFFF cutout, max 1 semantic accent.
 */

interface IconProps {
  size?: number;
  className?: string;
  active?: boolean;
}

export function HealthInsuranceIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[1px] ${className}`.trim()}
    >
      <path
        d="M8.5 7V5.6C8.5 4.7 9.2 4 10.1 4H13.9C14.8 4 15.5 4.7 15.5 5.6V7"
        stroke="#324468"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <rect x="3" y="7" width="18" height="12" rx="2.5" fill="#162038" />
      <rect x="4" y="16.4" width="16" height="2" rx="1" fill="#324468" />
      <path d="M12 9.8V14.8M9.5 12.3H14.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="17.8" cy="10.1" r="1.3" fill="#9E2A2B" className="icon-dot-pulse" />
    </svg>
  );
}

export function CreditCardIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-rotate-[4deg] group-hover:-translate-y-[1px] ${className}`.trim()}
    >
      <rect x="2.5" y="5.5" width="19" height="13.5" rx="2.5" fill="#162038" />
      <rect x="2.5" y="8.6" width="19" height="2.8" fill="#324468" />
      <rect x="5.5" y="13.4" width="4" height="2.8" rx="0.8" fill="#D97706" className="icon-dot-pulse" />
      <path d="M12.2 15.2H18.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function RwaBuildingIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[1px] ${className}`.trim()}
    >
      <rect x="5" y="3.5" width="14" height="16.5" rx="2.2" fill="#162038" />
      <rect x="3.5" y="18.2" width="17" height="2" rx="1" fill="#324468" />
      <rect x="8.2" y="7" width="2.4" height="2.2" rx="0.6" fill="#FFFFFF" />
      <rect x="13.4" y="7" width="2.4" height="2.2" rx="0.6" fill="#FFFFFF" />
      <rect x="8.2" y="11" width="2.4" height="2.2" rx="0.6" fill="#FFFFFF" />
      <rect x="13.4" y="11" width="2.4" height="2.2" rx="0.6" fill="#FFFFFF" />
      <rect x="10.2" y="15" width="3.6" height="3.2" rx="0.8" fill="#6FD39C" className="icon-door-glow" />
    </svg>
  );
}

export function RentHouseIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[1px] ${className}`.trim()}
    >
      <path d="M5 10.5L12 4.5L19 10.5V18.2C19 19.3 18.1 20.2 17 20.2H7C5.9 20.2 5 19.3 5 18.2V10.5Z" fill="#162038" />
      <path d="M3.2 11.2L12 3.8L20.8 11.2" stroke="#324468" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="9.8" y="13.4" width="4.4" height="6.8" rx="1" fill="#FFFFFF" />
      <circle cx="12.9" cy="16.8" r="0.7" fill="#162038" />
      <rect x="15.4" y="5.4" width="2.2" height="3.4" rx="0.5" fill="#6FD39C" />
    </svg>
  );
}

export function PrivacyLockIcon({ size = 15, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`icon-lock-wrap overflow-visible ${className}`.trim()}
    >
      <path
        d="M8.5 10.5V7.8C8.5 5.8 10.1 4.2 12 4.2C13.9 4.2 15.5 5.8 15.5 7.8V10.5"
        stroke="#324468"
        strokeWidth="2"
        strokeLinecap="round"
        className="icon-lock-shackle"
      />
      <rect x="5" y="10" width="14" height="10" rx="2.5" fill="#162038" />
      <rect x="6" y="17.5" width="12" height="1.8" rx="0.9" fill="#324468" />
      <circle cx="12" cy="14" r="1.6" fill="#6FD39C" />
      <rect x="11.3" y="14.8" width="1.4" height="2" rx="0.7" fill="#6FD39C" />
    </svg>
  );
}

export function VoiceMicIcon({ size = 15, active = false, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible ${className}`.trim()}
    >
      <rect x="8.8" y="3.5" width="6.4" height="10.2" rx="3.2" fill="#162038" />
      <path d="M10.4 7H13.6" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M6.2 11.2C6.2 14.4 8.8 16.8 12 16.8C15.2 16.8 17.8 14.4 17.8 11.2"
        stroke="#324468"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M12 16.8V19.6M9 19.6H15" stroke="#162038" strokeWidth="1.8" strokeLinecap="round" />
      <circle
        cx="17.8"
        cy="5.8"
        r="1.5"
        fill="#D97706"
        className={active ? 'animate-icon-dot' : 'icon-dot-pulse'}
      />
    </svg>
  );
}

export function UploadPaperIcon({ size = 20, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`overflow-visible ${className}`.trim()}
    >
      <path
        d="M6.5 3.5H13.8L18.2 7.9V18.2C18.2 19.3 17.3 20.2 16.2 20.2H6.5C5.4 20.2 4.5 19.3 4.5 18.2V5.5C4.5 4.4 5.4 3.5 6.5 3.5Z"
        fill="#162038"
      />
      <path d="M13.8 3.5V7.9H18.2" fill="#324468" />
      <path
        d="M11.4 16.2V10.6M8.8 13.1L11.4 10.4L14 13.1"
        stroke="#6FD39C"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="icon-upload-arrow"
      />
    </svg>
  );
}
