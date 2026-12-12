import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import timeline from './timeline.json';
import {FinalTraining} from './finaltraining/FinalTraining';
import {TOTAL as FT_TOTAL, FPS as FT_FPS} from './finaltraining/timeline';
import {Teaser, TEASER_TOTAL} from './finaltraining/Teaser';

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
				id="FinalTraining2026"
				component={FinalTraining}
				durationInFrames={FT_TOTAL}
				fps={FT_FPS}
				width={1080}
				height={1920}
			/>
			<Composition
				id="FinalTraining2026Teaser"
				component={Teaser}
				durationInFrames={TEASER_TOTAL}
				fps={FT_FPS}
				width={1080}
				height={1920}
			/>
		</>
	);
};
