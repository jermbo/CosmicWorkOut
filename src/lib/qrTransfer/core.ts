/**
 * QR transfer, the pure part: move bytes from one screen to a camera as a loop of QR codes.
 * Knows nothing about the data it carries; each app says what it sends and what it does
 * with what arrives. Free of the DOM, so the whole round trip runs in Node.
 *
 * This folder imports nothing from the app (a lint rule enforces it), so it can move to
 * its own package. Docs: docs/architecture/qr-transfer.md.
 *
 * One code:  QT1:<namespace>:<id>:<index>:<total>:<data in base45>
 * Payload:   [flags][type length][type][body]   — flags bit 0: body is deflated
 * `id` is the CRC-32 of the whole payload, as 8 hex digits: it names the transfer and checks it.
 */
import { encode } from 'uqr';

export const MARKER = 'QT';
export const FORMAT_VERSION = 1;

// --- Presets ------------------------------------------------------------------

/** Payload bytes per code. Lower density = fewer bytes = a smaller, easier-to-read code. */
export const DENSITIES = { low: 250, medium: 450, high: 800 } as const;
export type Density = keyof typeof DENSITIES;

/** Milliseconds each code stays on screen. */
export const SPEEDS = { slow: 500, normal: 250, fast: 150 } as const;
export type Speed = keyof typeof SPEEDS;

/** A preset name, or an app's own number of bytes per code. */
export function bytesPerCode(density: Density | number): number {
	return typeof density === 'number' ? density : DENSITIES[density];
}

/** A preset name, or an app's own number of milliseconds per code. */
export function msPerCode(speed: Speed | number): number {
	return typeof speed === 'number' ? speed : SPEEDS[speed];
}

/** Seconds one loop of every code takes on screen. */
export function loopSeconds(codes: number, speed: Speed | number): number {
	return (codes * msPerCode(speed)) / 1000;
}

// --- Errors -------------------------------------------------------------------

export type TransferErrorCode = 'incomplete' | 'checksum' | 'header' | 'unknown-type';

/** Carries a code an app can map to its own words; the message is for developers. */
export class TransferError extends Error {
	readonly code: TransferErrorCode;
	constructor(code: TransferErrorCode, message: string) {
		super(message);
		this.name = 'TransferError';
		this.code = code;
	}
}

// --- Compression --------------------------------------------------------------

/** Raw-deflate bytes. Built into every supported browser and Node. */
export async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
	const stream = new Blob([bytes as BlobPart])
		.stream()
		.pipeThrough(new CompressionStream('deflate-raw'));
	return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Reverse of `deflate`. Rejects on corrupt input. */
export async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
	const stream = new Blob([bytes as BlobPart])
		.stream()
		.pipeThrough(new DecompressionStream('deflate-raw'));
	return new Uint8Array(await new Response(stream).arrayBuffer());
}

export function encodeText(text: string): Uint8Array {
	return new TextEncoder().encode(text);
}

export function decodeText(bytes: Uint8Array): string {
	return new TextDecoder().decode(bytes);
}

// --- Base45 (RFC 9285) --------------------------------------------------------

const B45 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

export function base45Encode(bytes: Uint8Array): string {
	let out = '';
	for (let i = 0; i < bytes.length; i += 2) {
		if (i + 1 < bytes.length) {
			const n = bytes[i] * 256 + bytes[i + 1];
			out += B45[n % 45] + B45[Math.floor(n / 45) % 45] + B45[Math.floor(n / 2025)];
		} else {
			const n = bytes[i];
			out += B45[n % 45] + B45[Math.floor(n / 45)];
		}
	}
	return out;
}

/** Throws on characters outside the alphabet or an impossible length. */
export function base45Decode(text: string): Uint8Array {
	if (text.length % 3 === 1) throw new Error('Invalid base45 length.');
	const out = new Uint8Array(Math.floor(text.length / 3) * 2 + (text.length % 3 === 2 ? 1 : 0));
	let o = 0;
	for (let i = 0; i < text.length; i += 3) {
		const chunk = text.slice(i, i + 3);
		let n = 0;
		for (let j = chunk.length - 1; j >= 0; j--) {
			const v = B45.indexOf(chunk[j]);
			if (v < 0) throw new Error('Invalid base45 character.');
			n = n * 45 + v;
		}
		if (chunk.length === 3) {
			if (n > 0xffff) throw new Error('Invalid base45 value.');
			out[o++] = n >> 8;
			out[o++] = n & 0xff;
		} else {
			if (n > 0xff) throw new Error('Invalid base45 value.');
			out[o++] = n;
		}
	}
	return out;
}

// --- CRC-32 -------------------------------------------------------------------

