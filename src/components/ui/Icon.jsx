// One local outline SVG family. Icons inherit the surrounding text color.
const paths = {
  layers: ['m12 3 9 5-9 5-9-5 9-5Z', 'm3 12 9 5 9-5M3 16l9 5 9-5'],
  'user-plus': ['M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M16 11h6'],
  logout: ['M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6'],
  package: ['m12 3 9 5v9l-9 5-9-5V8l9-5Z', 'm3 8 9 5 9-5M12 13v9M7.5 5.5l9 5v4'],
  home: ['m3 10 9-7 9 7v11H3V10Z', 'M9 21v-8h6v8'],
  grid: ['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
  'folder-tree': ['M3 3v13a3 3 0 0 0 3 3h3M3 8h6', 'M9 5h4l2 2h6v5H9V5ZM9 16h4l2 2h6v5H9v-7Z'],
  folder: ['M3 6h7l2 2h9v12H3V6Z'],
  tag: ['M3 3h8l10 10-8 8L3 11V3Z', 'M7 7h.01'],
  building: ['M4 22V3h12v19M16 9h4v13M2 22h20M8 7h4M8 11h4M8 15h4M9 22v-3h2v3'],
  clipboard: ['M9 3h6v4H9z', 'M9 5H5v17h14V5h-4M8 12h8M8 16h8'],
  cart: ['M2 3h3l3 13h11l3-10H6M9 21h.01M18 21h.01'],
  truck: ['M2 5h12v12H2V5ZM14 10h4l4 4v3h-8M6 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
  sliders: ['M3 6h4m6 0h8M3 12h10m6 0h2M3 18h2m6 0h10M7 3h6v6H7zM13 9h6v6h-6zM5 15h6v6H5z'],
  history: ['M3 11a9 9 0 1 1 2.7 7M3 4v7h7M12 7v5l3 2'],
  calendar: ['M5 4h14v17H5z', 'M8 2v4M16 2v4M5 9h14'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'],
  user: ['M20 21v-2a7 7 0 0 0-14 0v2M17 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z'],
  shield: ['M12 2 3 6v6c0 6 9 10 9 10s9-4 9-10V6l-9-4Z', 'm8 12 3 3 5-6'],
  'check-circle': ['M21 11a9 9 0 1 1-5-8M8 11l4 4 9-10'],
  settings: ['m10 2-.7 3-2.6 1.5-3-.8-2 3.5L4 11v3l-2.3 1.8 2 3.5 3-.8L9.3 20l.7 3h4l.7-3 2.6-1.5 3 .8 2-3.5L20 14v-3l2.3-1.8-2-3.5-3 .8L14.7 5 14 2h-4Z', 'M16 12.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'],
  lock: ['M5 10h14v12H5V10ZM8 10V6a4 4 0 0 1 8 0v4M12 15v3'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
  'eye-off': ['M3 3l18 18M10.6 5.1 12 5c6.5 0 10 7 10 7a19 19 0 0 1-3 3.8M6.2 6.2A21 21 0 0 0 2 12s3.5 7 10 7a12 12 0 0 0 5.8-1.8M10 10a3 3 0 0 0 4 4'],
  bell: ['M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4'],
  alert: ['m12 3 10 18H2L12 3ZM12 9v5M12 17h.01'],
  check: ['m5 12 4 4L19 6'],
  x: ['m6 6 12 12M18 6 6 18'],
  'credit-card': ['M2 4h20v16H2V4ZM2 9h20M6 15h4'],
  clock: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2'],
  ban: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM6 6l12 12'],
  search: ['M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6'],
  plus: ['M12 5v14M5 12h14'],
  minus: ['M5 12h14'],
  edit: ['m15 4 5 5M3 21l5-1L21 7l-5-5L3 15v6Z'],
  trash: ['M3 6h18M9 6V3h6v3M5 6l1 16h12l1-16M10 10v8M14 10v8'],
  restore: ['M3 10a9 9 0 1 1 2 9M3 3v7h7'],
  archive: ['M3 3h18v5H3zM5 8v13h14V8M10 12h4'],
  globe: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z'],
  zap: ['m13 2-9 12h7l-1 8 10-13h-8l1-7Z'],
  printer: ['M6 8V2h12v6M6 17H3V8h18v9h-3M6 14h12v8H6v-8ZM17 11h.01'],
  'map-pin': ['M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
  phone: ['m5 2 4 5-3 3c2 4 4 6 8 8l3-3 5 4-2 3C10 23 1 14 2 4l3-2Z'],
  mail: ['M2 4h20v16H2V4ZM2 5l10 8L22 5'],
  info: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v6M12 7h.01'],
  crown: ['m2 5 5 5 5-7 5 7 5-5-3 14H5L2 5ZM5 22h14'],
  chart: ['M3 3v18h19M7 16v-5M12 16V7M17 16v-9'],
  hand: ['M8 12V6a2 2 0 0 1 4 0v5M12 11V4a2 2 0 0 1 4 0v7M16 11V7a2 2 0 0 1 4 0v8a8 8 0 0 1-14 5l-4-6a2 2 0 0 1 3-2l3 3V8'],
};

export default function Icon({ name, className = '', size, title, style, ...props }) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" focusable="false"
    role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}
    className={`icon ${className}`.trim()} style={{ ...style, ...(size ? { width: size, height: size } : {}) }}>
    {title && <title>{title}</title>}
    {(paths[name] || paths.package).map((d, index) => <path key={index} d={d} />)}
  </svg>;
}
