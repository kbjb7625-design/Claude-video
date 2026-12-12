// Final Training 2026 reel: 30fps, cuts on a 120 BPM grid (1 beat = 15 frames)
// so it lines up with most upbeat tracks picked later in IG / TikTok.
export const FPS = 30;
export const BEAT = 15;

export type Mode = 'full' | 'card' | 'bg' | 'tall';
export type Shot = {key: string; mode: Mode; dur: number; fx?: number; from: number};

// [photo key, mode, duration in frames, horizontal focus 0..1 for 'full']
type Row = [string, Mode, number, number?];

const SECTIONS: Record<string, Row[]> = {
	hook: [
		['00', 'full', 45, 0.5],
		['01', 'full', 30, 0.45],
		['02', 'full', 45, 0.4],
	],
	title: [['45', 'bg', 120]],
	montage: [
		['09', 'full', 30, 0.41],
		['14', 'full', 30, 0.26],
		['16', 'card', 15],
		['21', 'card', 15],
		['17', 'card', 30],
		['33', 'full', 30, 0.52],
		['35', 'card', 15],
		['36', 'card', 15],
		['41', 'card', 30],
		['44', 'card', 30],
		['28', 'card', 15],
		['31', 'full', 15, 0.62],
		['37', 'full', 30, 0.3],
		['43', 'card', 30],
		['49', 'card', 15],
		['56', 'card', 15],
		['63', 'card', 30],
		['73', 'card', 30],
		['77', 'full', 15, 0.64],
		['82', 'full', 15, 0.68],
		['83', 'full', 30, 0.78],
		['22', 'card', 30],
		['71', 'full', 30, 0.8],
		['86', 'card', 30],
		['94', 'card', 30],
	],
	coaches: [
		['26', 'full', 45, 0.27],
		['27', 'full', 45, 0.2],
		['40', 'card', 45],
		['76', 'card', 45],
		['85', 'card', 45],
		['90', 'card', 45],
	],
	parents: [
		['06', 'card', 105],
		['07', 'card', 120],
	],
	trainees: [
		['30', 'card', 60],
		['45', 'card', 60],
		['52', 'card', 45],
		['61', 'card', 45],
		['20', 'card', 60],
	],
	farewell: [
		['53', 'card', 60],
		['46', 'full', 60, 0.56],
		// Neutral wide shots: nobody singled out as a leaver.
		['03', 'full', 105, 0.5],
		['04', 'card', 105],
	],
	recap: [
		['49', 'card', 15],
		['59', 'card', 15],
		['74', 'card', 15],
		['05', 'full', 15, 0.5],
	],
	end: [['45', 'bg', 165]],
};

export const SHOTS: Shot[] = [];
export const SEC: Record<string, {from: number; dur: number}> = {};
let t = 0;
for (const [name, rows] of Object.entries(SECTIONS)) {
	const start = t;
	for (const [key, mode, dur, fx] of rows) {
		SHOTS.push({key, mode, dur, fx, from: t});
		t += dur;
	}
	SEC[name] = {from: start, dur: t - start};
}
export const TOTAL = t; // 2160 = 72s
