import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';

// KBJB crest colours + a deep navy for formal panels.
// Palette sampled from the KBJB 20 Tahun "Pride of Bangi" logo.
export const C = {
	navy: '#0A2A7A',
	navyA: 'rgba(8,30,92,0.88)',
	blue: '#1550B8',
	green: '#8DC63F',
	gold: '#FED201',
	red: '#E30714',
	white: '#FFFFFF',
};

// Reels / TikTok UI-safe area on 1080x1920.
export const SAFE = {top: 250, bottom: 450, left: 70, right: 170};
export const LOWER_BOTTOM = SAFE.bottom + 20;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 wipe-in at `delay`, 1→0 wipe-out ending at `dur`. */
export const useWipe = (delay: number, dur: number, inLen = 11, outLen = 9) => {
	const f = useCurrentFrame();
	const i = interpolate(f, [delay, delay + inLen], [0, 1], {
		...clamp,
		easing: Easing.out(Easing.cubic),
	});
	const o = interpolate(f, [dur - outLen, dur], [1, 0], {
		...clamp,
		easing: Easing.in(Easing.cubic),
	});
	return {i, o};
};

type BarProps = {
	text: React.ReactNode;
	delay: number;
	dur: number;
	bg: string;
	color: string;
	size: number;
	weight?: number;
	accent?: string;
	upper?: boolean;
	padX?: number;
	padY?: number;
	letterSpacing?: number;
	style?: React.CSSProperties;
};

/**
 * Straight broadcast-style label: a coloured accent block lands first, the bar
 * wipes open behind it, then the text rises into place with a little spring.
 * No rotation, so it stays formal; the motion keeps it lively.
 */
export const Bar: React.FC<BarProps> = ({
	text,
	delay,
	dur,
	bg,
	color,
	size,
	weight = 900,
	accent,
	upper = true,
	padX = 22,
	padY = 10,
	letterSpacing = 0.5,
	style,
}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {i, o} = useWipe(delay + 3, dur);
	const acc = spring({frame: f - delay, fps, config: {damping: 13, mass: 0.5}});
	const t = spring({frame: f - delay - 7, fps, config: {damping: 12, mass: 0.6}});
	const reveal = Math.min(i, o);
	if (f < delay) return null;
	return (
		<div style={{display: 'flex', alignItems: 'stretch', ...style}}>
			{accent ? (
				<div
					style={{
						width: 12,
						background: accent,
						transform: `scaleY(${acc * (o > 0 ? 1 : 0)})`,
						opacity: o,
						transformOrigin: 'bottom',
					}}
				/>
			) : null}
			<div
				style={{
					background: bg,
					clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`,
					padding: `${padY}px ${padX}px`,
					overflow: 'hidden',
				}}
			>
				<div
					style={{
						fontFamily: 'Montserrat',
						fontWeight: weight,
						fontSize: size,
						lineHeight: 1.12,
						color,
						letterSpacing,
						textTransform: upper ? 'uppercase' : 'none',
						transform: `translateY(${(1 - t) * 110}%)`,
						whiteSpace: 'nowrap',
					}}
				>
					{text}
				</div>
			</div>
		</div>
	);
};

/** Red / blue / yellow stripes from the crest's swoosh, drawn on in sequence. */
export const TriStripe: React.FC<{delay: number; dur: number; width?: number}> = ({
	delay,
	dur,
	width = 260,
}) => {
	const f = useCurrentFrame();
	const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
	const cols = [C.red, C.blue, C.gold];
	return (
		<div style={{display: 'flex', gap: 6, opacity: out}}>
			{cols.map((c, k) => {
				const w = interpolate(f, [delay + k * 3, delay + k * 3 + 12], [0, 1], {
					...clamp,
					easing: Easing.out(Easing.cubic),
				});
				return <div key={k} style={{height: 7, width: (width / 3) * w, background: c}} />;
			})}
		</div>
	);
};

/** Plain text line that fades and slides up (for secondary info). */
export const Line: React.FC<{
	children: React.ReactNode;
	delay: number;
	dur: number;
	size: number;
	weight?: number;
	color?: string;
	style?: React.CSSProperties;
}> = ({children, delay, dur, size, weight = 600, color = C.white, style}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: f - delay, fps, config: {damping: 16, mass: 0.6}});
	const o = interpolate(f, [dur - 8, dur], [1, 0], clamp);
	return (
		<div
			style={{
				fontFamily: 'Montserrat',
				fontWeight: weight,
				fontSize: size,
				lineHeight: 1.3,
				color,
				opacity: Math.min(s, o),
				transform: `translateY(${(1 - s) * 26}px)`,
				textShadow: '0 2px 10px rgba(0,0,0,0.55)',
				...style,
			}}
		>
			{children}
		</div>
	);
};

/** Bottom-weighted gradient so lower-thirds read on any footage. */
export const LowerShade: React.FC<{dur: number; strength?: number}> = ({dur, strength = 0.75}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [0, 8, dur - 8, dur], [0, 1, 1, 0], clamp);
	return (
		<AbsoluteFill
			style={{
				opacity: o,
				background: `linear-gradient(180deg, rgba(8,30,92,0) 45%, rgba(8,30,92,${strength}) 82%, rgba(8,30,92,${strength}) 100%)`,
			}}
		/>
	);
};

/** Club crest bug, top-right, pops in with a spin. */
export const LogoBug: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
	return (
		<Img
			src={staticFile('logo.png')}
			style={{
				position: 'absolute',
				top: 64,
				right: 56,
				width: 118,
				height: 118,
				transform: `scale(${s}) rotate(${(1 - s) * -90}deg)`,
				filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.45))',
			}}
		/>
	);
};
