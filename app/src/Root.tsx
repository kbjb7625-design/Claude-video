import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import {MajlisMB, TOTAL_A} from './majlis/MajlisMB';
import {UcapanSemangat, TOTAL_B} from './majlis/UcapanSemangat';
import timeline from './timeline.json';
import {COVERS} from './majlis/Covers';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="Reel"
				component={Reel}
				durationInFrames={timeline.total}
				fps={timeline.fps}
				width={1080}
				height={1920}
				defaultProps={{showSafeZone: false}}
			/>
			<Composition
				id="MajlisMB"
				component={MajlisMB}
				durationInFrames={TOTAL_A}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="UcapanSemangat"
				component={UcapanSemangat}
				durationInFrames={TOTAL_B}
				fps={30}
				width={1080}
				height={1920}
			/>
			{COVERS.map((c) => (
				<Composition key={c.id} id={c.id} component={c.component} durationInFrames={90} fps={30} width={1080} height={1920} />
			))}
		</>
	);
};
