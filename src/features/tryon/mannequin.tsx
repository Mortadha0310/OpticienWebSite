/**
 * A drawn mannequin to try frames without a photo. Line drawing in ink on the
 * silvered ground. Eye centres are fixed (MANNEQUIN_EYES) so frames sit exactly.
 */
export const MANNEQUIN = { width: 400, height: 480 } as const;
export const MANNEQUIN_EYES = { left: { x: 158, y: 226 }, right: { x: 242, y: 226 } } as const;

export function Mannequin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 480" className={className} aria-hidden fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {/* Shoulders and neck */}
      <path d="M40 480c8-62 52-92 112-104l18-4v-40" />
      <path d="M360 480c-8-62-52-92-112-104l-18-4v-40" />
      <path d="M170 372c18 14 42 14 60 0" strokeOpacity="0.5" />
      {/* Face */}
      <path d="M200 92c-62 0-100 46-100 122 0 34 6 64 18 90 18 38 48 60 82 60s64-22 82-60c12-26 18-56 18-90 0-76-38-122-100-122Z" fill="var(--paper)" />
      {/* Ears */}
      <path d="M101 214c-14-6-24 4-22 20 2 18 10 32 26 34" />
      <path d="M299 214c14-6 24 4 22 20-2 18-10 32-26 34" />
      {/* Hair */}
      <path d="M100 206c-6-78 34-126 100-128 66 2 106 50 100 128-10-40-34-66-70-76-26 16-70 22-112 14-10 16-16 38-18 62Z" fill="var(--ink)" fillOpacity="0.9" />
      {/* Brows */}
      <path d="M132 198c14-8 32-9 46-4" strokeWidth="3" />
      <path d="M268 198c-14-8-32-9-46-4" strokeWidth="3" />
      {/* Eyes */}
      <path d="M140 228c10-10 26-10 36 0-10 8-26 8-36 0Z" fill="var(--white)" />
      <circle cx="158" cy="226" r="4.5" fill="var(--ink)" stroke="none" />
      <path d="M224 228c10-10 26-10 36 0-10 8-26 8-36 0Z" fill="var(--white)" />
      <circle cx="242" cy="226" r="4.5" fill="var(--ink)" stroke="none" />
      {/* Nose and mouth */}
      <path d="M200 236c-2 22-8 40-16 50 8 6 22 6 32 0" strokeOpacity="0.7" />
      <path d="M176 318c16 10 32 10 48 0" />
    </svg>
  );
}
