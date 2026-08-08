import React from 'react';
import { styled } from '@mui/material/styles';
import { keyframes } from '@mui/system';

/**
 * "The Vetter" — a hooded monk working the recommender's stacks. A book slides
 * out of the shelf, turns from spine to cover to be examined, earns a green ✓ or
 * a red ✗, then returns; the verdicts alternate across cycles so it reads as
 * *judgment*, not rubber-stamping. This is the "searching the stacks" loading
 * state for the library acquisitions pipeline.
 *
 * Follows the `StirrerIcon` / `LiveDot` pattern: geometry in one `styled('svg')`,
 * every color and motion curve pulled from `theme.tokens` (with Prism-literal
 * fallbacks) so it recolors with the theme, and a static composed frame under
 * `prefers-reduced-motion` or `active={false}` — the book held mid-examine with
 * an approving ✓.
 */

// One full pull → examine → verdict → return. Verdict marks run at 2× so a green
// ✓ and a red ✗ can alternate on successive books.
const CYCLE = 4200;
const VERDICT = CYCLE * 2;

const bookJourney = keyframes`
  0%   { transform: translateX(0)      scaleX(.14); }
  12%  { transform: translateX(0)      scaleX(.14); }
  20%  { transform: translateX(-58px)  scaleX(.14); }
  32%  { transform: translateX(-58px)  scaleX(1); }
  60%  { transform: translateX(-58px)  scaleX(1); }
  72%  { transform: translateX(-58px)  scaleX(.14); }
  84%  { transform: translateX(0)      scaleX(.14); }
  100% { transform: translateX(0)      scaleX(.14); }
`;

// Pops at ~23% (≈ the examine hold, ~1.9s in). The ✗ reuses this with a CYCLE
// delay, landing on the next book's examine.
const verdictPop = keyframes`
  0%,18% { opacity: 0; transform: scale(.3); }
  23%    { opacity: 1; transform: scale(1.25); }
  27%    { transform: scale(1); }
  40%    { opacity: 1; }
  46%,100% { opacity: 0; }
`;

const readLine = keyframes`
  0%,32% { opacity: 0; transform: translateY(0); }
  38%    { opacity: .9; }
  56%    { opacity: .9; }
  60%    { opacity: 0; transform: translateY(7px); }
  100%   { opacity: 0; }
`;

const nod = keyframes`0%,100%{transform:translateY(0) rotate(0)}46%{transform:translateY(1px) rotate(1.5deg)}`;

export interface StacksVetterProps {
  /** Run the animation. Off renders the resolved static frame. Default on — it's a loader. */
  active?: boolean;
  /** Rendered width in px; height is derived to keep the scene ratio (default 220). */
  width?: number;
  className?: string;
}

const RATIO = 137 / 220;

