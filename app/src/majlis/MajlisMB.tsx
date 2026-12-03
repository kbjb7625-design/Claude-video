import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Easing,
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
import {FONT_CSS} from '../theme';
import {Bar, C, Line, LogoBug, LowerShade, LOWER_BOTTOM, SAFE, TriStripe} from './kit';

export const FPS = 30;
export const TOTAL = 1560; // 52s, same length and cut points as the approved v1

const m = (f: string) => staticFile(`majlis/${f}`);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Full name and title used across the video.
const MB_NAME = "YAB Dato' Seri Amirudin Shari";
const MB_TITLE = "Dato' Menteri Besar Selangor";

type Shot =
	| {from: number; to: number; kind: 'video'; src: string; at: number}
	| {from: number; to: number; kind: 'photo'; src: string; fit?: 'cover' | 'contain'; pos?: string}
	| {from: number; to: number; kind: 'blur'; src: string};

// Cut points match the v1 edit frame-for-frame so the music hits stay the same.
const SHOTS: Shot[] = [
	{from: 0, to: 90, kind: 'photo', src: 'backdrop.jpg', pos: '50% 45%'},
	{from: 90, to: 120, kind: 'video', src: 'majlis1.mp4', at: 2.45},
	{from: 120, to: 180, kind: 'video', src: 'majlis1.mp4', at: 4.25},
	{from: 180, to: 225, kind: 'photo', src: 'ucapan_ksus.jpg'},
	{from: 225, to: 255, kind: 'video', src: 'majlis1.mp4', at: 6.65},
	{from: 255, to: 278, kind: 'video', src: 'majlis1.mp4', at: 15.25},
	{from: 278, to: 301, kind: 'video', src: 'majlis1.mp4', at: 18.35},
	{from: 301, to: 391, kind: 'photo', src: 'rasmi_mb.jpg', fit: 'contain'},
	{from: 391, to: 451, kind: 'photo', src: 'wakil_kbjb.jpg', fit: 'contain'},
	{from: 451, to: 511, kind: 'photo', src: 'penyerahan.jpg'},
	{from: 511, to: 601, kind: 'photo', src: 'bendera.jpg'},
	{from: 601, to: 736, kind: 'blur', src: 'bendera.jpg'},
	{from: 736, to: 781, kind: 'photo', src: 'selfie.jpg'},
	{from: 781, to: 841, kind: 'photo', src: 'kehadiran_mb.jpg'},
	{from: 841, to: 901, kind: 'video', src: 'majlis1.mp4', at: 8.55},
	{from: 901, to: 961, kind: 'video', src: 'mb_angle2.mp4', at: 3.55},
	{from: 961, to: 1006, kind: 'video', src: 'mb_ucapan.mp4', at: 1.55},
	{from: 1006, to: 1051, kind: 'photo', src: 'mb_belia.jpg', pos: '50% 40%'},
	{from: 1051, to: 1201, kind: 'blur', src: 'kehadiran_mb.jpg'},
	{from: 1201, to: 1321, kind: 'blur', src: 'dua_wakil.jpg'},
	{from: 1321, to: 1381, kind: 'video', src: 'mb_angle2.mp4', at: 20.05},
	{from: 1381, to: 1560, kind: 'blur', src: 'rasmi_mb.jpg'},
];

/* ---------------------------- footage ---------------------------- */

