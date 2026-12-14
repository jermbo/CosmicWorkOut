// Colour conversion for the build scripts: oklch() and #hex to sRGB, and sRGB to #hex.
// Used by build-icons.ts (the PNG pixels) and build-palette.ts (the TypeScript colors).

export type RGB = [number, number, number];

export function oklchToRgb(l: number, c: number, hDeg: number): RGB {
	const h = (hDeg * Math.PI) / 180;
	const a = c * Math.cos(h);
	const b = c * Math.sin(h);
	const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
	const linear = [
		4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
		-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
		-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
	];
	return linear.map((v) => {
		const x = Math.max(0, Math.min(1, v));
		const srgb = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
		return Math.round(srgb * 255);
	}) as RGB;
}

export function toRgb(color: string): RGB {
	const ok = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(color);
	if (ok) return oklchToRgb(Number(ok[1]), Number(ok[2]), Number(ok[3]));
	const hex = /^#([0-9a-f]{6})$/i.exec(color);
	if (hex) {
		const n = parseInt(hex[1], 16);
		return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
	}
	throw new Error(`Unknown colour ${color}`);
}

export function toHex([r, g, b]: RGB): string {
	return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
