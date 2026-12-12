import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	Sequence,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import '../fonts';
import {FONT_CSS, SAFE, SAFE_W, YELLOW, DARK} from '../theme';
import {SEC, SHOTS, TOTAL, Shot} from './timeline';

export const LOGO = staticFile('logo-2026.png');
export const RED = '#E11D2A';
export const shadow = '0 6px 24px rgba(0,0,0,0.6), 0 2px 4px rgba(0,0,0,0.6)';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Card geometry (landscape photos framed on a blurred background).
const CARD_W = 1000;
const CARD_H = Math.round((CARD_W * 9) / 16);
const CARD_CY = 1000;
const BELOW_CARD = CARD_CY + CARD_H / 2 + 34; // where bottom captions sit

export const useSpring = (delay = 0, damping = 14, mass = 0.7) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping, mass}});
};
export const useFadeOut = (dur: number, len = 10) => {
	const frame = useCurrentFrame();
	return interpolate(frame, [dur - len, dur], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});
};

/* ------------------------------ PHOTOS ------------------------------ */

export const ShotView: React.FC<{shot: Shot; index: number}> = ({shot, index}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dir = index % 2 === 0 ? 1 : -1;
	const drift = interpolate(frame, [0, shot.dur], [1.03, 1.03 + Math.min(0.12, shot.dur / 900)]);
	const punch = interpolate(frame, [0, 6], [0.08, 0], {...clamp, easing: Easing.out(Easing.cubic)});
	const src = staticFile(`ft/${shot.key}.jpg`);
	const bg = staticFile(`ft/${shot.key}_bg.jpg`);

	if (shot.mode === 'full') {
		const fx = (shot.fx ?? 0.5) * 100;
		const pan = interpolate(frame, [0, shot.dur], [-1.5 * dir, 1.5 * dir]);
		return (
			<AbsoluteFill style={{overflow: 'hidden', background: 'black'}}>
				<Img
					src={src}
					style={{
						width: '100%',
						height: '100%',
						objectFit: 'cover',
						objectPosition: `${Math.max(0, Math.min(100, fx + pan))}% 50%`,
						transform: `scale(${drift + punch})`,
						transformOrigin: `${fx}% 50%`,
						filter: 'contrast(1.06) saturate(1.18) brightness(1.03)',
					}}
				/>
			</AbsoluteFill>
		);
	}

	const s = spring({frame, fps, config: {damping: 15, mass: 0.6}});
	const tilt = shot.mode === 'bg' ? 0 : dir * 2.2;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: 'black'}}>
			<Img
				src={bg}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					transform: `scale(${1.1 + (drift - 1) * 0.6})`,
				}}
			/>
			{shot.mode === 'tall' ? (
				<div
					style={{
						position: 'absolute',
						left: (1080 - 800) / 2,
						top: 600,
						width: 800,
						height: 1000,
						border: '12px solid white',
						borderRadius: 18,
						overflow: 'hidden',
						boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
						transform: `translateY(${(1 - s) * 120}px) rotate(${tilt * 0.6 * s}deg) scale(${0.92 + s * 0.08})`,
						background: '#111',
					}}
				>
					<Img
						src={src}
						style={{
							width: '100%',
							height: '100%',
							objectFit: 'cover',
							objectPosition: `${(shot.fx ?? 0.5) * 100}% 50%`,
							transform: `scale(${drift})`,
							transformOrigin: `${(shot.fx ?? 0.5) * 100}% 30%`,
							filter: 'contrast(1.06) saturate(1.18) brightness(1.03)',
						}}
					/>
				</div>
			) : null}
			{shot.mode === 'card' ? (
				<div
					style={{
						position: 'absolute',
						left: (1080 - CARD_W) / 2,
						top: CARD_CY - CARD_H / 2,
						width: CARD_W,
						height: CARD_H,
						border: '12px solid white',
						borderRadius: 18,
						overflow: 'hidden',
						boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
						transform: `translateX(${(1 - s) * 140 * dir}px) rotate(${tilt * s}deg) scale(${0.9 + s * 0.1})`,
						background: '#111',
					}}
				>
					<Img
						src={src}
						style={{
							width: '100%',
							height: '100%',
							objectFit: 'cover',
							transform: `scale(${drift})`,
							filter: 'contrast(1.06) saturate(1.18) brightness(1.03)',
						}}
					/>
				</div>
			) : null}
		</AbsoluteFill>
	);
};