const Svg = styled('svg', { shouldForwardProp: (p) => p !== 'active' })<{ active?: boolean }>(
  ({ theme, active }) => {
    const t = theme.tokens;
    const ink = t?.color.text.secondary ?? theme.palette.text.secondary;
    const inkDim = t?.color.text.disabled ?? theme.palette.text.disabled;
    const accent = t?.color.brand.primary ?? theme.palette.primary.main;
    const ok = t?.color.status.success ?? theme.palette.success.main;
    const no = t?.color.status.error ?? theme.palette.error.main;
    const face = t?.color.surface.sunken ?? theme.palette.background.default;
    const frame = t?.color.border.strong ?? theme.palette.divider;
    const spring = t?.motion.easing.springSettle ?? 'cubic-bezier(0.22,1.24,0.36,1)';
    const easeOut = t?.motion.easing.easeOut ?? 'cubic-bezier(0.16,1,0.3,1)';

    const anim = (kf: string, dur: number, delay = 0, ease = 'ease-in-out'): string | undefined =>
      active ? `${kf} ${dur}ms ${ease} ${delay}ms infinite` : undefined;

    return {
      display: 'block',
      '& .sv-frame': { stroke: frame, strokeWidth: 1.5, fill: 'none', strokeLinecap: 'round' },
      '& .sv-spine': { stroke: inkDim, strokeWidth: 1.3, strokeLinecap: 'round' },
      '& .sv-stroke': {
        stroke: ink,
        strokeWidth: 1.5,
        fill: 'none',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      '& .sv-face': { fill: face },

      // The examined book: base state is the resolved examine pose (cover out);
      // the journey animation only runs when active.
      '& .sv-book': {
        transformBox: 'view-box',
        transformOrigin: '150px 56px',
        transform: 'translateX(-58px) scaleX(1)',
        animation: anim(bookJourney, CYCLE, 0, spring),
      },
      '& .sv-book rect': {
        stroke: accent,
        strokeWidth: 1.6,
        fill: accent,
        fillOpacity: 0.08,
        filter: `drop-shadow(0 0 3px ${accent})`,
      },
      '& .sv-detail': { stroke: inkDim, strokeWidth: 1, fill: 'none' },
      '& .sv-read': {
        stroke: accent,
        strokeWidth: 1.4,
        opacity: 0,
        transformBox: 'view-box',
        animation: anim(readLine, CYCLE, 0, easeOut),
      },

      '& .sv-monk': {
        transformBox: 'view-box',
        transformOrigin: '44px 128px',
        animation: anim(nod, CYCLE, 0, easeOut),
      },

      // Verdicts. ✓ shows in the static frame (opacity 1 base); ✗ hidden until
      // its delayed cycle. Both spring-pop during the examine hold.
      '& .sv-ok': {
        stroke: ok,
        strokeWidth: 2.4,
        fill: 'none',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        transformBox: 'view-box',
        transformOrigin: '111px 37px',
        filter: `drop-shadow(0 0 4px ${ok})`,
        opacity: 1,
        animation: anim(verdictPop, VERDICT, 0, spring),
      },
      '& .sv-no': {
        stroke: no,
        strokeWidth: 2.4,
        fill: 'none',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        transformBox: 'view-box',
        transformOrigin: '111px 38px',
        filter: `drop-shadow(0 0 4px ${no})`,
        opacity: 0,
        animation: anim(verdictPop, VERDICT, CYCLE, spring),
      },

      '@media (prefers-reduced-motion: reduce)': { '& *': { animation: 'none' } },
    };
  }
);

export const StacksVetter: React.FC<StacksVetterProps> = ({
  active = true,
  width = 220,
  className,
}) => (
  <Svg
    active={active}
    className={className}
    width={width}
    height={Math.round(width * RATIO)}
    viewBox="0 0 220 137"
    aria-hidden="true"
    data-testid="stacks-vetter"
    data-active={active ? 'true' : 'false'}
  >
    {/* shelves */}
    <g>
      <path className="sv-frame" d="M126 16 H210" />
      <path className="sv-frame" d="M126 68 H210" />
      <path className="sv-frame" d="M126 120 H210" />
      <path className="sv-frame" d="M126 12 V122" />
      <g className="sv-spine">
        {/* top row, leaving a gap where the examined book sits */}
        <path d="M131 24 V66" />
        <path d="M137 22 V66" />
        <path d="M165 24 V66" />
        <path d="M171 22 V66" />
        <path d="M177 26 V66" />
        <path d="M184 22 V66" />
        <path d="M191 24 V66" />
        <path d="M198 22 V66" />
        <path d="M205 26 V66" />
        {/* bottom row */}
        <path d="M131 78 V118" />
        <path d="M139 74 V118" />
        <path d="M147 76 V118" />
        <path d="M156 74 V118" />
        <path d="M165 78 V118" />
        <path d="M174 74 V118" />
        <path d="M183 76 V118" />
        <path d="M192 74 V118" />
        <path d="M201 78 V118" />
      </g>
    </g>

    {/* monk */}
    <g className="sv-monk">
      <path className="sv-stroke" d="M20 128 L26 78 L58 78 L64 128 Z" />
      <path className="sv-stroke" d="M20 128 H64" />
      <path className="sv-stroke" d="M30 104 H54" />
      <path className="sv-stroke" d="M26 80 Q18 42 42 42 Q66 42 58 80" />
      <ellipse className="sv-face" cx="42" cy="62" rx="8" ry="11" />
      <path className="sv-stroke" d="M56 88 L86 64" />
      <circle className="sv-stroke" cx="88" cy="63" r="3" />
    </g>

    {/* the book being pulled, turned, and vetted */}
    <g className="sv-book" data-testid="vetter-book">
      <rect x="140" y="40" width="20" height="32" rx="1.5" />
      <g className="sv-detail">
        <path d="M144 48 H156" />
        <path d="M144 53 H154" />
        <circle cx="150" cy="63" r="3" />
      </g>
    </g>

    {/* reading tick sweeping the cover during the examine hold */}
    <path className="sv-read" d="M82 51 H102" />

    {/* verdicts */}
    <path className="sv-ok" data-testid="vetter-approve" d="M106 38 l4 4 l8 -10" />
    <path className="sv-no" data-testid="vetter-reject" d="M106 33 l10 10 M116 33 l-10 10" />
  </Svg>
);

export default StacksVetter;
