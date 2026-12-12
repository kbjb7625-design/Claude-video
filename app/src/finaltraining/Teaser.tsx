// ~22s TikTok teaser for the Final Training 2026 reel. Shows the vibe and
// the thank-yous, holds back the farewell + 2027 ending for the full video.
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import {FONT_CSS, SAFE_W, YELLOW, SAFE} from '../theme';
import {
	Ball,
	Chip,
	clamp,
	CutFlash,
	Grade,
	Heart,
	Hook,
	LOGO,
	Progress,
	shadow,
	ShotView,
	Top,
	useFadeOut,
	useSpring,
	Words,
} from './FinalTraining';
import type {Mode, Shot} from './timeline';

type Row = [string, Mode, number, number?];
const SECTIONS: Record<string, Row[]> = {
	hook: [
		['00', 'full', 45, 0.5],
		['01', 'full', 30, 0.45],
		['02', 'full', 45, 0.4],
	],
	montage: [
		['09', 'full', 15, 0.41],
		['14', 'full', 15, 0.26],
		['17', 'card', 15],
		['33', 'full', 15, 0.52],
		['41', 'card', 15],
		['44', 'card', 15],
		['37', 'full', 15, 0.3],
		['63', 'card', 15],
		['73', 'card', 15],
		['77', 'full', 15, 0.64],
		['82', 'full', 15, 0.68],
		['83', 'full', 15, 0.78],
		['71', 'full', 15, 0.8],
		['86', 'card', 15],
		['94', 'card', 15],
		['56', 'card', 15],
	],
	thanks: [
		['26', 'full', 45, 0.27],
		['06', 'card', 45],
		['30', 'card', 45],
	],
	end: [['45', 'bg', 165]],
};

const SHOTS: Shot[] = [];
const SEC: Record<string, {from: number; dur: number}> = {};
let t = 0;
for (const [name, rows] of Object.entries(SECTIONS)) {
	const start = t;
	for (const [key, mode, dur, fx] of rows) {
		SHOTS.push({key, mode, dur, fx, from: t});
		t += dur;
	}
	SEC[name] = {from: start, dur: t - start};
}
export const TEASER_TOTAL = t; // 660 = 22s

const MontageText: React.FC<{dur: number}> = ({dur}) => {
	const fade = useFadeOut(dur, 6);
	const style: React.CSSProperties = {
		fontFamily: 'Anton',
		fontSize: 104,
		lineHeight: 1.05,
		color: 'white',
		textShadow: shadow,
		textTransform: 'uppercase',
	};
	return (
		<Top style={{opacity: fade}}>
			<Words text="Satu sesi lagi." step={4} hl={['sesi']} style={style} />
			<Words text="Satu kenangan lagi." start={60} step={4} hl={['kenangan']} style={style} />
		</Top>
	);
};

const THANKS = ['COACHES', 'PARENTS', 'PELATIH'];

const ThanksFlash: React.FC<{dur: number}> = ({dur}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const chip = useSpring(0, 12);
	const fade = useFadeOut(dur, 6);
	const i = Math.min(THANKS.length - 1, Math.floor(frame / 45));
	const s = spring({frame: frame - i * 45, fps, config: {damping: 10, mass: 0.5}});
	return (
		<AbsoluteFill style={{opacity: fade}}>
			<Top>
				<Chip s={chip}>
					<Heart size={34} />
					TERIMA KASIH
				</Chip>
				<div
					style={{
						marginTop: 14,
						fontFamily: 'Anton',
						fontSize: 170,
						lineHeight: 1,
						color: 'white',
						textShadow: shadow,
						opacity: s,
						transform: `translateY(${(1 - s) * 50}px) scale(${0.8 + s * 0.2})`,
						transformOrigin: 'left center',
					}}
				>
					{THANKS[i]}
				</div>
			</Top>
		</AbsoluteFill>
	);
};

const TeaserEnd: React.FC<{dur: number}> = ({dur}) => {
	const frame = useCurrentFrame();
	const logo = useSpring(2, 10);
	const l1 = useSpring(10, 12);
	const cta = useSpring(30, 11);
	const tag = useSpring(50, 14);
	const pulse = 1 + Math.sin(Math.max(0, frame - 40) / 4.77) * 0.04;
	const out = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
	return (
		<AbsoluteFill style={{opacity: out}}>
			<div style={{position: 'absolute', top: SAFE.top + 30, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<Img
					src={LOGO}
					style={{
						width: 280,
						height: 285,
						transform: `scale(${logo}) rotate(${(1 - logo) * -200}deg)`,
						filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.6))',
					}}
				/>
				<div
					style={{
						marginTop: 26,
						fontFamily: 'Anton',
						fontSize: 120,
						lineHeight: 1.02,
						color: 'white',
						textAlign: 'center',
						textShadow: shadow,
						opacity: l1,
						transform: `translateY(${(1 - l1) * 40}px)`,
					}}
				>
					FINAL TRAINING
					<br />
					<span style={{color: YELLOW, fontSize: 200}}>2026</span>
				</div>
				<div
					style={{
						marginTop: 30,
						display: 'inline-flex',
						alignItems: 'center',
						gap: 16,
						background: 'white',
						color: '#111',
						fontFamily: 'Montserrat',
						fontWeight: 900,
						fontSize: 40,
						padding: '18px 34px',
						borderRadius: 60,
						opacity: cta,
						transform: `scale(${cta * pulse})`,
						boxShadow: '0 8px 26px rgba(0,0,0,0.45)',
					}}
				>
					<Ball size={44} spin={frame * 9} />
					Full video kat Instagram KBJB
				</div>
				<div
					style={{
						marginTop: 40,
						fontFamily: 'Anton',
						fontSize: 58,
						lineHeight: 1.1,
						color: YELLOW,
						textAlign: 'center',
						textShadow: shadow,
						letterSpacing: 2,
						width: SAFE_W + 60,
						opacity: tag,
					}}
				>
					EVERYBODY PLAYS,
					<br />
					NO ONE GETS PAID.
				</div>
			</div>
		</AbsoluteFill>
	);
};

export const Teaser: React.FC = () => (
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
		<Progress total={TEASER_TOTAL} />
		<Sequence from={SEC.hook.from} durationInFrames={SEC.hook.dur}>
			<Hook dur={SEC.hook.dur} />
		</Sequence>
		<Sequence from={SEC.montage.from} durationInFrames={SEC.montage.dur}>
			<MontageText dur={SEC.montage.dur} />
		</Sequence>
		<Sequence from={SEC.thanks.from} durationInFrames={SEC.thanks.dur}>
			<ThanksFlash dur={SEC.thanks.dur} />
		</Sequence>
		<Sequence from={SEC.end.from} durationInFrames={SEC.end.dur}>
			<TeaserEnd dur={SEC.end.dur} />
		</Sequence>
	</AbsoluteFill>
);