// Not SubtleCrypto: that needs a secure context, and a phone on plain http on the LAN
// must still be able to send.
const CRC_TABLE = (() => {
	const table = new Uint32Array(256);
	for (let n = 0; n < 256; n++) {
		let c = n;
		for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
		table[n] = c >>> 0;
	}
	return table;
})();

export function crc32Hex(bytes: Uint8Array): string {
	let crc = 0xffffffff;
	for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
	return ((crc ^ 0xffffffff) >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

// --- Payload header -----------------------------------------------------------

const FLAG_DEFLATED = 0b1;
const NAMESPACE_RE = /^[A-Z0-9]{1,8}$/;
const TYPE_RE = /^[a-z0-9.-]{1,32}$/;

export interface Transfer {
	type: string;
	body: Uint8Array;
}

export interface PayloadOptions {
	/** `auto` (default) deflates only when that makes the payload smaller. */
	compress?: 'auto' | boolean;
}

/** Header + body, compressed when that helps. The bytes the codes carry. */
export async function encodePayload(
	type: string,
	body: Uint8Array | string,
	{ compress = 'auto' }: PayloadOptions = {},
): Promise<Uint8Array> {
	if (!TYPE_RE.test(type)) throw new Error(`Invalid transfer type "${type}".`);
	const raw = typeof body === 'string' ? encodeText(body) : body;
	let content = raw;
	let flags = 0;
	if (compress !== false) {
		const packed = await deflate(raw);
		if (compress === true || packed.length < raw.length) {
			content = packed;
			flags |= FLAG_DEFLATED;
		}
	}
	const typeBytes = encodeText(type);
	const out = new Uint8Array(2 + typeBytes.length + content.length);
	out[0] = flags;
	out[1] = typeBytes.length;
	out.set(typeBytes, 2);
	out.set(content, 2 + typeBytes.length);
	return out;
}

/** Reverse of `encodePayload`. Throws a `header` TransferError on a broken header. */
export async function decodePayload(payload: Uint8Array): Promise<Transfer> {
	if (payload.length < 3) throw new TransferError('header', 'Payload too short.');
	const flags = payload[0];
	if (flags & ~FLAG_DEFLATED) throw new TransferError('header', 'Unknown payload flags.');
	const typeLength = payload[1];
	if (typeLength < 1 || 2 + typeLength > payload.length) {
		throw new TransferError('header', 'Type length out of range.');
	}
	const type = decodeText(payload.subarray(2, 2 + typeLength));
	if (!TYPE_RE.test(type)) throw new TransferError('header', 'Invalid type.');
	const content = payload.subarray(2 + typeLength);
	if (!(flags & FLAG_DEFLATED)) return { type, body: content.slice() };
	try {
		return { type, body: await inflate(content) };
	} catch {
		throw new TransferError('header', 'Body does not inflate.');
	}
}

// --- Codes --------------------------------------------------------------------

/** Split a payload into code strings, one per QR code. */
export function buildCodes(
	namespace: string,
	payload: Uint8Array,
	density: Density | number,
): string[] {
	if (!NAMESPACE_RE.test(namespace)) throw new Error(`Invalid namespace "${namespace}".`);
	const size = bytesPerCode(density);
	const id = crc32Hex(payload);
	const total = Math.max(1, Math.ceil(payload.length / size));
	const codes: string[] = [];
	for (let i = 0; i < total; i++) {
		const chunk = payload.subarray(i * size, (i + 1) * size);
		codes.push(
			`${MARKER}${FORMAT_VERSION}:${namespace}:${id}:${i}:${total}:${base45Encode(chunk)}`,
		);
	}
	return codes;
}

export interface EncodeOptions extends PayloadOptions {
	namespace: string;
	type: string;
	/** A preset name or bytes per code. Default `medium`. */
	density?: Density | number;
}

/** The one call a sender needs: body in, code strings out. */
export async function encodeTransfer(
	body: Uint8Array | string,
	{ namespace, type, density = 'medium', compress }: EncodeOptions,
): Promise<string[]> {
	return buildCodes(namespace, await encodePayload(type, body, { compress }), density);
}

/** One parsed code of a transfer. */
export interface Frame {
	id: string;
	index: number;
	total: number;
	data: string;
}

export type ParsedCode =
	{ kind: 'frame'; namespace: string; frame: Frame } | { kind: 'newer'; version: number } | null;

const MARKER_RE = /^QT(\d{1,3}):/;
const CODE_RE = /^QT1:([A-Z0-9]{1,8}):([0-9A-F]{8}):(\d{1,5}):(\d{1,5}):([0-9A-Z $%*+\-./:]*)$/;

/** Parse one scanned string. Null for anything that is not a QR transfer code. */
export function parseCode(text: string): ParsedCode {
	const marker = MARKER_RE.exec(text);
	if (!marker) return null;
	const version = Number(marker[1]);
	if (version > FORMAT_VERSION) return { kind: 'newer', version };
	const m = CODE_RE.exec(text);
	if (!m) return null;
	const index = Number(m[3]);
	const total = Number(m[4]);
	if (total < 1 || index >= total) return null;
	return { kind: 'frame', namespace: m[1], frame: { id: m[2], index, total, data: m[5] } };
}

// --- Receiver -----------------------------------------------------------------

/**
 * An older format of an app's own, read beside QR transfer codes. The app keeps it, so the
 * module knows only its own format.
 */
export interface OlderFormat {
	/** Parse one scanned string, or null when it is not this format. */
	parse(text: string): Frame | null;
	/** Turn the joined, checked bytes into a transfer. */
	finish(bytes: Uint8Array): Promise<Transfer>;
}

export interface ReceiverOptions {
	namespace: string;
	/** The types this app handles. A whole transfer of another type reports `newer`. */
	types: readonly string[];
	olderFormats?: readonly OlderFormat[];
}

export type ReceiveReport = 'added' | 'duplicate' | 'restarted' | 'foreign' | 'newer' | 'ignored';

/** Gathers the codes of one transfer, in any order, and hands back its type and body. */
export class TransferReceiver {
	readonly namespace: string;
	readonly types: readonly string[];
	private readonly older: readonly OlderFormat[];

	/** Which format the current transfer is in: -1 for QR transfer, else an index into `older`. */
	private format = -1;
	id: string | null = null;
	total = 0;
	received = 0;
	private chunks: (string | undefined)[] = [];

	constructor({ namespace, types, olderFormats = [] }: ReceiverOptions) {
		this.namespace = namespace;
		this.types = types;
		this.older = olderFormats;
	}

	add(text: string): ReceiveReport {
		const parsed = parseCode(text);
		if (parsed?.kind === 'newer') return 'newer';
		if (parsed?.kind === 'frame') {
			if (parsed.namespace !== this.namespace) return 'foreign';
			return this.keep(-1, parsed.frame);
		}
		for (let i = 0; i < this.older.length; i++) {
			const frame = this.older[i].parse(text);
			if (frame) return this.keep(i, frame);
		}
		return 'ignored';
	}

	private keep(format: number, frame: Frame): ReceiveReport {
		let report: ReceiveReport = 'added';
		if (format !== this.format || frame.id !== this.id || frame.total !== this.total) {
			report = this.id === null ? 'added' : 'restarted';
			this.format = format;
			this.id = frame.id;
			this.total = frame.total;
			this.received = 0;
			this.chunks = new Array(frame.total);
		}
		if (this.chunks[frame.index] !== undefined) return 'duplicate';
		this.chunks[frame.index] = frame.data;
		this.received++;
		return report;
	}

	get complete(): boolean {
		return this.total > 0 && this.received === this.total;
	}

	has(index: number): boolean {
		return this.chunks[index] !== undefined;
	}

	/** Join every code and check it against the transfer id. */
	assemble(): Uint8Array {
		if (!this.complete) throw new TransferError('incomplete', 'Not every code has been read yet.');
		let parts: Uint8Array[];
		try {
			parts = this.chunks.map((c) => base45Decode(c as string));
		} catch {
			throw new TransferError('checksum', 'A code was misread.');
		}
		const bytes = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
		let offset = 0;
		for (const part of parts) {
			bytes.set(part, offset);
			offset += part.length;
		}
		if (crc32Hex(bytes) !== this.id) throw new TransferError('checksum', 'Checksum mismatch.');
		return bytes;
	}

	/**
	 * The whole transfer, checked and unpacked. Throws a TransferError: `checksum`, `header`,
	 * or `unknown-type` (a type this app does not handle — treat it as made by a newer version).
	 */
	async read(): Promise<Transfer> {
		const bytes = this.assemble();
		const transfer =
			this.format < 0 ? await decodePayload(bytes) : await this.older[this.format].finish(bytes);
		if (!this.types.includes(transfer.type)) {
			throw new TransferError('unknown-type', `Unknown transfer type "${transfer.type}".`);
		}
		return transfer;
	}

	reset(): void {
		this.format = -1;
		this.id = null;
		this.total = 0;
		this.received = 0;
		this.chunks = [];
	}
}

// --- The QR grid --------------------------------------------------------------

/** Modules of white border around each code — the QR spec's minimum quiet zone. */
export const QUIET_ZONE = 4;

/**
 * The module grid for one code (`true` = dark), quiet zone included. Error correction
 * stays at L: a screen doesn't get scuffed, and the lower level keeps the code a version
 * smaller, so each square is bigger for the camera.
 */
export function codeMatrix(code: string): boolean[][] {
	return encode(code, { ecc: 'L', border: QUIET_ZONE }).data;
}
