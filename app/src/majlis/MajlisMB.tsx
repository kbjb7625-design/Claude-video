import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import '../fonts';
import {FONT_CSS} from '../theme';
import {Bar, C, Line, LogoBug, LowerShade, LOWER_BOTTOM, SAFE, TriStripe} from './kit';
import {
	clamp,
	Clip,
	Flash,
	FPS,
	m,
	MB_NAME,
	MB_TITLE,
	Outro20,
	Photo,
	PhotoBand,
	PunchWords,
	Sticker,
} from './shared';

// Video A — Highlight Majlis Penyampaian Sumbangan (music bed from the approved v1).
// The track is 120 BPM with a downbeat every ~1s from 0.43s; cuts land on D(n).
const D = (n: number) => Math.round((0.43 + 0.9986 * n) * FPS);
export const TOTAL_A = 1500; // 50s (music ends ~49s)

type Shot = {from: number; to: number; el: (dur: number) => React.ReactNode; flash?: boolean};

const SHOTS: Shot[] = [
	// HOOK — kids first, then MB.
	{from: 0, to: D(1), el: (d) => <Photo src="team1.jpg" dur={d} pos="50% 60%" from={1.12} to={1.02} />},
	{from: D(1), to: D(2), el: (d) => <Photo src="team2.jpg" dur={d} pos="50% 55%" />, flash: true},
	{from: D(2), to: D(4), el: (d) => <Clip src="majlis1.mp4" at={8.55} dur={d} zoom={[1.05, 1.12]} />, flash: true},
	// CONTEXT
	{from: D(4), to: D(6), el: (d) => <Photo src="backdrop.jpg" dur={d} pos="50% 45%" />, flash: true},
	{from: D(6), to: D(7), el: (d) => <Clip src="majlis1.mp4" at={2.45} dur={d} />},
	// KSUS
	{from: D(7), to: D(9), el: (d) => <Clip src="majlis1.mp4" at={4.25} dur={d} />},
	{from: D(9), to: D(10), el: (d) => <Photo src="ucapan_ksus.jpg" dur={d} />},
	// 43 PENERIMA (others as background)
	{from: D(10), to: D(11), el: (d) => <Clip src="majlis1.mp4" at={6.65} dur={d} />},
	{from: D(11), to: D(12), el: (d) => <Clip src="majlis1.mp4" at={18.35} dur={d} />},
	// KBJB MOMENT
	{from: D(12), to: D(15), el: (d) => <Photo src="penyerahan.jpg" dur={d} pos="50% 40%" />, flash: true},
	{from: D(15), to: D(17), el: (d) => <Photo src="bendera.jpg" dur={d} pos="50% 55%" />},
	{from: D(17), to: D(23), el: (d) => <PhotoBand src="rasmi_mb.jpg" dur={d} top={420} />},
	// MB
	{from: D(23), to: D(23) + 45, el: (d) => <Photo src="kehadiran_mb.jpg" dur={d} pos="50% 35%" />},
	{from: D(23) + 45, to: D(26), el: (d) => <Clip src="mb_angle2.mp4" at={3.55} dur={d} />},
	{from: D(26), to: D(32), el: (d) => <Clip src="mb_4k_full.mp4" at={0.2} dur={d} zoom={[1.0, 1.08]} origin="50% 30%" />},
	// DROP — the players this contribution is for.
	...['team5.jpg', 'team6.jpg', 'team3.jpg', 'team4.jpg', 'team7.jpg', 'team2.jpg', 'team1.jpg'].map(
		(src, i): Shot => ({
			from: D(32 + i),
			to: D(33 + i),
			el: (d) => <PhotoBand src={src} dur={d} top={330} />,
			flash: true,
		}),
	),
	// TEASER for video B
	{from: D(39), to: D(42), el: (d) => <Clip src="mb_angle2.mp4" at={20.05} dur={d} zoom={[1.0, 1.06]} />, flash: true},
];

/* ------------------------------ overlays ------------------------------ */

