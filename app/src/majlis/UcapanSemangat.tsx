import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import {FONT_CSS} from '../theme';
import {Bar, C, LogoBug, LowerShade, LOWER_BOTTOM, SAFE} from './kit';
import {
	BlurPhoto,
	clamp,
	Clip,
	Confetti,
	Flash,
	FPS,
	Karaoke,
	m,
	MB_NAME,
	MB_TITLE,
	Outro20,
	PhotoBand,
	PunchWords,
	Sticker,
} from './shared';

// Video B — Ucapan Semangat Dato' MB untuk pemain KBJB. Fun, less formal.
// Speech audio is from the close-up camera (mb_angle2). During the speech,
// video time maps to that clip as a2 = t + 9.50; the wide 4K camera is a2 - 19.47.
const s = (sec: number) => Math.round(sec * FPS);
const A2 = (t: number) => t + 9.5; // clip time (s) for video time t during the speech
const K4 = (t: number) => A2(t) - 19.47; // wide camera
export const TOTAL_B = s(33.8);

// The five squads going to Ipoh, in the club's order. `rc` frames the photo in the
// roll-call card, `mo` in the small mosaic card (both object-position).
type Team = {src: string; ar: number; label: string; bg: string; fg: string; rc: string; mo: string};
const TEAMS: Team[] = [
	{src: 'ipoh_u8.jpg', ar: 1119 / 1406, label: 'U8', bg: '#13203A', fg: '#F5A91B', rc: '50% 92%', mo: '50% 79%'},
	{src: 'ipoh_u10.jpg', ar: 1200 / 1600, label: 'U10', bg: '#114D2E', fg: '#F5A91B', rc: '50% 94%', mo: '50% 97%'},
	{src: 'ipoh_storm.jpg', ar: 4 / 3, label: 'U14 · Storm', bg: '#13203A', fg: '#F5A91B', rc: '50% 50%', mo: '50% 70%'},
	{src: 'ipoh_hurricane.jpg', ar: 1.5, label: 'U14 · Hurricane', bg: '#F5A91B', fg: '#13203A', rc: '50% 50%', mo: '50% 50%'},
	{src: 'ipoh_u16.jpg', ar: 1.5, label: 'U16', bg: '#13203A', fg: '#F5A91B', rc: '50% 50%', mo: '50% 50%'},
];

// After the speech the music lifts and each squad gets two beats (Life of Riley's
// strong hits land at these video times).
const RC_START = 20.4;
const RC_CUTS = [20.83, 21.99, 23.18, 24.35, 25.53, 26.7];
const SEND_END = 30.23;

type Shot = {from: number; to: number; el: (dur: number) => React.ReactNode; flash?: boolean; confetti?: boolean};

const SHOTS: Shot[] = [
	// Cold open: "Teruskan berjuang untuk nama Bangi!"
	{from: 0, to: s(2), el: (d) => <Clip src="mb_angle2.mp4" at={25.7} dur={d} zoom={[1.18, 1.1]} origin="50% 35%" />},
	// Title
	{from: s(2), to: s(4.5), el: (d) => <Clip src="mb_angle2.mp4" at={11.5} dur={d} zoom={[1.0, 1.06]} />, flash: true},
	// The ask
	{from: s(4.5), to: s(8.2), el: (d) => <Clip src="mb_angle2.mp4" at={6.0} dur={d} />, flash: true},
	// The message: Dato' MB stays on screen; the squads appear on "tahniah".
	{from: s(8.2), to: s(10.2), el: (d) => <Clip src="mb_angle2.mp4" at={A2(8.2)} dur={d} zoom={[1.0, 1.06]} />},
	{from: s(10.2), to: s(12.7), el: (d) => <Clip src="mb_4k_full.mp4" at={K4(10.2)} dur={d} zoom={[1.0, 1.05]} />},
	{from: s(12.7), to: s(13.7), el: (d) => <Clip src="mb_angle2.mp4" at={A2(12.7)} dur={d} zoom={[1.05, 1.1]} />},
	{from: s(13.7), to: s(16.3), el: (d) => <Mosaic dur={d} />, flash: true, confetti: true},
	{from: s(16.3), to: s(18.2), el: (d) => <Clip src="mb_angle2.mp4" at={A2(16.3)} dur={d} zoom={[1.0, 1.15]} origin="50% 30%" />, flash: true},
	{from: s(18.2), to: s(RC_START), el: (d) => <Clip src="mb_4k_full.mp4" at={K4(18.2)} dur={d} zoom={[1.0, 1.05]} />},
	// "Pesanan ini untuk mereka" — roll-call of the five squads.
	{from: s(RC_START), to: s(RC_CUTS[0]), el: (d) => <BlurPhoto src="ipoh_sendoff.jpg" dur={d} tint={0.6} />, flash: true},
	...TEAMS.map((tm, k): Shot => ({
		from: s(RC_CUTS[k]),
		to: s(RC_CUTS[k + 1]),
		el: (d) => <TeamCard team={tm} dur={d} />,
		flash: true,
	})),
	// Send-off from the club
	{
		from: s(RC_CUTS[5]),
		to: s(SEND_END),
		el: (d) => <PhotoBand src="ipoh_sendoff.jpg" dur={d} card top={300} />,
		flash: true,
		confetti: true,
	},
];

