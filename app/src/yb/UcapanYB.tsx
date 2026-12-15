import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Img,
	interpolate,
	OffthreadVideo,
	Sequence,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import '../fonts';
import {FONT_CSS, YELLOW} from '../theme';

// Simple well-wish video: YB Syahredzan Johan (Ahli Parlimen Bangi)
// for KBJB teams heading to MYL National Finale, Ipoh.
// Original footage as sent, pauses/"okey" trimmed, subtitles + name card + outro.

export const FPS = 30;
export const SPEECH = 331; // public/yb/speech.mp4 (11.03s)
export const OUTRO = 120;
export const TOTAL = SPEECH + OUTRO;

const NAVY = '#0E2A6B';
const BLUE = '#1D4ED8';
const RED = '#E11D2E';

// Jump-cut points inside speech.mp4 (seconds) -> alternate punch-in.
const CUTS = [0, 1.54, 4.64, 7.74, 8.36, 9.3, 10.08, 11.03];

// Subtitle groups with word timings (seconds, relative to speech.mp4).
type W = {t: string; s: number};
const SUBS: {from: number; to: number; words: W[]}[] = [
	{from: 0, to: 1.54, words: [{t: 'Untuk', s: 0.02}, {t: 'KBJB,', s: 0.7}]},
	{
		from: 1.54,
		to: 2.55,
		words: [{t: 'saya', s: 1.6}, {t: 'nak', s: 1.85}, {t: 'ucapkan', s: 2.05}],
	},
	{
		from: 2.55,
		to: 3.63,
		words: [{t: 'selamat', s: 2.55}, {t: 'maju', s: 2.98}, {t: 'jaya,', s: 3.26}],
	},
	{
		from: 3.63,
		to: 4.64,
		words: [{t: 'all', s: 3.64}, {t: 'the', s: 3.82}, {t: 'best', s: 4.0}],
	},
	{
		from: 4.64,
		to: 6.5,
		words: [{t: 'ke', s: 4.68}, {t: 'pertandingan', s: 5.05}, {t: 'Ipoh', s: 5.88}],
	},
	{from: 6.5, to: 8.36, words: [{t: 'MYL', s: 6.58}, {t: 'National', s: 7.74}]},
	{
		from: 8.36,
		to: 9.3,
		words: [
			{t: 'yang', s: 8.39},
			{t: 'akan', s: 8.68},
			{t: 'datang', s: 8.9},
			{t: 'ni.', s: 9.14},
		],
	},
	{from: 9.3, to: 11.03, words: [{t: 'KBJB,', s: 9.36}, {t: 'Hu', s: 10.1}, {t: 'Ha!', s: 10.32}]},
];

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const CornerLogo: React.FC = () => (
	<Img
		src={staticFile('yb/logo_kbjb.png')}
		style={{
			position: 'absolute',
			top: 150,
			right: 56,
			width: 118,
			filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.45))',
		}}
	/>
);

const Pill: React.FC<{
	bg: string;
	color: string;
	children: React.ReactNode;
	size?: number;
	style?: React.CSSProperties;
}> = ({bg, color, children, size = 34, style}) => (
	<div
		style={{
			display: 'inline-block',
			background: bg,
			color,
			fontFamily: 'Montserrat',
			fontWeight: 900,
			fontSize: size,
			letterSpacing: '0.06em',
			padding: '10px 26px',
			borderRadius: 10,
			boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
			...style,
		}}
	>
		{children}
	</div>
);

/* ---------------- SPEECH ---------------- */
const SpeechVideo: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	let idx = 0;
	for (let i = 0; i < CUTS.length - 1; i++) if (t >= CUTS[i]) idx = i;
	const local = frame - CUTS[idx] * FPS;
	const base = idx % 2 === 0 ? 1.0 : 1.16;
	const drift = interpolate(local, [0, 120], [0, 0.03], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: 'black'}}>
			<OffthreadVideo
				src={staticFile('yb/speech.mp4')}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					transform: `scale(${base + drift})`,
					transformOrigin: '50% 30%',
					filter: 'contrast(1.05) saturate(1.08)',
				}}
			/>
			<AbsoluteFill
				style={{
					background:
						'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)',
				}}
			/>
		</AbsoluteFill>
	);
};

