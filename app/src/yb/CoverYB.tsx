import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import '../fonts';
import {FONT_CSS, YELLOW} from '../theme';

// IG Reel cover, 1080x1920. Key content kept inside the centre 3:4 area
// (y 240–1680) so the profile-grid crop still shows everything.
const NAVY = '#0E2A6B';

const Pill: React.FC<{bg: string; color: string; size: number; children: React.ReactNode; ls?: string}> = ({
	bg,
	color,
	size,
	children,
	ls = '0.08em',
}) => (
	<div
		style={{
			display: 'inline-block',
			background: bg,
			color,
			fontFamily: 'Montserrat',
			fontWeight: 900,
			fontSize: size,
			letterSpacing: ls,
			padding: '10px 26px',
			borderRadius: 10,
			boxShadow: '0 6px 18px rgba(0,0,0,0.35)',
		}}
	>
		{children}
	</div>
);

export const CoverYB: React.FC<{showGrid?: boolean}> = ({showGrid}) => (
	<AbsoluteFill style={{backgroundColor: NAVY}}>
		<style>{FONT_CSS}</style>
		<Img
			src={staticFile('yb/cover_frame.jpg')}
			style={{
				position: 'absolute',
				width: 1080,
				height: 1920,
				objectFit: 'cover',
				transform: 'scale(1.32)',
				transformOrigin: '50% 22%',
				filter: 'contrast(1.05) saturate(1.08)',
			}}
		/>
		{/* Navy fade for the text block */}
		<AbsoluteFill
			style={{
				background: `linear-gradient(180deg, rgba(14,42,107,0) 42%, rgba(14,42,107,0.88) 62%, ${NAVY} 80%)`,
			}}
		/>
		<Img
			src={staticFile('yb/logo_kbjb.png')}
			style={{
				position: 'absolute',
				top: 290,
				right: 60,
				width: 140,
				filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.45))',
			}}
		/>
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				top: 1110,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				textAlign: 'center',
				gap: 14,
			}}
		>
			<Pill bg={YELLOW} color={NAVY} size={36}>
				PESANAN KHAS
			</Pill>
			<div
				style={{
					fontFamily: 'Anton',
					fontSize: 150,
					lineHeight: 1,
					color: 'white',
					WebkitTextStroke: `8px ${NAVY}`,
					paintOrder: 'stroke fill',
					textShadow: '0 10px 30px rgba(0,0,0,0.45)',
				}}
			>
				YB SYAHREDZAN
			</div>
			<Pill bg="white" color={NAVY} size={34} ls="0.18em">
				AHLI PARLIMEN BANGI
			</Pill>
			<div
				style={{
					marginTop: 26,
					fontFamily: 'Anton',
					fontSize: 92,
					lineHeight: 1,
					color: YELLOW,
					textShadow: '0 8px 24px rgba(0,0,0,0.4)',
				}}
			>
				UNTUK PASUKAN KBJB
			</div>
			<div
				style={{
					fontFamily: 'Montserrat',
					fontWeight: 800,
					fontSize: 34,
					color: 'white',
					letterSpacing: '0.1em',
				}}
			>
				MYL NATIONAL FINALE • IPOH
			</div>
		</div>
		{showGrid ? (
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 240,
					height: 1440,
					border: '6px dashed rgba(255,0,80,0.9)',
				}}
			/>
		) : null}
	</AbsoluteFill>
);
