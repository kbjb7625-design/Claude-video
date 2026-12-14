import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	OffthreadVideo,
	random,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {Bar, C, Line, TriStripe} from './kit';

export const FPS = 30;
export const m = (f: string) => staticFile(`majlis/${f}`);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const MB_NAME = "YAB Dato' Seri Amirudin Shari";
export const MB_TITLE = "Dato' Menteri Besar Selangor";

// Width / height of the prepared photos, so bands can be sized without loading them.
export const ASPECT: Record<string, number> = {
	'team1.jpg': 4 / 3,
	'team2.jpg': 1066 / 1280,
	'team3.jpg': 2560 / 1706,
	'team4.jpg': 4 / 3,
	'team5.jpg': 16 / 9,
	'team6.jpg': 16 / 9,
	'team7.jpg': 1276 / 779,
	'ipoh_sendoff.jpg': 2000 / 1126,
	'rasmi_mb.jpg': 1.5,
	'wakil_kbjb.jpg': 4 / 3,
	'bendera.jpg': 0.75,
	'penyerahan.jpg': 9 / 16,
	'kehadiran_mb.jpg': 9 / 16,
	'backdrop.jpg': 9 / 16,
	'ucapan_ksus.jpg': 9 / 16,
};

/** Full-bleed photo with a slow push-in. */
export const Photo: React.FC<{src: string; dur: number; pos?: string; from?: number; to?: number}> = ({
	src,
	dur,
	pos = '50% 50%',
	from = 1.0,
	to = 1.08,
}) => {
	const f = useCurrentFrame();
	const z = interpolate(f, [0, dur], [from, to]);
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.navy}}>
			<Img
				src={m(src)}
				style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`}}
			/>
		</AbsoluteFill>
	);
};

/**
 * Landscape photo shown whole as a band across the frame, over a blurred
 * copy of itself. `card` adds a white border and a pop-in (used in the fun video).
 */
export const PhotoBand: React.FC<{
	src: string;
	dur: number;
	top?: number;
	card?: boolean;
	pos?: string;
}> = ({src, dur, top, card = false, pos = '50% 50%'}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const ar = ASPECT[src] ?? 4 / 3;
	const w = card ? 980 : 1080;
	const h = Math.min(w / ar, 1100);
	const y = top ?? (1920 - h) / 2 - 120;
	const z = interpolate(f, [0, dur], [1.0, 1.07]);
	const pop = card ? spring({frame: f, fps, config: {damping: 11, mass: 0.55}}) : 1;
	return (
		<AbsoluteFill style={{backgroundColor: C.navy, overflow: 'hidden'}}>
			<Img
				src={m(src)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					filter: 'blur(36px) brightness(0.55) saturate(1.2)',
					transform: 'scale(1.25)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: y,
					left: (1080 - w) / 2,
					width: w,
					height: h,
					overflow: 'hidden',
					border: card ? '12px solid white' : undefined,
					borderRadius: card ? 18 : 0,
					boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
					transform: `scale(${0.85 + pop * 0.15})`,
					opacity: Math.min(1, pop * 1.6),
				}}
			>
				<Img
					src={m(src)}
					style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`}}
				/>
			</div>
		</AbsoluteFill>
	);
};

/** Video clip from `at` seconds, muted (audio is laid separately). */
export const Clip: React.FC<{src: string; at: number; dur: number; zoom?: [number, number]; origin?: string}> = ({
	src,
	at,
	dur,
	zoom = [1, 1],
	origin = '50% 40%',
}) => {
	const f = useCurrentFrame();
	const z = interpolate(f, [0, dur], zoom);
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: 'black'}}>
			<OffthreadVideo
				src={m(src)}
				trimBefore={Math.round(at * FPS)}
				muted
				style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin}}
			/>
		</AbsoluteFill>
	);
};

/** Blurred, tinted footage background for text cards. */
export const BlurPhoto: React.FC<{src: string; dur: number; tint?: number}> = ({src, dur, tint = 0.72}) => {
	const f = useCurrentFrame();
	const z = interpolate(f, [0, dur], [1.15, 1.25]);
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.navy}}>
			<Img src={m(src)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(26px)', transform: `scale(${z})`}} />
			<AbsoluteFill style={{background: C.navy, opacity: tint}} />
		</AbsoluteFill>
	);
};