/** All five squads pop in as small cards on "tahniah". */
const Mosaic: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const W = 450;
	const H = 300;
	const spots = [
		[75, 260],
		[555, 260],
		[75, 590],
		[555, 590],
		[315, 920],
	];
	return (
		<AbsoluteFill>
			<BlurPhoto src="ipoh_sendoff.jpg" dur={dur} tint={0.55} />
			{TEAMS.map((tm, k) => {
				const at = 1 + k * 7;
				const p = spring({frame: f - at, fps, config: {damping: 11, mass: 0.5}});
				const z = interpolate(f, [0, dur], [1.0, 1.06]);
				if (f < at) return null;
				return (
					<div
						key={k}
						style={{
							position: 'absolute',
							left: spots[k][0],
							top: spots[k][1],
							width: W,
							height: H,
							border: '8px solid white',
							borderRadius: 16,
							overflow: 'hidden',
							boxShadow: '0 18px 40px rgba(0,0,0,0.5)',
							transform: `scale(${0.6 + p * 0.4})`,
							opacity: Math.min(1, p * 1.6),
						}}
					>
						<Img
							src={m(tm.src)}
							style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: tm.mo, transform: `scale(${z})`}}
						/>
						<div style={{position: 'absolute', left: 10, bottom: 10}}>
							<Sticker text={tm.label} delay={at + 4} dur={dur + 10} bg={tm.bg} color={tm.fg} size={26} font="Anton" />
						</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

/** One squad: the whole photo as a card (nobody cropped out), its name below. */
const TeamCard: React.FC<{team: Team; dur: number}> = ({team, dur}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const W = 980;
	const top = 380;
	const h = Math.min(W / team.ar, 820);
	const pop = spring({frame: f, fps, config: {damping: 12, mass: 0.5}});
	const z = interpolate(f, [0, dur], [1.0, 1.05]);
	return (
		<AbsoluteFill style={{backgroundColor: C.navy, overflow: 'hidden'}}>
			<Img
				src={m(team.src)}
				style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(36px) brightness(0.5) saturate(1.2)', transform: 'scale(1.25)'}}
			/>
			<div
				style={{
					position: 'absolute',
					top,
					left: (1080 - W) / 2,
					width: W,
					height: h,
					overflow: 'hidden',
					border: '12px solid white',
					borderRadius: 18,
					boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
					transform: `scale(${0.88 + pop * 0.12})`,
				}}
			>
				<Img
					src={m(team.src)}
					style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: team.rc, transform: `scale(${z})`}}
				/>
			</div>
			<div style={{position: 'absolute', top: top + h + 36, width: 1080, display: 'flex', justifyContent: 'center'}}>
				<Sticker text={team.label} delay={3} dur={dur + 10} bg={team.bg} color={team.fg} size={team.label.length > 6 ? 84 : 120} font="Anton" />
			</div>
		</AbsoluteFill>
	);
};

const RollHeader: React.FC<{dur: number}> = ({dur}) => (
	<div style={{position: 'absolute', top: SAFE.top, left: SAFE.left}}>
		<Sticker text="Pesanan ini untuk mereka" delay={1} dur={dur} bg="white" color={C.navy} size={44} />
	</div>
);

// Subtitle lines (video time, seconds) — timed from the speech audio.
const SUBS: [string, number, number][] = [
	['Kepada semua pelatih-pelatih dan pemain', 8.33, 10.13],
	['di bawah Kelab Bolasepak Junior Bangi,', 10.23, 12.58],
	['saya ucapkan selamat berjaya,', 12.73, 13.63],
	['tahniah kerana telah mencapai beberapa kejayaan.', 13.78, 16.28],
	['Teruskan berjuang untuk nama Bangi', 16.38, 18.13],
	['dan juga nama Selangor.', 18.23, 19.08],
	['Terima kasih.', 19.23, 20.18],
];

const ColdOpen: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} strength={0.6} />
		<div style={{position: 'absolute', left: SAFE.left, right: SAFE.right - 120, bottom: LOWER_BOTTOM + 10}}>
			<PunchWords
				dur={dur}
				size={112}
				words={[
					{w: 'Teruskan', at: s(0.12)},
					{w: 'berjuang', at: s(0.55)},
					{w: 'untuk', at: s(1.0)},
					{w: 'nama', at: s(1.22)},
					{w: 'Bangi!', at: s(1.45), color: C.gold},
				]}
			/>
		</div>
	</>
);

