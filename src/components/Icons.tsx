interface IconProps {
  name: string;
  size?: number;
  className?: string;
  stroke?: string;
}

export function Icon({ name, size = 24, className, stroke = 'currentColor' }: IconProps) {
  const common = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke, strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
    className,
  };
  switch (name) {
    case 'hair':
      return <svg {...common}><path d="M5 13c0-5 3-9 7-9s7 4 7 9c0 3-1 5-2 7M5 13c0 3 1 5 2 7M9 6c-1 4-1 8 0 13M15 6c1 4 1 8 0 13" /><path d="M8 20c2-2 6-2 8 0" /></svg>;
    case 'face':
      return <svg {...common}><circle cx="12" cy="12" r="8.5" /><path d="M8.5 11.5c.6-1 2-1 2.6 0M12.9 11.5c.6-1 2-1 2.6 0M9.5 15.5c1.5 1.4 3.5 1.4 5 0" /></svg>;
    case 'shirt':
      return <svg {...common}><path d="M8 4 5 6 3 9l3 2 1-1v10h8V10l1 1 3-2-2-3-3-2a4 4 0 0 1-6 0Z" /></svg>;
    case 'redo':
      return <svg {...common}><path d="M15 7l4 4-4 4" /><path d="M19 11h-9a5 5 0 0 0 0 10h3" /></svg>;
    case 'grid':
      return <svg {...common}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>;
    case 'rotate':
      return <svg {...common}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 5v6h-6" /><circle cx="12" cy="12" r="2.4" /></svg>;
    case 'body':
      return <svg {...common}><circle cx="12" cy="5" r="2.5" /><path d="M12 8c-2 0-3.5 1-4 3l-1.5 3c-.6 1.2-.2 2 1 2.3L8 16l-.5 4h3l.7-4h1.6l.7 4h3L16 16l.5-.2c1.2-.3 1.6-1.1 1-2.3L16 11c-.5-2-2-3-4-3" /><path d="M8.5 11.5 7 13M15.5 11.5 17 13" /></svg>;
    case 'heart':
      return <svg {...common}><path d="M12 20s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.3 12 20 12 20Z" /></svg>;
    case 'shoe':
      return <svg {...common}><path d="M3 15V9h4l3 3c2 1 4 1 7 1l3 2v2H3Z" /><path d="M3 17h18" /></svg>;
    case 'sparkle':
      return <svg {...common}><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></svg>;
    case 'image':
      return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9" r="1.5" /><path d="m4 17 5-5 3.5 3.5 3-3L20 17" /></svg>;
    case 'bookmark':
      return <svg {...common}><path d="M6 4h12v17l-6-4-6 4V4Z" /></svg>;
    case 'dice':
      return <svg {...common}><rect x="4" y="4" width="16" height="16" rx="4" /><circle cx="8.5" cy="8.5" r="1" fill={stroke} /><circle cx="15.5" cy="8.5" r="1" fill={stroke} /><circle cx="12" cy="12" r="1" fill={stroke} /><circle cx="8.5" cy="15.5" r="1" fill={stroke} /><circle cx="15.5" cy="15.5" r="1" fill={stroke} /></svg>;
    case 'camera':
      return <svg {...common}><path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z" /><circle cx="12" cy="13.5" r="3.5" /></svg>;
    case 'undo':
      return <svg {...common}><path d="M9 7 5 11l4 4" /><path d="M5 11h9a5 5 0 0 1 0 10h-3" /></svg>;
    case 'save':
      return <svg {...common}><path d="M5 4h11l3 3v13H5V4Z" /><path d="M8 4v6h7V4M8 20v-6h8v6" /></svg>;
    case 'close':
      return <svg {...common}><path d="M6 6l12 12M18 6 6 18" /></svg>;
    case 'trash':
      return <svg {...common}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" /></svg>;
    case 'check':
      return <svg {...common}><path d="m5 13 4 4L19 7" /></svg>;
    case 'download':
      return <svg {...common}><path d="M12 4v11m0 0-4-4m4 4 4-4M4 18v2h16v-2" /></svg>;
    case 'edit':
      return <svg {...common}><path d="M4 20h4l11-11-4-4L4 16v4Z" /><path d="m14 6 4 4" /></svg>;
    case 'palette':
      return <svg {...common}><path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1.2 1.3-2.2-.7-1 .2-2.3 1.5-2.3H18a3 3 0 0 0 3-3c0-5.5-4-10.5-9-10.5Z" /><circle cx="8" cy="10" r="1" fill={stroke} /><circle cx="12" cy="7.5" r="1" fill={stroke} /><circle cx="16" cy="10" r="1" fill={stroke} /></svg>;
    case 'settings':
      return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>;
    default:
      return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>;
  }
}