const Lower: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 10}) => (
	<div
		style={{
			position: 'absolute',
			left: SAFE.left,
			bottom: LOWER_BOTTOM,
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'flex-start',
			gap,
		}}
	>
		{children}
	</div>
);

const Hook: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const second = f >= D(2);
	return (
		<>
			<LowerShade dur={dur} strength={0.7} />
			<div style={{position: 'absolute', left: SAFE.left, right: SAFE.right - 60, bottom: LOWER_BOTTOM + 20}}>
				{!second ? (
					<PunchWords
						dur={D(2)}
						size={150}
						words={[
							{w: 'Dari', at: 4},
							{w: 'padang', at: 10},
							{w: 'Bangi…', at: 18, color: C.gold},
						]}
					/>
				) : (
					<Sequence from={D(2)} layout="none">
						<PunchWords
							dur={dur - D(2)}
							size={118}
							words={[
								{w: '…ke', at: 2},
								{w: 'Kediaman', at: 7},
								{w: 'Rasmi', at: 12},
								{w: "Dato' MB!", at: 18, color: C.gold},
							]}
						/>
					</Sequence>
				)}
			</div>
		</>
	);
};

const Context: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} strength={0.85} />
		<Lower gap={10}>
			<Bar text="Majlis Penyampaian Sumbangan" delay={3} dur={dur} bg={C.red} color="white" size={34} accent={C.gold} />
			<Bar text={MB_NAME} delay={9} dur={dur} bg="white" color={C.navy} size={46} accent={C.gold} />
			<Bar text={MB_TITLE} delay={14} dur={dur} bg={C.navy} color={C.gold} size={30} weight={800} />
			<div style={{height: 6}} />
			<TriStripe delay={20} dur={dur} />
			<Line delay={22} dur={dur} size={34} weight={800}>
				Isnin, 30 November 2026
			</Line>
		</Lower>
	</>
);

const Ksus: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} />
		<Lower gap={8}>
			<Bar text="Ucapan Wakil YAB Dato' Menteri Besar" delay={4} dur={dur} bg={C.gold} color={C.navy} size={28} />
			<Bar text="Tuan Mohd Hidayat bin Mohd Sauffi" delay={9} dur={dur} bg="white" color={C.navy} size={42} accent={C.red} />
			<Bar text="Ketua Setiausaha Sulit Dato' Menteri Besar Selangor" delay={14} dur={dur} bg={C.navyA} color="white" size={21} weight={800} />
		</Lower>
	</>
);

const Penerima: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: f, fps, config: {damping: 14, mass: 0.7}});
	const n = Math.round(interpolate(f, [0, 16], [0, 43], {...clamp, easing: Easing.out(Easing.cubic)}));
	const o = interpolate(f, [dur - 6, dur], [1, 0], clamp);
	return (
		<>
			<LowerShade dur={dur} strength={0.82} />
			<Lower gap={8}>
				<div
					style={{
						fontFamily: 'Anton',
						fontSize: 220,
						lineHeight: 0.92,
						color: C.gold,
						opacity: Math.min(s, o),
						transform: `scale(${0.6 + s * 0.4})`,
						transformOrigin: 'left bottom',
						textShadow: '0 8px 30px rgba(0,0,0,0.5)',
					}}
				>
					{n}
				</div>
				<Bar text="Penerima Sumbangan" delay={5} dur={dur} bg="white" color={C.navy} size={44} accent={C.red} />
				<Line delay={10} dur={dur} size={27}>
					Individu • Agensi Kerajaan • NGO • Institusi Pendidikan • Masjid &amp; Surau
				</Line>
			</Lower>
		</>
	);
};