const Photo: React.FC<{src: string; dur: number; fit?: 'cover' | 'contain'; pos?: string}> = ({
	src,
	dur,
	fit = 'cover',
	pos = '50% 50%',
}) => {
	const f = useCurrentFrame();
	const z = interpolate(f, [0, dur], [1.0, 1.07]);
	if (fit === 'contain') {
		// Landscape photo: full frame in the upper-middle, blurred fill behind.
		return (
			<AbsoluteFill style={{backgroundColor: C.navy}}>
				<Img
					src={m(src)}
					style={{
						width: '100%',
						height: '100%',
						objectFit: 'cover',
						filter: 'blur(38px) brightness(0.55)',
						transform: 'scale(1.2)',
					}}
				/>
				<div
					style={{
						position: 'absolute',
						top: 470,
						left: 0,
						width: 1080,
						height: 720,
						overflow: 'hidden',
						boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
					}}
				>
					<Img
						src={m(src)}
						style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}}
					/>
				</div>
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<Img
				src={m(src)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					objectPosition: pos,
					transform: `scale(${z})`,
				}}
			/>
		</AbsoluteFill>
	);
};

const BlurBg: React.FC<{src: string; dur: number}> = ({src, dur}) => {
	const f = useCurrentFrame();
	const z = interpolate(f, [0, dur], [1.15, 1.25]);
	const dim = interpolate(f, [0, 10], [0.3, 0.74], clamp);
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: C.navy}}>
			<Img
				src={m(src)}
				style={{
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					filter: 'blur(26px)',
					transform: `scale(${z})`,
				}}
			/>
			<AbsoluteFill style={{background: C.navy, opacity: dim}} />
		</AbsoluteFill>
	);
};

const Footage: React.FC<{shot: Shot}> = ({shot}) => {
	const dur = shot.to - shot.from;
	if (shot.kind === 'video') {
		return (
			<AbsoluteFill>
				<OffthreadVideo
					src={m(shot.src)}
					trimBefore={Math.round(shot.at * FPS)}
					muted
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
				/>
			</AbsoluteFill>
		);
	}
	if (shot.kind === 'blur') return <BlurBg src={shot.src} dur={dur} />;
	return <Photo src={shot.src} dur={dur} fit={shot.fit} pos={shot.pos} />;
};

/* ---------------------------- overlays ---------------------------- */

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

// 0.0–4.0s — opening: event, MB's full name, date & venue.
const Opening: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} strength={0.85} />
		<Lower>
			<Bar text="Majlis Penyampaian Sumbangan" delay={4} dur={dur} bg={C.green} color={C.navy} size={34} accent={C.white} />
			<Bar text={MB_NAME} delay={12} dur={dur} bg={C.white} color={C.navy} size={46} accent={C.gold} />
			<Bar text={MB_TITLE} delay={19} dur={dur} bg={C.navy} color={C.gold} size={30} weight={800} accent={C.gold} />
			<div style={{height: 8}} />
			<TriStripe delay={26} dur={dur} />
			<Line delay={30} dur={dur} size={34} weight={800}>
				Isnin, 30 November 2026
			</Line>
			<Line delay={34} dur={dur} size={26}>
				Kediaman Rasmi Dato&apos; Menteri Besar Selangor
			</Line>
		</Lower>
	</>
);

// 4.0–7.5s — speech by MB's representative.
const Wakil: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} />
		<Lower gap={8}>
			<Bar text="Ucapan Wakil YAB Dato' Menteri Besar" delay={4} dur={dur} bg={C.green} color={C.navy} size={28} accent={C.white} />
			<Bar text="Tuan Mohd Hidayat bin Mohd Sauffi" delay={10} dur={dur} bg={C.white} color={C.blue} size={40} accent={C.blue} />
			<Bar
				text={`Ketua Setiausaha Sulit kepada ${MB_NAME}`}
				delay={16}
				dur={dur}
				bg={C.navyA}
				color={C.white}
				size={21}
				weight={800}
				upper
			/>
		</Lower>
	</>
);