const Title: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} strength={0.8} />
		<div
			style={{
				position: 'absolute',
				left: SAFE.left,
				bottom: LOWER_BOTTOM,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'flex-start',
				gap: 12,
			}}
		>
			<Sticker text="Pesanan khas" delay={2} dur={dur} bg={C.gold} color={C.navy} size={58} font="Anton" />
			<Bar text={MB_NAME} delay={9} dur={dur} bg="white" color={C.navy} size={42} accent={C.red} />
			<Bar text={MB_TITLE} delay={13} dur={dur} bg={C.navy} color={C.gold} size={26} />
			<Sticker text="untuk pemain KBJB" delay={20} dur={dur} bg={C.red} color="white" size={40} />
		</div>
	</>
);

// Chat-bubble for the question asked off-camera, typed out.
const Ask: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const text = "Nak minta Dato' wish sikit untuk pasukan kami, Dato'.";
	const pop = spring({frame: f - 3, fps, config: {damping: 11, mass: 0.5}});
	const chars = Math.round(interpolate(f, [6, 6 + s(2.6)], [0, text.length], clamp));
	const o = interpolate(f, [dur - 6, dur], [1, 0], clamp);
	return (
		<>
			<LowerShade dur={dur} strength={0.55} />
			<div
				style={{
					position: 'absolute',
					left: SAFE.left,
					bottom: LOWER_BOTTOM + 20,
					width: 820,
					opacity: o,
					transform: `scale(${pop})`,
					transformOrigin: 'left bottom',
				}}
			>
				<Sticker text="Wakil KBJB" delay={0} dur={dur + 10} bg={C.green} color={C.navy} size={30} style={{marginBottom: 12}} />
				<div
					style={{
						position: 'relative',
						background: 'white',
						borderRadius: 34,
						borderBottomLeftRadius: 6,
						padding: '26px 34px',
						fontFamily: 'Montserrat',
						fontWeight: 800,
						fontSize: 46,
						lineHeight: 1.25,
						color: C.navy,
						boxShadow: '0 16px 40px rgba(0,0,0,0.4)',
						minHeight: 120,
					}}
				>
					{text.slice(0, chars)}
					<span style={{opacity: chars < text.length && Math.floor(f / 8) % 2 === 0 ? 1 : 0, color: C.red}}>|</span>
				</div>
			</div>
		</>
	);
};

const SendOff: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur + 10} strength={0.7} />
		<div style={{position: 'absolute', left: SAFE.left, right: SAFE.right - 80, bottom: LOWER_BOTTOM + 10}}>
			<PunchWords
				dur={dur + 10}
				size={120}
				words={[
					{w: 'Semoga', at: 6},
					{w: 'berjaya,', at: 12},
					{w: 'Pasukan', at: 19, color: C.gold},
					{w: 'KBJB!', at: 25, color: C.gold},
				]}
			/>
			<div style={{height: 20}} />
			<Sticker text="Jumpa di Ipoh!" delay={34} dur={dur + 10} bg={C.red} color="white" size={36} />
			<div style={{height: 12}} />
			<Sticker text="MYL Peringkat Kebangsaan • 18–20 Dis 2026" delay={42} dur={dur + 10} bg="white" color={C.navy} size={26} />
		</div>
	</>
);