// Name card (first ~3.5s), sample-style: bold name + white role pill.
const NAME_DUR = 105;
const NameCard: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const a = spring({frame: frame - 4, fps, config: {damping: 13, mass: 0.6}});
	const b = spring({frame: frame - 10, fps, config: {damping: 13, mass: 0.6}});
	const out = interpolate(frame, [NAME_DUR - 10, NAME_DUR], [1, 0], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				left: 64,
				top: 960,
				opacity: out,
				transform: `translateX(${(1 - out) * -80}px)`,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'flex-start',
				gap: 10,
			}}
		>
			<div
				style={{
					fontFamily: 'Anton',
					fontSize: 116,
					lineHeight: 1,
					color: 'white',
					WebkitTextStroke: `8px ${NAVY}`,
					paintOrder: 'stroke fill',
					transform: `translateX(${(1 - a) * -800}px) rotate(-2deg)`,
					textShadow: '0 8px 24px rgba(0,0,0,0.45)',
				}}
			>
				YB SYAHREDZAN
			</div>
			<div style={{transform: `scale(${b})`, transformOrigin: '0% 50%'}}>
				<Pill bg="white" color={NAVY} size={32} style={{letterSpacing: '0.18em'}}>
					AHLI PARLIMEN BANGI
				</Pill>
			</div>
		</div>
	);
};

const Subtitles: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / FPS;
	const g = SUBS.find((s) => t >= s.from && t < s.to);
	if (!g) return null;
	const local = frame - g.from * FPS;
	const pop = spring({frame: local, fps, config: {damping: 14, mass: 0.5}});
	return (
		<div
			style={{
				position: 'absolute',
				left: 80,
				right: 80,
				top: 1290,
				display: 'flex',
				flexWrap: 'wrap',
				justifyContent: 'center',
				gap: '0 0.28em',
				fontFamily: 'Montserrat',
				fontWeight: 900,
				fontSize: 70,
				lineHeight: 1.15,
				textTransform: 'uppercase',
				textAlign: 'center',
				transform: `translateY(${(1 - pop) * 24}px) scale(${0.92 + pop * 0.08})`,
				opacity: pop,
			}}
		>
			{g.words.map((w, i) => {
				const next = g.words[i + 1]?.s ?? g.to;
				const active = t >= w.s && t < next;
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							color: active ? YELLOW : 'white',
							opacity: t >= w.s ? 1 : 0.55,
							transform: `scale(${active ? 1.06 : 1})`,
							WebkitTextStroke: '10px rgba(0,0,0,0.85)',
							paintOrder: 'stroke fill',
							textShadow: '0 6px 18px rgba(0,0,0,0.5)',
						}}
					>
						{w.t}
					</span>
				);
			})}
		</div>
	);
};

/* ---------------- OUTRO ---------------- */
const CONFETTI = Array.from({length: 34}, (_, i) => {
	const r = (n: number) => {
		const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
		return x - Math.floor(x);
	};
	return {
		x: r(1) * 1080,
		delay: r(2) * 30,
		speed: 9 + r(3) * 8,
		rot: r(4) * 360,
		color: [YELLOW, RED, '#ffffff', '#22C55E', '#3B82F6'][i % 5],
		w: 14 + r(5) * 12,
	};
});