// 7.5–10.0s — 43 recipients, count-up.
const Penerima: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: f - 2, fps, config: {damping: 15, mass: 0.8}});
	const n = Math.round(interpolate(f, [2, 22], [0, 43], {...clamp, easing: Easing.out(Easing.cubic)}));
	const o = interpolate(f, [dur - 8, dur], [1, 0], clamp);
	return (
		<>
			<LowerShade dur={dur} strength={0.82} />
			<Lower gap={8}>
				<div
					style={{
						fontFamily: 'Anton',
						fontSize: 210,
						lineHeight: 0.95,
						color: C.gold,
						opacity: Math.min(s, o),
						transform: `scale(${0.6 + s * 0.4})`,
						transformOrigin: 'left bottom',
						textShadow: '0 8px 30px rgba(0,0,0,0.5)',
					}}
				>
					{n}
				</div>
				<Bar text="Penerima Sumbangan" delay={8} dur={dur} bg={C.white} color={C.blue} size={42} accent={C.gold} />
				<Line delay={14} dur={dur} size={27}>
					Individu • Agensi Kerajaan • NGO
				</Line>
				<Line delay={17} dur={dur} size={27} style={{marginTop: -6}}>
					Institusi Pendidikan • Masjid &amp; Surau
				</Line>
			</Lower>
		</>
	);
};

// 10.0–15.0s — KBJB representatives with MB.
const WakilKBJB: React.FC<{dur: number}> = ({dur}) => {
	const people = [
		['Encik Mohd Najib Abd Rahman', 'Naib Presiden KBJB'],
		['Puan Nor Ariffah binti Khalid', 'Timbalan Setiausaha KBJB'],
		['Puan Norhanim binti Mohd Kasim', 'Pengurus Kategori U16'],
	];
	return (
		<>
			<div style={{position: 'absolute', top: SAFE.top + 10, left: SAFE.left, display: 'flex', flexDirection: 'column', gap: 8}}>
				<Bar text="Wakil KBJB" delay={4} dur={dur} bg={C.green} color={C.navy} size={46} accent={C.white} />
				<Bar text={`bersama ${MB_NAME}`} delay={10} dur={dur} bg={C.white} color={C.navy} size={28} weight={800} upper={false} accent={C.gold} />
				<Bar text={MB_TITLE} delay={14} dur={dur} bg={C.navyA} color={C.gold} size={24} weight={800} upper={false} />
			</div>
			<Lower gap={6}>
				{people.map(([name, role], k) => (
					<React.Fragment key={name}>
						<Bar text={name} delay={20 + k * 8} dur={dur} bg={C.white} color={C.blue} size={30} accent={C.blue} padY={7} />
						<Bar text={role} delay={24 + k * 8} dur={dur} bg={C.navyA} color={C.white} size={22} weight={600} upper={false} padY={5} style={{marginBottom: 6}} />
					</React.Fragment>
				))}
			</Lower>
		</>
	);
};

// 15.0–17.0s — approval letter handover.
const Surat: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} />
		<Lower gap={8}>
			<Bar text="Penyerahan Surat Kelulusan Sumbangan" delay={3} dur={dur} bg={C.white} color={C.blue} size={34} accent={C.gold} />
			<Bar text="oleh Tuan Mohd Hidayat bin Mohd Sauffi" delay={9} dur={dur} bg={C.navyA} color={C.white} size={24} weight={800} />
		</Lower>
	</>
);

/** Text block revealed line by line. */
const QuoteText: React.FC<{lines: string[]; delay: number; dur: number}> = ({lines, delay, dur}) => (
	<div style={{display: 'flex', flexDirection: 'column'}}>
		{lines.map((l, k) => (
			<Line
				key={k}
				delay={delay + k * 4}
				dur={dur}
				size={48}
				weight={l.startsWith('*') ? 900 : 600}
				color={l.startsWith('*') ? C.gold : C.white}
				style={{lineHeight: 1.38}}
			>
				{l.replace(/^\*/, '')}
			</Line>
		))}
	</div>
);

const QuoteMark: React.FC<{delay: number; color: string}> = ({delay, color}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: f - delay, fps, config: {damping: 10, mass: 0.6}});
	return (
		<div
			style={{
				fontFamily: 'Anton',
				fontSize: 220,
				lineHeight: 0.8,
				height: 120,
				color,
				transform: `scale(${s})`,
				transformOrigin: 'left top',
			}}
		>
			“
		</div>
	);
};

