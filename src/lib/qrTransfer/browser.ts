/**
 * QR transfer, the browser part: the camera, the QR reader, the scan loop, and drawing
 * codes on a canvas. No framework, no storage, and no words for a person — problems come
 * back as kinds, and the app writes the message. Docs: docs/architecture/qr-transfer.md.
 *
 * The browser's own `BarcodeDetector` reads codes where it supports QR (Chromium on macOS,
 * Android, ChromeOS). Elsewhere the bundled `jsqr` reader is loaded on demand.
 */
import { codeMatrix, msPerCode, TransferError } from './core.ts';
import type { ReceiveReport, Speed, Transfer, TransferReceiver } from './core.ts';

// --- Reader -------------------------------------------------------------------

export type ReaderEngine = 'built-in' | 'bundled';

export interface QrReader {
	engine: ReaderEngine;
	/** Every QR string visible in the current video frame. */
	read(video: HTMLVideoElement): Promise<string[]>;
}

/** Minimal shape of the Shape Detection API — not in TypeScript's DOM lib. */
interface BarcodeDetectorLike {
	detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]>;
}
interface BarcodeDetectorClass {
	new (options: { formats: string[] }): BarcodeDetectorLike;
	getSupportedFormats(): Promise<string[]>;
}

async function builtInReader(): Promise<QrReader | null> {
	const Detector = (globalThis as { BarcodeDetector?: BarcodeDetectorClass }).BarcodeDetector;
	if (!Detector) return null;
	try {
		if (!(await Detector.getSupportedFormats()).includes('qr_code')) return null;
		const detector = new Detector({ formats: ['qr_code'] });
		return {
			engine: 'built-in',
			read: async (video) => (await detector.detect(video)).map((code) => code.rawValue),
		};
	} catch (err) {
		console.warn('[qr-transfer] BarcodeDetector unavailable; using bundled reader', err);
		return null;
	}
}

async function bundledReader(): Promise<QrReader> {
	const { default: jsQR } = await import('jsqr');
	const canvas = document.createElement('canvas');
	const ctx = canvas.getContext('2d', { willReadFrequently: true });
	if (!ctx) throw new Error('This browser cannot read camera frames.');
	return {
		engine: 'bundled',
		read: async (video) => {
			const { videoWidth: w, videoHeight: h } = video;
			if (!w || !h) return [];
			if (canvas.width !== w) canvas.width = w;
			if (canvas.height !== h) canvas.height = h;
			ctx.drawImage(video, 0, 0, w, h);
			const code = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, {
				// Codes are always dark on light here; skipping the inverted pass halves the cost.
				inversionAttempts: 'dontInvert',
			});
			return code ? [code.data] : [];
		},
	};
}

export async function createQrReader(): Promise<QrReader> {
	return (await builtInReader()) ?? (await bundledReader());
}

// --- Camera -------------------------------------------------------------------

/** Why the camera cannot be used at all on this page. */
export type CameraUnavailable = 'insecure' | 'no-access';

/** Why opening the camera failed. */
export type CameraProblem = 'refused' | 'no-camera' | 'busy' | 'unknown';

export function cameraUnavailable(): CameraUnavailable | null {
	if (typeof window !== 'undefined' && !window.isSecureContext) return 'insecure';
	if (!navigator.mediaDevices?.getUserMedia) return 'no-access';
	return null;
}

export function cameraProblem(err: unknown): CameraProblem {
	const name = err instanceof Error || err instanceof DOMException ? err.name : '';
	switch (name) {
		case 'NotAllowedError':
		case 'SecurityError':
			return 'refused';
		case 'NotFoundError':
		case 'OverconstrainedError':
			return 'no-camera';
		case 'NotReadableError':
		case 'AbortError':
			return 'busy';
		default:
			return 'unknown';
	}
}

/** A rear camera when there is one; a chosen camera when `deviceId` is given. */
export async function openCamera(deviceId?: string): Promise<MediaStream> {
	const size = { width: { ideal: 1280 }, height: { ideal: 720 } };
	return navigator.mediaDevices.getUserMedia({
		audio: false,
		video: deviceId
			? { deviceId: { exact: deviceId }, ...size }
			: { facingMode: { ideal: 'environment' }, ...size },
	});
}

/** Video inputs, with labels once permission has been granted. */
export async function listCameras(): Promise<MediaDeviceInfo[]> {
	const devices = await navigator.mediaDevices.enumerateDevices();
	return devices.filter((d) => d.kind === 'videoinput');
}

