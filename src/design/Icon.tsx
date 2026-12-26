/** Small pictures for buttons, drawn with one line. */
export const ICONS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  back: 'M19 12H5M11 6l-6 6 6 6',
  person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6',
  calm: 'M4 12h16',
  lively: 'M3 14c2.5-6 5-6 6 0s3.5 6 6 0 3.5-6 6-3',
  night: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',
  day: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  micOff: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M4 3l16 18',
  camera: 'M5 6.5h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM15 11l6-3.5v9L15 13',
  cameraOff: 'M5 6.5h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM15 11l6-3.5v9L15 13M4 3l16 18',
  phone: 'M8.8 4H6a2 2 0 0 0-2 2.2A15.8 15.8 0 0 0 17.8 20a2 2 0 0 0 2.2-2v-2.8l-4.3-1.7-1.7 2a12 12 0 0 1-5.5-5.5l2-1.7z',
  hangUp: 'M3 14.5c5.2-4.7 12.8-4.7 18 0l-2 3-4-1.5v-2.6a11 11 0 0 0-6 0V16l-4 1.5z',
  mail: 'M4 5.5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM3.5 7l8.5 6.5L20.5 7',
  hint: 'M9.5 18.5h5M10.5 21.5h3M12 2.5a6.3 6.3 0 0 0-3.8 11.3c.8.6 1.3 1.3 1.3 2.2h5c0-.9.5-1.6 1.3-2.2A6.3 6.3 0 0 0 12 2.5z',
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M9 6v12M15 6v12',
  desk: 'M4 17h16M6 17a6 6 0 0 1 12 0M12 11V8M9.5 8h5M3 20.5h18',
  sound: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
}

export const Icon = ({ name, className = 'size-5' }: { name: keyof typeof ICONS; className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[name]} /></svg>
)