/** A quick white flash on a cut, for energy on beat. */
export const Flash: React.FC<{strength?: number}> = ({strength = 0.5}) => {
	const f = useCurrentFrame();
	const o = interpolate(f, [0, 6], [strength, 0], clamp);
	return <AbsoluteFill style={{background: 'white', opacity: o, pointerEvents: 'none'}} />;
};

/** Rounded "sticker" label: straight, pops in with a bounce. */
export const Sticker: React.FC<{
	text: React.ReactNode;
	delay: number;
	dur: number;
	bg: string;
	color: string;
	size: number;
	font?: 'Anton' | 'Montserrat';
	style?: React.CSSProperties;
}> = ({text, delay, dur, bg, color, size, font = 'Montserrat', style}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: f - delay, fps, config: {damping: 9, mass: 0.5}});
	const o = interpolate(f, [dur - 7, dur], [1, 0], clamp);
	if (f < delay) return null;
	return (
		<div
			style={{
				display: 'inline-block',
				background: bg,
				color,
				fontFamily: font,
				fontWeight: font === 'Anton' ? 400 : 900,
				fontSize: size,
				lineHeight: 1.1,
				padding: `${size * 0.22}px ${size * 0.5}px`,
				borderRadius: size * 0.35,
				textTransform: 'uppercase',
				letterSpacing: font === 'Anton' ? 1.5 : 0.5,
				boxShadow: '0 10px 24px rgba(0,0,0,0.35)',
				transform: `scale(${s})`,
				opacity: o,
				whiteSpace: 'nowrap',
				...style,
			}}
		>
			{text}
		</div>
	);
};

/** Big punch words: each word slams in on its own frame. */
export const PunchWords: React.FC<{
	words: {w: string; at: number; color?: string}[];
	dur: number;
	size: number;
	style?: React.CSSProperties;
}> = ({words, dur, size, style}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const o = interpolate(f, [dur - 7, dur], [1, 0], clamp);
	return (
		<div style={{display: 'flex', flexWrap: 'wrap', gap: `0 ${size * 0.26}px`, opacity: o, ...style}}>
			{words.map((x, k) => {
				const s = spring({frame: f - x.at, fps, config: {damping: 10, mass: 0.45}});
				return (
					<span
						key={k}
						style={{
							display: 'inline-block',
							fontFamily: 'Anton',
							fontSize: size,
							lineHeight: 1.02,
							color: x.color ?? 'white',
							textTransform: 'uppercase',
							opacity: f >= x.at ? 1 : 0,
							transform: `scale(${1.3 - s * 0.3})`,
							transformOrigin: 'left bottom',
							textShadow: '0 6px 0 rgba(0,0,0,0.35), 0 10px 30px rgba(0,0,0,0.45)',
						}}
					>
						{x.w}
					</span>
				);
			})}
		</div>
	);
};

/** Karaoke subtitle: words light up in yellow as they are spoken. */
export const Karaoke: React.FC<{text: string; start: number; end: number; size?: number}> = ({
	text,
	start,
	end,
	size = 60,
}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < start - 2 || f > end + 4) return null;
	const words = text.split(' ');
	const weights = words.map((w) => w.replace(/[^\p{L}]/gu, '').length + 2);
	const total = weights.reduce((a, b) => a + b, 0);
	let acc = 0;
	const pop = spring({frame: f - start + 2, fps, config: {damping: 13, mass: 0.5}});
	const out = interpolate(f, [end, end + 4], [1, 0], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				left: 70,
				right: 70,
				bottom: 470,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: `6px ${size * 0.38}px`,
				opacity: out,
				transform: `scale(${0.8 + pop * 0.2})`,
			}}
		>
			{words.map((w, k) => {
				const t0 = start + ((end - start) * acc) / total;
				acc += weights[k];
				const on = f >= t0;
				const s = spring({frame: f - t0, fps, config: {damping: 12, mass: 0.4}});
				return (
					<span
						key={k}
						style={{
							display: 'inline-block',
							fontFamily: 'Montserrat',
							fontWeight: 900,
							fontSize: size,
							lineHeight: 1.15,
							textTransform: 'uppercase',
							color: on ? C.gold : 'white',
							transform: `scale(${on ? 1 + (1 - s) * 0.12 : 1})`,
							textShadow:
								'0 0 1px #000, 3px 3px 0 #0A2A7A, -3px 3px 0 #0A2A7A, 3px -3px 0 #0A2A7A, -3px -3px 0 #0A2A7A, 0 6px 18px rgba(0,0,0,0.6)',
						}}
					>
						{w}
					</span>
				);
			})}
		</div>
	);
};