export function stopCamera(stream: MediaStream | null): void {
	for (const track of stream?.getTracks() ?? []) track.stop();
}

/** A rear camera shows the world as-is; anything else (laptop webcams) reads better mirrored. */
export function shouldMirror(stream: MediaStream): boolean {
	return stream.getVideoTracks()[0]?.getSettings().facingMode !== 'environment';
}

// --- Scan loop ----------------------------------------------------------------

export interface ScannerOptions {
	video: HTMLVideoElement;
	reader: QrReader;
	receiver: TransferReceiver;
	/**
	 * Called for each transfer code in view: `added`, `duplicate`, `restarted`, `foreign`, and
	 * `newer` (also when a whole transfer turns out to be of an unknown type). Plain QR codes
	 * that are not transfers are not reported.
	 */
	onReport?(report: ReceiveReport): void;
	/** The whole transfer, checked. The loop has stopped. */
	onComplete(transfer: Transfer): void;
	/** A checksum or header failure. The loop has stopped and the receiver is reset. */
	onError(error: TransferError): void;
}

function nextVideoFrame(video: HTMLVideoElement): Promise<void> {
	return new Promise((done) => {
		if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(() => done());
		else requestAnimationFrame(() => done());
	});
}

/**
 * Reads the video frame by frame and feeds the receiver until a transfer is complete.
 * A whole transfer of a type the app does not know reports `newer`, resets, and keeps
 * scanning. Returns `stop`.
 */
export function startScanner(options: ScannerOptions): () => void {
	const { video, reader, receiver, onReport, onComplete, onError } = options;
	let running = true;

	async function loop() {
		while (running) {
			if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
				let texts: string[] = [];
				try {
					texts = await reader.read(video);
				} catch (err) {
					console.warn('[qr-transfer] read failed', err);
				}
				if (!running) return;
				for (const text of texts) {
					const report = receiver.add(text);
					if (report !== 'ignored') onReport?.(report);
				}
				if (receiver.complete) {
					try {
						const transfer = await receiver.read();
						if (!running) return;
						running = false;
						onComplete(transfer);
						return;
					} catch (err) {
						if (!running) return;
						receiver.reset();
						if (err instanceof TransferError && err.code === 'unknown-type') {
							onReport?.('newer');
						} else {
							running = false;
							onError(
								err instanceof TransferError ? err : new TransferError('header', String(err)),
							);
							return;
						}
					}
				}
			}
			await nextVideoFrame(video);
		}
	}

	void loop();
	return () => {
		running = false;
	};
}

// --- Drawing ------------------------------------------------------------------

/**
 * Draw one code on a canvas: dark modules on white, a whole number of pixels per module
 * (up to `maxPx` across), so every square stays sharp. Scale the canvas up with
 * `image-rendering: pixelated`.
 */
export function drawCode(
	canvas: HTMLCanvasElement,
	code: string | boolean[][],
	maxPx = 1024,
): void {
	const ctx = canvas.getContext('2d');
	if (!ctx) return;
	const matrix = typeof code === 'string' ? codeMatrix(code) : code;
	const scale = Math.max(1, Math.floor(maxPx / matrix.length));
	const size = matrix.length * scale;
	if (canvas.width !== size) canvas.width = canvas.height = size;
	ctx.fillStyle = '#ffffff';
	ctx.fillRect(0, 0, size, size);
	ctx.fillStyle = '#000000';
	matrix.forEach((row, y) =>
		row.forEach((dark, x) => {
			if (dark) ctx.fillRect(x * scale, y * scale, scale, scale);
		}),
	);
}

/**
 * Loop the codes on a canvas, each for `speed` (a preset or milliseconds). `onShow` gets
 * the index of the code on screen. Returns `stop`.
 */
export function playCodes(
	canvas: HTMLCanvasElement,
	codes: readonly string[],
	speed: Speed | number,
	onShow?: (index: number) => void,
): () => void {
	const matrices = codes.map(codeMatrix);
	let index = 0;
	const show = () => {
		if (matrices.length === 0) return;
		drawCode(canvas, matrices[index]);
		onShow?.(index);
	};
	show();
	if (matrices.length < 2) return () => {};
	const timer = setInterval(() => {
		index = (index + 1) % matrices.length;
		show();
	}, msPerCode(speed));
	return () => clearInterval(timer);
}
