import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import '../fonts';
import {FONT_CSS} from '../theme';
import {Bar, C} from './kit';
import {m, MB_NAME, MB_TITLE, Sticker} from './shared';

// Cover images (render a late frame so every pop-in has settled).
// Key text stays inside the centre 1080x1440 so the 3:4 profile-grid crop keeps it.
const HOLD = 9999;
export const COVER_FRAME = 80;

const Crest: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 150, style}) => (
	<Img src={m('../logo.png')} style={{width: size, height: size, filter: 'drop-shadow(0 6px 16px rgba(0,0,0,0.45))', ...style}} />
);

const Big: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({
	children,
	size,
	color = 'white',
	style,
}) => (
	<div
		style={{
			fontFamily: 'Anton',
			fontSize: size,
			lineHeight: 0.98,
			color,
			textTransform: 'uppercase',
			textShadow: '0 6px 0 rgba(0,0,0,0.3), 0 12px 34px rgba(0,0,0,0.5)',
			...style,
		}}
	>
		{children}
	</div>
);

const Fill: React.FC<{src: string; pos?: string; blur?: boolean}> = ({src, pos = '50% 50%', blur}) => (
	<Img
		src={m(src)}
		style={{
			position: 'absolute',
			inset: 0,
			width: '100%',
			height: '100%',
			objectFit: 'cover',
			objectPosition: pos,
			filter: blur ? 'blur(34px) brightness(0.5)' : undefined,
			transform: blur ? 'scale(1.25)' : undefined,
		}}
	/>
);

/* ---------- Video A, option 1: the official photo with MB ---------- */
export const CoverA1: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: C.navy}}>
		<style>{FONT_CSS}</style>
		<Fill src="rasmi_mb.jpg" blur />
		<div style={{position: 'absolute', top: 470, left: 0, width: 1080, height: 720, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}}>
			<Fill src="rasmi_mb.jpg" />
		</div>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,30,92,0) 58%, rgba(8,30,92,0.95) 72%)'}} />
		<div style={{position: 'absolute', top: 280, left: 70, right: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
			<Sticker text="KBJB antara 43 penerima" delay={0} dur={HOLD} bg={C.green} color={C.navy} size={46} />
			<Crest size={150} />
		</div>
		<div style={{position: 'absolute', top: 1215, left: 70, right: 70}}>
			<Big size={150}>
				Terima kasih <span style={{color: C.gold}}>Dato&apos; MB!</span>
			</Big>
			<div style={{height: 22}} />
			<Bar text={MB_NAME} delay={0} dur={HOLD} bg="white" color={C.navy} size={40} accent={C.red} />
			<div style={{height: 8}} />
			<Bar text="Majlis Penyampaian Sumbangan • 30 Nov 2026" delay={0} dur={HOLD} bg={C.gold} color={C.navy} size={25} />
		</div>
	</AbsoluteFill>
);

/* ---------- Video A, option 2: players + the handover, split ---------- */
export const CoverA2: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: C.navy}}>
		<style>{FONT_CSS}</style>
		<div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 900, overflow: 'hidden'}}>
			<Fill src="team1.jpg" pos="50% 65%" />
		</div>
		<div style={{position: 'absolute', top: 1020, left: 0, width: 1080, height: 900, overflow: 'hidden'}}>
			<Fill src="rasmi_mb.jpg" pos="50% 40%" />
		</div>
		<div style={{position: 'absolute', top: 760, left: 0, width: 1080, height: 400, background: C.navy, boxShadow: '0 0 60px rgba(0,0,0,0.6)'}} />
		<div style={{position: 'absolute', top: 760, left: 0, width: 1080, height: 12, display: 'flex'}}>
			<div style={{flex: 1, background: C.red}} />
			<div style={{flex: 1, background: C.blue}} />
			<div style={{flex: 1, background: C.gold}} />
		</div>
		<Crest size={140} style={{position: 'absolute', top: 280, right: 70}} />
		<div style={{position: 'absolute', top: 800, left: 70, right: 70}}>
			<Big size={112}>
				Dari padang Bangi…
			</Big>
			<Big size={112} color={C.gold}>
				…ke Kediaman Rasmi Dato&apos; MB
			</Big>
			<div style={{height: 14}} />
			<Sticker text="KBJB antara 43 penerima sumbangan" delay={0} dur={HOLD} bg={C.green} color={C.navy} size={34} />
		</div>
	</AbsoluteFill>
);

/* ---------- Video B, option 1: MB's smile + his line ---------- */
export const CoverB1: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: C.navy}}>
		<style>{FONT_CSS}</style>
		<Fill src="cover_mb_smile.jpg" pos="50% 30%" />
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,30,92,0) 40%, rgba(8,30,92,0.75) 60%, rgba(8,30,92,0.97) 80%)'}} />
		<div style={{position: 'absolute', top: 280, left: 70, right: 70, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'}}>
			<Sticker text="Pesanan khas Dato' MB" delay={0} dur={HOLD} bg={C.gold} color={C.navy} size={44} font="Anton" />
			<Crest size={140} />
		</div>
		<div style={{position: 'absolute', top: 1150, left: 70, right: 70}}>
			<Big size={112}>“Teruskan berjuang</Big>
			<Big size={112}>
				untuk nama <span style={{color: C.gold}}>Bangi!”</span>
			</Big>
			<div style={{height: 22}} />
			<Bar text={MB_NAME} delay={0} dur={HOLD} bg="white" color={C.navy} size={38} accent={C.red} />
			<div style={{height: 10}} />
			<Sticker text="untuk pemain KBJB" delay={0} dur={HOLD} bg={C.red} color="white" size={34} />
		</div>
	</AbsoluteFill>
);

/* ---------- Video B, option 2: MB above, players below ---------- */
export const CoverB2: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: C.navy}}>
		<style>{FONT_CSS}</style>
		<div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 1040, overflow: 'hidden'}}>
			<Fill src="cover_mb_smile.jpg" pos="50% 8%" />
		</div>
		<div style={{position: 'absolute', top: 1260, left: 0, width: 1080, height: 660, overflow: 'hidden'}}>
			<Fill src="team7.jpg" pos="50% 40%" />
		</div>
		<div style={{position: 'absolute', top: 960, left: 0, width: 1080, height: 330, background: C.red, boxShadow: '0 0 60px rgba(0,0,0,0.5)'}} />
		<Crest size={140} style={{position: 'absolute', top: 280, right: 70}} />
		<div style={{position: 'absolute', top: 985, left: 70, right: 70}}>
			<Big size={118}>Dato&apos; MB wish</Big>
			<Big size={118} color={C.gold}>
				pemain KBJB!
			</Big>
			<div style={{height: 12}} />
			<Bar text={MB_NAME} delay={0} dur={HOLD} bg="white" color={C.navy} size={32} accent={C.gold} />
		</div>
		<div style={{position: 'absolute', top: 1320, left: 70}}>
			<Sticker text="Jumpa di Ipoh!" delay={0} dur={HOLD} bg={C.gold} color={C.navy} size={40} font="Anton" />
		</div>
	</AbsoluteFill>
);

export const COVERS = [
	{id: 'CoverA1', component: CoverA1},
	{id: 'CoverA2', component: CoverA2},
	{id: 'CoverB1', component: CoverB1},
	{id: 'CoverB2', component: CoverB2},
];