/** Deterministic confetti burst in the club colours. */
export const Confetti: React.FC<{count?: number; seed?: string; originY?: number}> = ({
	count = 70,
	seed = 'kbjb',
	originY = 700,
}) => {
	const f = useCurrentFrame();
	const cols = [C.red, C.gold, C.blue, C.green, '#ffffff'];
	return (
		<AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
			{new Array(count).fill(0).map((_, i) => {
				const a = random(`${seed}a${i}`) * Math.PI * 2;
				const v = 18 + random(`${seed}v${i}`) * 26;
				const x = 540 + Math.cos(a) * v * f;
				const y = originY + Math.sin(a) * v * f * 0.8 + 0.9 * f * f;
				const r = f * (8 + random(`${seed}r${i}`) * 20);
				const o = interpolate(f, [0, 30, 50], [1, 1, 0], clamp);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: 14,
							height: 26,
							background: cols[i % cols.length],
							transform: `rotate(${r}deg)`,
							opacity: o,
							borderRadius: 3,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

/**
 * White closing card shared by both videos: 20 Tahun "Pride of Bangi" logo,
 * the message, and KitaSelangor.
 */
export const Outro20: React.FC<{dur: number; headline: string; sub?: string}> = ({dur, headline, sub}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const wipe = interpolate(f, [0, 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const logo = spring({frame: f - 6, fps, config: {damping: 12, mass: 0.7}});
	const head = spring({frame: f - 16, fps, config: {damping: 12, mass: 0.6}});
	const ks = spring({frame: f - 40, fps, config: {damping: 14, mass: 0.6}});
	const fade = interpolate(f, [dur - 12, dur], [1, 0], clamp);
	return (
		<AbsoluteFill style={{opacity: fade}}>
			<AbsoluteFill style={{background: 'white', clipPath: `circle(${wipe * 130}% at 50% 50%)`}} />
			<div style={{position: 'absolute', top: 250, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<Img
					src={m('logo20.png')}
					style={{width: 760, transform: `scale(${0.7 + logo * 0.3})`, opacity: logo}}
				/>
				<div style={{height: 40}} />
				<div
					style={{
						fontFamily: 'Anton',
						fontSize: 104,
						lineHeight: 1,
						color: C.red,
						letterSpacing: 2,
						opacity: head,
						transform: `translateY(${(1 - head) * 30}px)`,
						textAlign: 'center',
					}}
				>
					{headline}
				</div>
				<div style={{height: 18}} />
				<Bar text={MB_NAME} delay={24} dur={dur + 30} bg={C.navy} color="white" size={40} accent={C.gold} />
				<div style={{height: 8}} />
				<Bar text={MB_TITLE} delay={30} dur={dur + 30} bg={C.gold} color={C.navy} size={26} />
				{sub ? (
					<>
						<div style={{height: 22}} />
						<Line delay={36} dur={dur + 30} size={30} weight={700} color={C.navy} style={{textShadow: 'none'}}>
							{sub}
						</Line>
					</>
				) : null}
				<div style={{height: 26}} />
				<TriStripe delay={38} dur={dur + 30} width={240} />
				<div style={{height: 50}} />
				<Img src={m('kitaselangor.png')} style={{width: 560, opacity: ks, transform: `scale(${0.8 + ks * 0.2})`}} />
			</div>
		</AbsoluteFill>
	);
};