const OutroB: React.FC<{dur: number}> = ({dur}) => (
	<Outro20 dur={dur} headline="Terima Kasih, Dato'!" sub="atas sumbangan & pesanan semangat untuk KBJB" />
);

// Music: ducks under every spoken line, opens up between them.
const musicVolume = (f: number) =>
	interpolate(
		f,
		[0, s(1.9), s(2.1), s(4.4), s(4.6), s(20.3), s(20.6), TOTAL_B - s(1.5), TOTAL_B],
		[0.26, 0.26, 1.0, 1.0, 0.2, 0.2, 1.0, 1.0, 0],
		clamp,
	);

export const UcapanSemangat: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: C.navy}}>
		<style>{FONT_CSS}</style>
		{SHOTS.map((sh, k) => (
			<Sequence key={k} from={sh.from} durationInFrames={sh.to - sh.from}>
				{sh.el(sh.to - sh.from)}
				{sh.flash ? (
					<Sequence durationInFrames={8}>
						<Flash strength={0.5} />
					</Sequence>
				) : null}
				{sh.confetti ? <Confetti seed={`c${k}`} originY={sh.from > s(20) ? 800 : 700} /> : null}
			</Sequence>
		))}

		<Sequence from={0} durationInFrames={s(2)}>
			<ColdOpen dur={s(2)} />
		</Sequence>
		<Sequence from={s(2)} durationInFrames={s(2.5)}>
			<Title dur={s(2.5)} />
		</Sequence>
		<Sequence from={s(4.5)} durationInFrames={s(3.7)}>
			<Ask dur={s(3.7)} />
		</Sequence>
		<Sequence from={s(8.2)} durationInFrames={s(12.2)}>
			<LowerShade dur={s(12.2)} strength={0.6} />
		</Sequence>
		{SUBS.map(([t, a, b], k) => (
			<Karaoke key={k} text={t} start={s(a)} end={s(b)} size={t.length > 34 ? 54 : 62} />
		))}
		<Sequence from={s(RC_START)} durationInFrames={s(RC_CUTS[5]) - s(RC_START)}>
			<RollHeader dur={s(RC_CUTS[5]) - s(RC_START)} />
		</Sequence>
		<Sequence from={s(RC_CUTS[5])} durationInFrames={s(SEND_END) - s(RC_CUTS[5])}>
			<SendOff dur={s(SEND_END) - s(RC_CUTS[5])} />
		</Sequence>
		<Sequence from={s(2)} durationInFrames={s(SEND_END) - s(2)}>
			<LogoBug />
		</Sequence>
		<Sequence from={s(SEND_END)} durationInFrames={TOTAL_B - s(SEND_END)}>
			<OutroB dur={TOTAL_B - s(SEND_END)} />
		</Sequence>

		{/* Speech: cold-open line, the ask, then the full message. */}
		<Sequence from={3} durationInFrames={s(1.9)}>
			<Audio src={m('speech.wav')} trimBefore={s(25.8)} volume={(f) => interpolate(f, [0, 3, s(1.9) - 4, s(1.9)], [0, 1, 1, 0], clamp)} />
		</Sequence>
		<Sequence from={s(4.5)} durationInFrames={s(3.7)}>
			<Audio src={m('speech.wav')} trimBefore={s(6.0)} volume={(f) => interpolate(f, [0, 3, s(3.7) - 5, s(3.7)], [0, 1, 1, 0], clamp)} />
		</Sequence>
		<Sequence from={s(8.2)} durationInFrames={s(12.2)}>
			<Audio src={m('speech.wav')} trimBefore={s(17.7)} volume={(f) => interpolate(f, [0, 3, s(12.2) - 6, s(12.2)], [0, 1, 1, 0], clamp)} />
		</Sequence>
		{/* "Life of Riley" — Kevin MacLeod (incompetech.com), CC BY 4.0. Lifts at 2s. */}
		<Audio src={m('riley.mp3')} trimBefore={s(17.39)} volume={musicVolume} />
	</AbsoluteFill>
);