export const CutFlash: React.FC = () => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [0, 2, 7], [0.35, 0.2, 0], clamp);
	const x = interpolate(frame, [0, 9], [-400, 1400], clamp);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill style={{background: 'white', opacity: o}} />
			<div
				style={{
					position: 'absolute',
					top: -200,
					left: x,
					width: 240,
					height: 2400,
					transform: 'rotate(18deg)',
					background: `linear-gradient(90deg, transparent, rgba(255,214,10,${o * 1.6}), transparent)`,
					filter: 'blur(20px)',
				}}
			/>
		</AbsoluteFill>
	);
};

export const Grade: React.FC = () => (
	<AbsoluteFill style={{pointerEvents: 'none'}}>
		<AbsoluteFill
			style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.45) 100%)'}}
		/>
		<AbsoluteFill
			style={{
				background:
					'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)',
			}}
		/>
	</AbsoluteFill>
);

export const Progress: React.FC<{total?: number}> = ({total = TOTAL}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				top: SAFE.top - 30,
				left: SAFE.left,
				width: SAFE_W,
				height: 6,
				borderRadius: 3,
				background: 'rgba(255,255,255,0.25)',
				overflow: 'hidden',
			}}
		>
			<div style={{width: `${(frame / total) * 100}%`, height: '100%', background: YELLOW}} />
		</div>
	);
};

/* ------------------------------ TEXT BITS ------------------------------ */

export const Words: React.FC<{
	text: string;
	start?: number;
	step?: number;
	style: React.CSSProperties;
	hl?: string[];
	center?: boolean;
}> = ({text, start = 0, step = 3, style, hl = [], center}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<div
			style={{
				display: 'flex',
				flexWrap: 'wrap',
				gap: '0 0.25em',
				justifyContent: center ? 'center' : 'flex-start',
				...style,
			}}
		>
			{text.split(' ').map((w, i) => {
				const s = spring({frame: frame - start - i * step, fps, config: {damping: 12, mass: 0.6}});
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							opacity: s,
							transform: `translateY(${(1 - s) * 40}px) scale(${0.7 + s * 0.3})`,
							color: hl.includes(w) ? YELLOW : (style.color as string),
						}}
					>
						{w}
					</span>
				);
			})}
		</div>
	);
};

export const Chip: React.FC<{children: React.ReactNode; s: number; color?: string; fg?: string}> = ({
	children,
	s,
	color = YELLOW,
	fg = '#111',
}) => (
	<div
		style={{
			display: 'inline-flex',
			alignItems: 'center',
			gap: 12,
			background: color,
			color: fg,
			fontFamily: 'Montserrat',
			fontWeight: 900,
			fontSize: 32,
			letterSpacing: 3,
			padding: '10px 22px',
			borderRadius: 10,
			opacity: s,
			transform: `translateX(${(1 - s) * -60}px)`,
			boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
		}}
	>
		{children}
	</div>
);

const SubBox: React.FC<{text: string; s: number; top?: number}> = ({text, s, top = BELOW_CARD}) => (
	<div
		style={{
			position: 'absolute',
			top,
			left: SAFE.left,
			maxWidth: SAFE_W,
			background: DARK,
			borderLeft: `8px solid ${YELLOW}`,
			borderRadius: 12,
			padding: '14px 22px',
			fontFamily: 'Montserrat',
			fontWeight: 600,
			fontSize: 38,
			lineHeight: 1.3,
			color: 'white',
			opacity: s,
			transform: `translateY(${(1 - s) * 24}px)`,
		}}
	>
		{text}
	</div>
);

export const Heart: React.FC<{size: number; color?: string}> = ({size, color = RED}) => (
	<svg width={size} height={size} viewBox="0 0 24 24">
		<path
			d="M12 21s-7.5-4.6-10-9.3C.3 8.4 2.2 4.5 6 4.5c2.2 0 3.6 1.2 4.4 2.4h3.2c.8-1.2 2.2-2.4 4.4-2.4 3.8 0 5.7 3.9 4 7.2C19.5 16.4 12 21 12 21z"
			fill={color}
		/>
	</svg>
);

