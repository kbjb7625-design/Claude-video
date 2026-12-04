import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import '../fonts';
import {FONT_CSS} from '../theme';
import {Bar, C, LogoBug, LowerShade, LOWER_BOTTOM, SAFE} from './kit';
import {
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
	Photo,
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
export const TOTAL_B = s(27);

type Shot = {from: number; to: number; el: (dur: number) => React.ReactNode; flash?: boolean; confetti?: boolean};

const SHOTS: Shot[] = [
	// Cold open: "Teruskan berjuang untuk nama Bangi!"
	{from: 0, to: s(2), el: (d) => <Clip src="mb_angle2.mp4" at={25.7} dur={d} zoom={[1.18, 1.1]} origin="50% 35%" />},
	// Title
	{from: s(2), to: s(4.5), el: (d) => <Clip src="mb_angle2.mp4" at={11.5} dur={d} zoom={[1.0, 1.06]} />, flash: true},
	// The ask
	{from: s(4.5), to: s(8.2), el: (d) => <Clip src="mb_angle2.mp4" at={6.0} dur={d} />, flash: true},
	// The message — two cameras + the players.
	{from: s(8.2), to: s(9.2), el: (d) => <Clip src="mb_angle2.mp4" at={A2(8.2)} dur={d} />},
	{from: s(9.2), to: s(9.7), el: (d) => <PhotoBand src="team5.jpg" dur={d} card />, flash: true},
	{from: s(9.7), to: s(10.2), el: (d) => <PhotoBand src="team4.jpg" dur={d} card />, flash: true},
	{from: s(10.2), to: s(11.2), el: (d) => <PhotoBand src="team6.jpg" dur={d} card />, flash: true},
	{from: s(11.2), to: s(12.7), el: (d) => <Clip src="mb_4k_full.mp4" at={K4(11.2)} dur={d} zoom={[1.0, 1.05]} />},
	{from: s(12.7), to: s(13.7), el: (d) => <Clip src="mb_angle2.mp4" at={A2(12.7)} dur={d} zoom={[1.05, 1.1]} />},
	{from: s(13.7), to: s(14.5), el: (d) => <PhotoBand src="team1.jpg" dur={d} card />, flash: true, confetti: true},
	{from: s(14.5), to: s(15.3), el: (d) => <PhotoBand src="team7.jpg" dur={d} card />, flash: true},
	{from: s(15.3), to: s(16.3), el: (d) => <Photo src="team2.jpg" dur={d} pos="50% 55%" />, flash: true},
	{from: s(16.3), to: s(18.2), el: (d) => <Clip src="mb_angle2.mp4" at={A2(16.3)} dur={d} zoom={[1.0, 1.15]} origin="50% 30%" />},
	{from: s(18.2), to: s(19.2), el: (d) => <PhotoBand src="team3.jpg" dur={d} card />, flash: true},
	{from: s(19.2), to: s(20.4), el: (d) => <Clip src="mb_4k_full.mp4" at={K4(19.2)} dur={d} />},
	// Send-off
	{from: s(20.4), to: s(23.4), el: (d) => <Photo src="team1.jpg" dur={d} pos="50% 60%" from={1.05} to={1.15} />, flash: true, confetti: true},
];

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
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,30,92,0.25) 0%, rgba(8,30,92,0.15) 35%, rgba(8,30,92,0.9) 70%)'}} />
		<div style={{position: 'absolute', left: SAFE.left, right: SAFE.right - 80, bottom: LOWER_BOTTOM + 10}}>
			<PunchWords
				dur={dur + 10}
				size={120}
				words={[
					{w: 'Semoga', at: 3},
					{w: 'berjaya,', at: 9},
					{w: 'Pasukan', at: 16, color: C.gold},
					{w: 'KBJB!', at: 22, color: C.gold},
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
	<Outro20 dur={dur} headline="Terima Kasih, Dato'!" sub="atas pesanan semangat untuk pemain KBJB" />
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
				{sh.confetti ? <Confetti seed={`c${k}`} originY={sh.from > s(20) ? 1000 : 760} /> : null}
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
		<Sequence from={s(20.4)} durationInFrames={s(3)}>
			<SendOff dur={s(3)} />
		</Sequence>
		<Sequence from={s(2)} durationInFrames={s(21.4)}>
			<LogoBug />
		</Sequence>
		<Sequence from={s(23.4)} durationInFrames={TOTAL_B - s(23.4)}>
			<OutroB dur={TOTAL_B - s(23.4)} />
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