const QuoteCard: React.FC<{
	dur: number;
	lines: string[];
	mark: string;
	attribution: React.ReactNode;
}> = ({dur, lines, mark, attribution}) => (
	<div style={{position: 'absolute', top: 470, left: SAFE.left + 10, width: 1080 - SAFE.left - SAFE.right}}>
		<QuoteMark delay={2} color={mark} />
		<div style={{height: 24}} />
		<QuoteText lines={lines} delay={8} dur={dur} />
		<div style={{height: 34}} />
		<TriStripe delay={8 + lines.length * 4} dur={dur} width={210} />
		<div style={{height: 18}} />
		{attribution}
	</div>
);

// 20.0–24.5s — thank-you from the club, names MB.
const QuoteKelab: React.FC<{dur: number}> = ({dur}) => (
	<QuoteCard
		dur={dur}
		mark={C.green}
		lines={[
			'Terima kasih',
			"*YAB Dato' Seri Amirudin Shari",
			'atas sumbangan bermakna',
			'kepada Kelab Bolasepak',
			'Junior Bangi — kelab yang',
			'diusahakan dan dibangunkan',
			'oleh sukarelawan, kini',
			'memasuki usia 20 tahun.',
		]}
		attribution={
			<Bar text="Kelab Bolasepak Junior Bangi" delay={44} dur={dur} bg={C.green} color={C.navy} size={30} accent={C.white} />
		}
	/>
);

// 26.0–30.0s — MB greeting recipients.
const Menyantuni: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} />
		<Lower gap={8}>
			<Bar text={MB_NAME} delay={4} dur={dur} bg={C.white} color={C.navy} size={40} accent={C.gold} />
			<Bar text={MB_TITLE} delay={10} dur={dur} bg={C.gold} color={C.navy} size={26} weight={900} />
			<Line delay={16} dur={dur} size={30} weight={600}>
				menyantuni para penerima
			</Line>
		</Lower>
	</>
);

// 35.0–40.0s — MB's quote.
const QuoteMB: React.FC<{dur: number}> = ({dur}) => (
	<QuoteCard
		dur={dur}
		mark={C.gold}
		lines={[
			'Besar harapan saya agar',
			'sumbangan-sumbangan ini',
			'dapat meringankan beban',
			'penerima serta membantu',
			'menjayakan pelbagai usaha',
			'pendidikan, kebajikan dan',
			'pembangunan komuniti.',
		]}
		attribution={
			<div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
				<Bar text={MB_NAME} delay={40} dur={dur} bg={C.white} color={C.navy} size={34} accent={C.gold} />
				<Bar text={MB_TITLE} delay={46} dur={dur} bg={C.gold} color={C.navy} size={24} />
			</div>
		}
	/>
);

// 40.0–44.0s — KBJB's commitment.
const QuoteKBJB: React.FC<{dur: number}> = ({dur}) => (
	<QuoteCard
		dur={dur}
		mark={C.green}
		lines={[
			'KBJB amat menghargai',
			'sumbangan ini dan akan',
			'terus melakukan yang',
			'terbaik demi pembangunan',
			'bola sepak dan sukan',
			'untuk negeri Selangor.',
		]}
		attribution={
			<Bar text="Kelab Bolasepak Junior Bangi" delay={34} dur={dur} bg={C.green} color={C.navy} size={30} accent={C.white} />
		}
	/>
);

// 44.0–46.0s — MB's message to the team.
const Pesanan: React.FC<{dur: number}> = ({dur}) => (
	<>
		<LowerShade dur={dur} />
		<Lower gap={8}>
			<Bar text="Pesanan YAB Dato' MB" delay={2} dur={dur} bg={C.white} color={C.blue} size={46} accent={C.gold} />
			<Bar text="untuk pasukan KBJB" delay={7} dur={dur} bg={C.navy} color={C.white} size={30} />
			<Bar text="MYL Kebangsaan • Ipoh • 18–20 Dis" delay={12} dur={dur} bg={C.green} color={C.navy} size={24} />
		</Lower>
	</>
);

