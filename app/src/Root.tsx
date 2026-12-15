import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import timeline from './timeline.json';
import {UcapanYB, TOTAL as YB_TOTAL, FPS as YB_FPS} from './yb/UcapanYB';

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
			id="UcapanYB"
			component={UcapanYB}
			durationInFrames={YB_TOTAL}
			fps={YB_FPS}
			width={1080}
			height={1920}
		/>
		</>
	);
};