const KbjbPenerima: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} strength={0.85} />
		<div style={{position: 'absolute', top: SAFE.top + 20, left: SAFE.left}}>
			<Sticker text="KBJB antara penerimanya!" delay={2} dur={dur} bg={C.green} color={C.navy} size={50} />
		</div>
		<Lower gap={8}>
			<Bar text="Penyerahan Surat Kelulusan Sumbangan" delay={16} dur={dur} bg="white" color={C.navy} size={34} accent={C.gold} />
			<Bar text="kepada Kelab Bolasepak Junior Bangi" delay={22} dur={dur} bg={C.green} color={C.navy} size={28} />
			<Bar text="oleh Tuan Mohd Hidayat bin Mohd Sauffi" delay={28} dur={dur} bg={C.navyA} color="white" size={24} weight={800} />
		</Lower>
	</>
);

const Bendera: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} />
		<Lower gap={8}>
			<Sticker text="#PrideOfBangi" delay={3} dur={dur} bg={C.gold} color={C.navy} size={40} />
			<Line delay={9} dur={dur} size={30} weight={700}>
				Wakil KBJB bersama Tuan Mohd Hidayat bin Mohd Sauffi
			</Line>
		</Lower>
	</>
);

// Six seconds on one photo: header first, names one by one, then a long hold.
const WakilKBJB: React.FC<{dur: number}> = ({dur}) => {
	const people = [
		['Encik Mohd Najib Abd Rahman', 'Naib Presiden KBJB'],
		['Puan Nor Ariffah binti Khalid', 'Timbalan Setiausaha KBJB'],
		['Puan Norhanim binti Mohd Kasim', 'Pengurus Kategori U16'],
	];
	return (
		<>
			<div style={{position: 'absolute', top: SAFE.top, left: SAFE.left, display: 'flex', flexDirection: 'column', gap: 8}}>
				<Bar text="Wakil KBJB" delay={4} dur={dur} bg={C.green} color={C.navy} size={50} accent="white" />
				<Bar text={`bersama ${MB_NAME}`} delay={10} dur={dur} bg="white" color={C.navy} size={30} weight={800} upper={false} accent={C.gold} />
			</div>
			<Lower gap={6}>
				{people.map(([name, role], k) => (
					<React.Fragment key={name}>
						<Bar text={name} delay={24 + k * 16} dur={dur} bg="white" color={C.navy} size={31} accent={C.red} padY={7} />
						<Bar text={role} delay={29 + k * 16} dur={dur} bg={C.navyA} color="white" size={23} weight={600} upper={false} padY={5} style={{marginBottom: 6}} />
					</React.Fragment>
				))}
			</Lower>
		</>
	);
};

const Menyantuni: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} />
		<Lower gap={8}>
			<Bar text={MB_NAME} delay={4} dur={dur} bg="white" color={C.navy} size={42} accent={C.gold} />
			<Bar text={MB_TITLE} delay={9} dur={dur} bg={C.gold} color={C.navy} size={26} />
			<Line delay={14} dur={dur} size={32} weight={700}>
				menyantuni para penerima
			</Line>
		</Lower>
	</>
);

const QuoteMB: React.FC<{dur: number}> = ({dur}) => {
	const lines = [
		'“Besar harapan saya agar',
		'sumbangan-sumbangan ini',
		'dapat meringankan beban',
		'penerima serta membantu',
		'menjayakan pelbagai usaha',
		'pendidikan, kebajikan dan',
		'pembangunan komuniti.”',
	];
	return (
		<>
			<LowerShade dur={dur} strength={0.92} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,30,92,0) 30%, rgba(8,30,92,0.55) 50%)'}} />
			<div style={{position: 'absolute', left: SAFE.left, bottom: LOWER_BOTTOM}}>
				{lines.map((l, k) => (
					<Line key={k} delay={6 + k * 4} dur={dur} size={44} weight={700} style={{lineHeight: 1.36}}>
						{l}
					</Line>
				))}
				<div style={{height: 22}} />
				<Bar text={MB_NAME} delay={40} dur={dur} bg="white" color={C.navy} size={32} accent={C.gold} />
				<div style={{height: 6}} />
				<Bar text={MB_TITLE} delay={45} dur={dur} bg={C.gold} color={C.navy} size={22} />
			</div>
		</>
	);
};