// 46.0–52.0s — outro.
const Outro: React.FC<{dur: number}> = ({dur}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const logo = spring({frame: f - 2, fps, config: {damping: 11, mass: 0.7}});
	const title = spring({frame: f - 12, fps, config: {damping: 12, mass: 0.6}});
	const fade = interpolate(f, [dur - 14, dur], [1, 0], clamp);
	const centre: React.CSSProperties = {display: 'flex', justifyContent: 'center'};
	return (
		<AbsoluteFill style={{opacity: fade}}>
			<div style={{position: 'absolute', top: 330, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
				<Img
					src={staticFile('logo.png')}
					style={{
						width: 330,
						height: 330,
						transform: `scale(${logo}) rotate(${(1 - logo) * -160}deg)`,
						filter: 'drop-shadow(0 12px 30px rgba(0,0,0,0.5))',
					}}
				/>
				<div style={{height: 20}} />
				<div
					style={{
						fontFamily: 'Anton',
						fontSize: 128,
						lineHeight: 1,
						color: C.gold,
						letterSpacing: 3,
						opacity: title,
						transform: `translateY(${(1 - title) * 40}px) scale(${0.85 + title * 0.15})`,
						textShadow: '0 8px 30px rgba(0,0,0,0.45)',
					}}
				>
					TERIMA KASIH
				</div>
				<div style={centre}>
					<Bar text={MB_NAME} delay={22} dur={dur + 20} bg={C.white} color={C.navy} size={42} accent={C.gold} />
				</div>
				<div style={centre}>
					<Bar text={MB_TITLE} delay={28} dur={dur + 20} bg={C.gold} color={C.navy} size={28} />
				</div>
				<div style={{height: 18}} />
				<TriStripe delay={36} dur={dur + 20} width={240} />
				<Line delay={40} dur={dur + 20} size={30} weight={600}>
					daripada Kelab Bolasepak Junior Bangi
				</Line>
				<Line delay={46} dur={dur + 20} size={28} weight={800} color={C.green}>
					#DariBangiUntukBangi
				</Line>
			</div>
		</AbsoluteFill>
	);
};

/* ---------------------------- assembly ---------------------------- */

type Ov = {from: number; to: number; C: React.FC<{dur: number}>; bug?: boolean};
const OVERLAYS: Ov[] = [
	{from: 0, to: 120, C: Opening},
	{from: 120, to: 225, C: Wakil},
	{from: 225, to: 301, C: Penerima},
	{from: 301, to: 451, C: WakilKBJB},
	{from: 451, to: 511, C: Surat},
	{from: 601, to: 736, C: QuoteKelab},
	{from: 781, to: 901, C: Menyantuni},
	{from: 1051, to: 1201, C: QuoteMB},
	{from: 1201, to: 1321, C: QuoteKBJB},
	{from: 1321, to: 1381, C: Pesanan},
	{from: 1381, to: 1560, C: Outro},
];

export const MajlisMB: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: C.navy}}>
		<style>{FONT_CSS}</style>
		{SHOTS.map((s, k) => (
			<Sequence key={k} from={s.from} durationInFrames={s.to - s.from}>
				<Footage shot={s} />
			</Sequence>
		))}
		{OVERLAYS.map((o, k) => (
			<Sequence key={k} from={o.from} durationInFrames={o.to - o.from}>
				<o.C dur={o.to - o.from} />
			</Sequence>
		))}
		{/* Crest bug everywhere except the opening and the outro. */}
		<Sequence from={90} durationInFrames={1381 - 90}>
			<LogoBug />
		</Sequence>
		<Audio src={m('audio.wav')} />
	</AbsoluteFill>
);