const Check: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 24 24">
		<circle cx="12" cy="12" r="11" fill="#22C55E" />
		<path d="M6.5 12.5l3.5 3.5 7.5-8" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" />
	</svg>
);

export const Ball: React.FC<{size: number; spin: number}> = ({size, spin}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `rotate(${spin}deg)`}}>
		<circle cx="50" cy="50" r="46" fill="white" stroke="#111" strokeWidth="4" />
		<polygon points="50,30 69,44 62,66 38,66 31,44" fill="#111" />
		<path d="M50 30 L50 6 M69 44 L92 36 M62 66 L76 88 M38 66 L24 88 M31 44 L8 36" stroke="#111" strokeWidth="4" />
	</svg>
);

export const Top: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{position: 'absolute', top: SAFE.top + 10, left: SAFE.left, width: SAFE_W, ...style}}>
		{children}
	</div>
);

/* ------------------------------ SECTIONS ------------------------------ */

export const Hook: React.FC<{dur: number}> = ({dur}) => {
	const frame = useCurrentFrame();
	const out = useFadeOut(dur, 8);
	const big = useSpring(10, 9);
	const b = useSpring(62, 10);
	const shake = frame >= 62 && frame < 72 ? Math.sin(frame * 3) * (72 - frame) * 1.2 : 0;
	return (
		<AbsoluteFill style={{opacity: out}}>
			<Top>
				<Words
					text="Training kali ni"
					step={3}
					style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 56, color: 'white', textShadow: shadow}}
				/>
				<div
					style={{
						fontFamily: 'Anton',
						fontSize: 150,
						lineHeight: 1,
						color: YELLOW,
						textShadow: shadow,
						opacity: big,
						transform: `scale(${0.4 + big * 0.6})`,
						transformOrigin: 'left center',
						marginTop: 6,
					}}
				>
					RASA LAIN
				</div>
				<Words
					text="sikit..."
					start={22}
					style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 56, color: 'white', textShadow: shadow}}
				/>
				<div style={{marginTop: 30, transform: `translateX(${shake}px)`}}>
					<div
						style={{
							display: 'inline-block',
							background: 'white',
							color: '#111',
							fontFamily: 'Montserrat',
							fontWeight: 900,
							fontSize: 44,
							padding: '14px 26px',
							borderRadius: 14,
							opacity: b,
							transform: `scale(${0.6 + b * 0.4})`,
							transformOrigin: 'left center',
							boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
						}}
					>
						Sebab ni yang <span style={{color: RED}}>LAST</span> untuk 2026.
					</div>
				</div>
			</Top>
		</AbsoluteFill>
	);
};

const Title: React.FC<{dur: number}> = ({dur}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const logo = useSpring(0, 10);
	const chip = useSpring(26, 14);
	const out = useFadeOut(dur, 10);
	const bar = interpolate(frame, [14, 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const letters = (txt: string, delay: number, color: string, size: number) => (
		<div style={{display: 'flex', justifyContent: 'center', fontFamily: 'Anton', fontSize: size, lineHeight: 1, color, textShadow: shadow}}>
			{txt.split('').map((l, i) => {
				const s = spring({frame: frame - delay - i * 1.5, fps, config: {damping: 11, mass: 0.5}});
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							width: l === ' ' ? size * 0.25 : undefined,
							opacity: s,
							transform: `translateY(${(1 - s) * 70}px) rotate(${(1 - s) * -12}deg)`,
						}}
					>
						{l}
					</span>
				);
			})}
		</div>
	);
	return (
		<AbsoluteFill style={{opacity: out, alignItems: 'center'}}>
			<div style={{position: 'absolute', top: SAFE.top + 40, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<Img
					src={LOGO}
					style={{
						width: 330,
						height: 336,
						transform: `scale(${logo}) rotate(${(1 - logo) * -200}deg)`,
						filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.6))',
					}}
				/>
				<div style={{marginTop: 30}}>{letters('FINAL TRAINING', 8, 'white', 140)}</div>
				<div style={{marginTop: 4}}>{letters('2026', 20, YELLOW, 260)}</div>
				<div style={{height: 8, width: 700 * bar, background: YELLOW, borderRadius: 4, marginTop: 6}} />
				<div style={{marginTop: 26, display: 'flex', alignItems: 'center', gap: 16, opacity: chip}}>
					<Ball size={46} spin={frame * 9} />
					<div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: 'white', textShadow: shadow}}>
						Sabtu, 12 Disember 2026
					</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