// Drop: one stable panel while the players' photos change on every beat.
const UntukMereka: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const panel = spring({frame: f, fps, config: {damping: 15, mass: 0.6}});
	const o = interpolate(f, [dur - 8, dur], [1, 0], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 1130,
				opacity: o,
				transform: `translateY(${(1 - panel) * 80}px)`,
				padding: `0 ${SAFE.left}px`,
			}}
		>
			<Sticker text="Untuk mereka" delay={0} dur={dur + 20} bg={C.red} color="white" size={40} font="Anton" />
			<div style={{height: 16}} />
			<Line delay={6} dur={dur + 20} size={40} weight={900}>
				Sumbangan ini amat dihargai &amp; amat membantu KBJB,
			</Line>
			<Line delay={12} dur={dur + 20} size={30} weight={600} style={{marginTop: 4}}>
				kelab berasaskan komuniti yang digerakkan oleh sukarelawan.
			</Line>
			<div style={{height: 18}} />
			<Bar text={`Terima kasih, ${MB_NAME}!`} delay={110} dur={dur + 20} bg={C.gold} color={C.navy} size={30} upper={false} />
		</div>
	);
};

const Teaser: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} strength={0.85} />
		<Lower gap={10}>
			<Sticker text="Akan datang" delay={2} dur={dur} bg={C.red} color="white" size={34} />
			<Bar text="Pesanan khas Dato' MB" delay={8} dur={dur} bg="white" color={C.navy} size={46} accent={C.gold} />
			<Bar text="untuk pemain KBJB" delay={13} dur={dur} bg={C.green} color={C.navy} size={32} />
			<Line delay={20} dur={dur} size={30} weight={800}>
				Tonton di video seterusnya ▶
			</Line>
		</Lower>
	</>
);

type Ov = {from: number; to: number; C: React.FC<{dur: number}>};
const OVERLAYS: Ov[] = [
	{from: 0, to: D(4), C: Hook},
	{from: D(4), to: D(7), C: Context},
	{from: D(7), to: D(10), C: Ksus},
	{from: D(10), to: D(12), C: Penerima},
	{from: D(12), to: D(15), C: KbjbPenerima},
	{from: D(15), to: D(17), C: Bendera},
	{from: D(17), to: D(23), C: WakilKBJB},
	{from: D(23), to: D(26), C: Menyantuni},
	{from: D(26), to: D(32), C: QuoteMB},
	{from: D(32), to: D(39), C: UntukMereka},
	{from: D(39), to: D(42), C: Teaser},
];

const OutroA: React.FC<{dur: number}> = ({dur}) => (
	<Outro20 dur={dur} headline="Terima Kasih" sub="daripada Kelab Bolasepak Junior Bangi" />
);

export const MajlisMB: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: C.navy}}>
		<style>{FONT_CSS}</style>
		{SHOTS.map((s, k) => (
			<Sequence key={k} from={s.from} durationInFrames={s.to - s.from}>
				{s.el(s.to - s.from)}
				{s.flash ? (
					<Sequence durationInFrames={8}>
						<Flash strength={0.45} />
					</Sequence>
				) : null}
			</Sequence>
		))}
		{OVERLAYS.map((o, k) => (
			<Sequence key={k} from={o.from} durationInFrames={o.to - o.from}>
				<o.C dur={o.to - o.from} />
			</Sequence>
		))}
		<Sequence from={D(4)} durationInFrames={D(42) - D(4)}>
			<LogoBug />
		</Sequence>
		<Sequence from={D(42)} durationInFrames={TOTAL_A - D(42)}>
			<OutroA dur={TOTAL_A - D(42)} />
		</Sequence>
		<Audio
			src={m('audio.wav')}
			volume={(f) => interpolate(f, [0, TOTAL_A - 45, TOTAL_A - 5], [1, 1, 0], clamp)}
		/>
	</AbsoluteFill>
);