const Outro: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const fadeIn = interpolate(frame, [0, 10], [0, 1], clamp);
	const logo = spring({frame: frame - 4, fps, config: {damping: 11, mass: 0.7}});
	const l1 = spring({frame: frame - 14, fps, config: {damping: 12, mass: 0.6}});
	const l2 = spring({frame: frame - 20, fps, config: {damping: 12, mass: 0.6}});
	const l3 = spring({frame: frame - 28, fps, config: {damping: 13, mass: 0.6}});
	const l4 = spring({frame: frame - 38, fps, config: {damping: 14, mass: 0.6}});
	const endFade = interpolate(frame, [OUTRO - 12, OUTRO], [1, 0], clamp);
	return (
		<AbsoluteFill style={{opacity: fadeIn}}>
			<Img
				src={staticFile('yb/frame_end.jpg')}
				style={{
					position: 'absolute',
					inset: -80,
					width: 1240,
					height: 2080,
					objectFit: 'cover',
					filter: 'blur(30px) saturate(0.6)',
				}}
			/>
			<AbsoluteFill
				style={{
					background: `linear-gradient(180deg, ${BLUE}e0 0%, ${NAVY}f5 70%)`,
				}}
			/>
			{CONFETTI.map((c, i) => {
				const f = frame - 16 - c.delay;
				if (f < 0) return null;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: c.x + Math.sin(f / 8 + i) * 30,
							top: -40 + f * c.speed,
							width: c.w,
							height: c.w * 0.5,
							background: c.color,
							transform: `rotate(${c.rot + f * 9}deg)`,
							opacity: 0.9,
						}}
					/>
				);
			})}
			<AbsoluteFill
				style={{
					opacity: endFade,
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					paddingBottom: 140,
					textAlign: 'center',
				}}
			>
				<Img
					src={staticFile('yb/logo_20tahun_putih.png')}
					style={{
						width: 640,
						transform: `scale(${logo})`,
						filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.4))',
					}}
				/>
				<div
					style={{
						marginTop: 50,
						fontFamily: 'Anton',
						fontSize: 104,
						lineHeight: 1.0,
						color: 'white',
						opacity: l1,
						transform: `translateY(${(1 - l1) * 60}px)`,
						textShadow: '0 8px 24px rgba(0,0,0,0.45)',
					}}
				>
					SEMOGA BERJAYA,
				</div>
				<div
					style={{
						fontFamily: 'Anton',
						fontSize: 124,
						lineHeight: 1.05,
						color: YELLOW,
						opacity: l2,
						transform: `translateY(${(1 - l2) * 60}px) scale(${0.9 + l2 * 0.1})`,
						textShadow: '0 8px 24px rgba(0,0,0,0.45)',
					}}
				>
					PASUKAN KBJB!
				</div>
				<div style={{marginTop: 26, transform: `scale(${l3})`}}>
					<Pill bg={RED} color="white" size={42}>
						JUMPA DI IPOH!
					</Pill>
				</div>
				<div
					style={{
						marginTop: 20,
						fontFamily: 'Montserrat',
						fontWeight: 800,
						fontSize: 32,
						color: 'white',
						letterSpacing: '0.08em',
						opacity: l3,
					}}
				>
					MYL NATIONAL FINALE • 18–20 DIS 2026
				</div>
				<div
					style={{
						marginTop: 60,
						fontFamily: 'Montserrat',
						fontWeight: 600,
						fontSize: 38,
						color: 'rgba(255,255,255,0.92)',
						opacity: l4,
						transform: `translateY(${(1 - l4) * 30}px)`,
					}}
				>
					Terima kasih,{' '}
					<span style={{fontWeight: 900, color: YELLOW}}>YB Syahredzan!</span>
					<div
						style={{
							marginTop: 8,
							fontWeight: 800,
							fontSize: 28,
							letterSpacing: '0.16em',
							color: 'rgba(255,255,255,0.85)',
						}}
					>
						AHLI PARLIMEN BANGI
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/* ---------------- SOUND ---------------- */
const sfx = (n: string) => staticFile(`sfx/${n}.mp3`);

const Sound: React.FC = () => (
	<>
		<Audio
			src={staticFile('music/bgm.mp3')}
			volume={(f) =>
				interpolate(
					f,
					[0, 10, SPEECH - 6, SPEECH + 8, TOTAL - 20, TOTAL],
					[0, 0.1, 0.1, 0.55, 0.55, 0],
					clamp,
				)
			}
		/>
		<Sequence from={8} durationInFrames={30}>
			<Audio src={sfx('3115')} volume={0.3} />
		</Sequence>
		<Sequence from={SPEECH} durationInFrames={OUTRO}>
			<Audio
				src={sfx('610')}
				volume={(f) => interpolate(f, [0, 12, OUTRO - 30, OUTRO], [0, 0.25, 0.25, 0], clamp)}
			/>
		</Sequence>
		<Sequence from={SPEECH + 4} durationInFrames={100}>
			<Audio src={sfx('2350')} volume={0.35} />
		</Sequence>
	</>
);

export const UcapanYB: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: 'black'}}>
		<style>{FONT_CSS}</style>
		<Sequence from={0} durationInFrames={SPEECH}>
			<SpeechVideo />
			<Sequence durationInFrames={NAME_DUR}>
				<NameCard />
			</Sequence>
			<Subtitles />
			<CornerLogo />
		</Sequence>
		<Sequence from={SPEECH - 2} durationInFrames={OUTRO + 2}>
			<Outro />
		</Sequence>
		<Sound />
	</AbsoluteFill>
);