const CHECKLIST = ['Warm up', 'Passing', 'Dribbling', 'Shooting', 'Game time', 'Gelak ketawa'];

const Montage: React.FC<{dur: number}> = ({dur}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const fade = useFadeOut(dur, 8);
	const lines = [
		{t: 'Satu sesi lagi.', from: 0, to: 240, hl: ['sesi']},
		{t: 'Satu kenangan lagi.', from: 240, to: 480, hl: ['kenangan']},
		{t: 'Sampai ke whistle terakhir.', from: 480, to: dur, hl: ['whistle']},
	];
	return (
		<AbsoluteFill>
			{lines.map((l, i) => {
				const o = interpolate(frame, [l.to - 8, l.to], [1, 0], clamp);
				return frame >= l.from && frame < l.to ? (
					<Top key={i} style={{opacity: i === lines.length - 1 ? fade : o}}>
						<Sequence from={l.from} layout="none">
							<Words
								text={l.t}
								step={4}
								hl={l.hl}
								style={{fontFamily: 'Anton', fontSize: 104, lineHeight: 1.05, color: 'white', textShadow: shadow, textTransform: 'uppercase'}}
							/>
						</Sequence>
					</Top>
				) : null;
			})}
			<div
				style={{
					position: 'absolute',
					top: BELOW_CARD + 8,
					left: SAFE.left,
					width: SAFE_W,
					display: 'flex',
					flexWrap: 'wrap',
					gap: 12,
					opacity: fade,
				}}
			>
				{CHECKLIST.map((c, i) => {
					const s = spring({frame: frame - 20 - i * 85, fps, config: {damping: 12, mass: 0.6}});
					return (
						<div
							key={c}
							style={{
								display: 'inline-flex',
								alignItems: 'center',
								gap: 10,
								background: DARK,
								border: '2px solid rgba(255,255,255,0.25)',
								color: 'white',
								fontFamily: 'Montserrat',
								fontWeight: 800,
								fontSize: 32,
								padding: '8px 18px 8px 12px',
								borderRadius: 40,
								opacity: s,
								transform: `scale(${0.5 + s * 0.5})`,
							}}
						>
							<Check size={34} />
							{c}
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

const Thanks: React.FC<{dur: number; title: string; sub: string; size?: number}> = ({dur, title, sub, size = 150}) => {
	const frame = useCurrentFrame();
	const chip = useSpring(0, 12);
	const head = useSpring(6, 13);
	const subS = useSpring(22, 16);
	const out = useFadeOut(dur, 10);
	const beat = 1 + Math.max(0, Math.sin((frame / 15) * Math.PI)) * 0.08;
	const wipe = interpolate(frame, [6, 20], [0, 100], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<AbsoluteFill style={{opacity: out}}>
			<Top>
				<Chip s={chip}>
					<span style={{display: 'inline-flex', transform: `scale(${beat})`}}>
						<Heart size={34} />
					</span>
					TERIMA KASIH
				</Chip>
				<div style={{marginTop: 14, clipPath: `inset(-20px ${100 - wipe}% -20px 0)`}}>
					<div
						style={{
							fontFamily: 'Anton',
							fontSize: size,
							lineHeight: 1,
							color: 'white',
							textShadow: shadow,
							transform: `translateX(${(1 - head) * -50}px)`,
						}}
					>
						{title}
					</div>
				</div>
			</Top>
			<SubBox text={sub} s={subS} />
		</AbsoluteFill>
	);
};

const FarewellPart: React.FC<{dur: number; kicker: string; title: React.ReactNode; sub: string; size: number}> = ({
	dur,
	kicker,
	title,
	sub,
	size,
}) => {
	const chip = useSpring(0, 12);
	const head = useSpring(5, 12);
	const subS = useSpring(20, 16);
	const out = useFadeOut(dur, 8);
	return (
		<AbsoluteFill style={{opacity: out}}>
			<Top>
				<Chip s={chip} color="white">
					{kicker}
				</Chip>
				<div
					style={{
						marginTop: 14,
						fontFamily: 'Anton',
						fontSize: size,
						lineHeight: 1.02,
						color: 'white',
						textShadow: shadow,
						opacity: head,
						transform: `translateY(${(1 - head) * 40}px) scale(${0.85 + head * 0.15})`,
						transformOrigin: 'left center',
					}}
				>
					{title}
				</div>
			</Top>
			<SubBox text={sub} s={subS} top={1250} />
		</AbsoluteFill>
	);
};

const Recap: React.FC<{dur: number}> = ({dur}) => {
	const s = useSpring(0, 9);
	const fade = useFadeOut(dur, 4);
	return (
		<AbsoluteFill>
			<Top style={{opacity: fade}}>
				<div
					style={{
						fontFamily: 'Anton',
						fontSize: 150,
						color: YELLOW,
						textShadow: shadow,
						transform: `scale(${0.5 + s * 0.5})`,
						transformOrigin: 'left center',
						opacity: s,
					}}
				>
					YANG LAIN?
				</div>
			</Top>
		</AbsoluteFill>
	);
};

const End: React.FC<{dur: number}> = ({dur}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dark = interpolate(frame, [0, 12], [0, 0.55], clamp);
	const logo = useSpring(2, 10);
	const l1 = useSpring(12, 12);
	const yr = useSpring(20, 8, 0.8);
	const l3 = useSpring(40, 14);
	const tag = useSpring(56, 14);
	const pulse = 1 + Math.sin(Math.max(0, frame - 40) / 4.77) * 0.03; // ~ on the beat
	const out = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
	const ball = interpolate(frame, [20, 50], [-300, 0], {...clamp, easing: Easing.out(Easing.back(1.4))});
	return (
		<AbsoluteFill style={{opacity: out}}>
			<AbsoluteFill style={{background: `rgba(5,8,16,${dark})`}} />
			<div
				style={{
					position: 'absolute',
					top: SAFE.top + 20,
					width: 1080,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
				}}
			>
				<Img
					src={LOGO}
					style={{
						width: 260,
						height: 265,
						transform: `scale(${logo}) rotate(${(1 - logo) * -200}deg)`,
						filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.6))',
					}}
				/>
				<div
					style={{
						marginTop: 26,
						fontFamily: 'Anton',
						fontSize: 130,
						lineHeight: 1,
						color: 'white',
						textShadow: shadow,
						opacity: l1,
						transform: `translateY(${(1 - l1) * 40}px)`,
					}}
				>
					JUMPA LAGI
				</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
					<div
						style={{
							fontFamily: 'Anton',
							fontSize: 290,
							lineHeight: 1,
							color: YELLOW,
							textShadow: shadow,
							opacity: yr,
							transform: `scale(${(0.3 + yr * 0.7) * pulse})`,
						}}
					>
						2027
					</div>
					<div style={{transform: `translateX(${ball}px)`}}>
						<Ball size={110} spin={frame * 8} />
					</div>
				</div>
				<div
					style={{
						marginTop: 10,
						fontFamily: 'Montserrat',
						fontWeight: 800,
						fontSize: 42,
						lineHeight: 1.3,
						color: 'white',
						textAlign: 'center',
						textShadow: shadow,
						width: SAFE_W + 60,
						opacity: l3,
						transform: `translateY(${(1 - l3) * 20}px)`,
					}}
				>
					Rehat cukup-cukup dulu.
					<br />
					Tahun depan kita sambung!
				</div>
				<div
					style={{
						marginTop: 34,
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						gap: 6,
						opacity: tag,
						transform: `scale(${0.8 + tag * 0.2})`,
					}}
				>
					<div style={{fontFamily: 'Anton', fontSize: 66, lineHeight: 1.08, color: YELLOW, textShadow: shadow, letterSpacing: 2, textAlign: 'center'}}>
						EVERYBODY PLAYS,
						<br />
						NO ONE GETS PAID.
					</div>
					<div style={{fontFamily: 'Montserrat', fontWeight: 600, fontSize: 30, color: 'rgba(255,255,255,0.9)', textShadow: shadow}}>
						Kelab Bolasepak Junior Bangi
					</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------ MAIN ------------------------------ */

const at = (name: string) => SEC[name];

export const FinalTraining: React.FC = () => {
	const fw = at('farewell');
	const p1 = 120;
	const p2 = 105;
	return (
		<AbsoluteFill style={{background: 'black'}}>
			<style>{FONT_CSS}</style>
			{SHOTS.map((s, i) => (
				<Sequence key={i} from={s.from} durationInFrames={s.dur}>
					<ShotView shot={s} index={i} />
					{i > 0 ? (
						<Sequence durationInFrames={10}>
							<CutFlash />
						</Sequence>
					) : null}
				</Sequence>
			))}
			<Grade />
			<Progress />

			<Sequence from={at('hook').from} durationInFrames={at('hook').dur}>
				<Hook dur={at('hook').dur} />
			</Sequence>
			<Sequence from={at('title').from} durationInFrames={at('title').dur}>
				<Title dur={at('title').dur} />
			</Sequence>
			<Sequence from={at('montage').from} durationInFrames={at('montage').dur}>
				<Montage dur={at('montage').dur} />
			</Sequence>
			<Sequence from={at('coaches').from} durationInFrames={at('coaches').dur}>
				<Thanks
					dur={at('coaches').dur}
					title="COACHES"
					sub="Untuk setiap sesi, setiap tunjuk ajar & kesabaran yang tak pernah habis. Respect!"
				/>
			</Sequence>
			<Sequence from={at('parents').from} durationInFrames={at('parents').dur}>
				<Thanks
					dur={at('parents').dur}
					title="PARENTS"
					sub="Yang hantar, tunggu & support dari tepi padang sepanjang tahun. Tanpa korang, takde KBJB."
				/>
			</Sequence>
			<Sequence from={at('trainees').from} durationInFrames={at('trainees').dur}>
				<Thanks
					dur={at('trainees').dur}
					title="PELATIH SEMUA"
					size={128}
					sub="Penat, jatuh, bangun balik. Never give up. Kami bangga dengan korang!"
				/>
			</Sequence>
			<Sequence from={fw.from} durationInFrames={p1}>
				<FarewellPart
					dur={p1}
					kicker="UNTUK ABANG-ABANG"
					size={118}
					title={
						<>
							<span style={{color: YELLOW}}>U16</span> YANG DAH
							<br />
							TAMAT KATEGORI
						</>
					}
					sub="Bangga dapat jadi sebahagian dari perjalanan korang bersama KBJB."
				/>
			</Sequence>
			<Sequence from={fw.from + p1} durationInFrames={p2}>
				<FarewellPart
					dur={p2}
					kicker="DAN UNTUK YANG BAKAL KE"
					size={124}
					title={
						<>
							<span style={{color: YELLOW}}>ASRAMA</span> &amp;
							<br />
							<span style={{color: YELLOW}}>SEKOLAH SUKAN</span>
						</>
					}
					sub="Tempat baru, cabaran baru. Kami tahu korang dah ready."
				/>
			</Sequence>
			<Sequence from={fw.from + p1 + p2} durationInFrames={fw.dur - p1 - p2}>
				<FarewellPart
					dur={fw.dur - p1 - p2}
					kicker="NEW ADVENTURE AWAITS"
					size={190}
					title={<span style={{color: YELLOW}}>GOOD LUCK!</span>}
					sub="Sekali KBJB, selamanya keluarga KBJB."
				/>
			</Sequence>
			<Sequence from={at('recap').from} durationInFrames={at('recap').dur}>
				<Recap dur={at('recap').dur} />
			</Sequence>
			<Sequence from={at('end').from} durationInFrames={at('end').dur}>
				<End dur={at('end').dur} />
			</Sequence>
		</AbsoluteFill>
	);
};
