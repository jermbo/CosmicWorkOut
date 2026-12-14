// QR transfer, pure part (US-083, US-084). Runs on Node's built-in test runner with type
// stripping: `npm test`. A wrong format loses a backup between two devices, and only a
// second device shows it.
//
// The last test is the whole pipeline minus the camera: payload → codes → real QR codes →
// the bundled reader → receiver → payload.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import jsQR from 'jsqr';
import {
	DENSITIES,
	TransferError,
	TransferReceiver,
	base45Encode,
	buildCodes,
	bytesPerCode,
	codeMatrix,
	crc32Hex,
	decodePayload,
	decodeText,
	encodePayload,
	encodeTransfer,
	parseCode,
} from './core.ts';

const backupReceiver = () => new TransferReceiver({ namespace: 'CW', types: ['backup'] });

/** A JSON body shaped like a backup, big enough to compress and to need several codes. */
function sampleBody(sessions = 20): string {
	return JSON.stringify({
		format: 'sample-backup',
		sessions: Array.from({ length: sessions }, (_, i) => ({
			id: crypto.randomUUID(),
			date: `2026-09-${String((i % 28) + 1).padStart(2, '0')}`,
			sets: [135, 145, 155],
		})),
	});
}

async function receiveAll(receiver: TransferReceiver, codes: string[]) {
	for (const code of codes) receiver.add(code);
	return receiver.read();
}

// ── Presets ───────────────────────────────────────────────────────────

test('presets are defaults, and an app may pass its own number', async () => {
	assert.equal(bytesPerCode('medium'), 450);
	assert.equal(bytesPerCode(1000), 1000);
	const payload = new Uint8Array(2000);
	assert.equal(buildCodes('CW', payload, 'medium').length, 5);
	assert.equal(buildCodes('CW', payload, 1000).length, 2);
});

// ── Payload ───────────────────────────────────────────────────────────

test('a backup round-trips with its namespace and type, in any order', async () => {
	const body = sampleBody();
	const codes = await encodeTransfer(body, { namespace: 'CW', type: 'backup', density: 'low' });
	assert.ok(codes.length > 2);
	assert.ok(codes.every((c) => c.startsWith('QT1:CW:')));
	const transfer = await receiveAll(backupReceiver(), [...codes].reverse());
	assert.equal(transfer.type, 'backup');
	assert.equal(decodeText(transfer.body), body);
});

test('a tiny payload is not compressed, and a large one is', async () => {
	const tiny = new Uint8Array(20).map((_, i) => i * 7);
	const small = await encodePayload('backup', tiny);
	assert.equal(small[0] & 1, 0, 'tiny: not deflated');
	assert.deepEqual((await decodePayload(small)).body, tiny);

	const big = await encodePayload('backup', sampleBody());
	assert.equal(big[0] & 1, 1, 'large: deflated');
});

test('a header that claims a type longer than the payload is refused', async () => {
	const payload = new Uint8Array([0, 40, 98, 97, 99, 107]);
	await assert.rejects(decodePayload(payload), (err: TransferError) => err.code === 'header');
});

test('unknown flag bits are refused', async () => {
	const payload = await encodePayload('backup', 'hello', { compress: false });
	payload[0] |= 0b10;
	await assert.rejects(decodePayload(payload), (err: TransferError) => err.code === 'header');
});

// ── Codes ─────────────────────────────────────────────────────────────

test('parseCode ignores anything that is not a transfer code', () => {
	assert.equal(parseCode('https://example.com'), null);
	assert.equal(parseCode('QT1:CW:ABCDEF01:3:3:AB'), null, 'index past the end');
	assert.equal(parseCode('QT1:CW:ABCDEF01:0:0:AB'), null, 'zero total');
	assert.equal(parseCode('QT1:CW:abcdef01:0:1:AB'), null, 'lowercase id');
	assert.equal(parseCode('QT1:cw:ABCDEF01:0:1:AB'), null, 'lowercase namespace');
	assert.equal(parseCode('QT1:CW:ABCDEF01:0:1:ab'), null, 'lowercase data');
});

// ── Receiver ──────────────────────────────────────────────────────────

test('receiver ignores repeats and plain QR codes', async () => {
	const codes = buildCodes(
		'CW',
		new Uint8Array(900).map((_, i) => i % 256),
		250,
	);
	const r = backupReceiver();
	assert.equal(r.add(codes[3]), 'added');
	assert.equal(r.add(codes[3]), 'duplicate');
	assert.equal(r.add('https://example.com'), 'ignored');
});

test('receiver starts over on a new transfer or a new density', () => {
	const r = backupReceiver();
	const a = buildCodes('CW', new Uint8Array(900).fill(1), 250);
	r.add(a[0]);
	r.add(a[1]);
	assert.equal(r.add(buildCodes('CW', new Uint8Array(900).fill(2), 250)[0]), 'restarted');
	assert.equal(r.received, 1);
	assert.equal(
		r.add(buildCodes('CW', new Uint8Array(900).fill(2), DENSITIES.high)[0]),
		'restarted',
	);
	assert.equal(r.total, 2);
});

test('a misread code fails the checksum', async () => {
	const codes = buildCodes('CW', new Uint8Array(600).fill(9), 250);
	const parts = codes[2].split(':');
	parts[5] = base45Encode(new Uint8Array(100).fill(8));
	const r = backupReceiver();
	r.add(codes[0]);
	r.add(codes[1]);
	r.add(parts.join(':'));
	assert.ok(r.complete);
	await assert.rejects(r.read(), (err: TransferError) => err.code === 'checksum');
});

test('reading before every code is in fails', async () => {
	const r = backupReceiver();
	r.add(buildCodes('CW', new Uint8Array(600), 250)[0]);
	await assert.rejects(r.read(), (err: TransferError) => err.code === 'incomplete');
});

test('codes of another app are reported, not kept', () => {
	const r = backupReceiver();
	assert.equal(r.add('QT1:XY:00000000:0:1:'), 'foreign');
	assert.equal(r.received, 0);
	assert.equal(r.total, 0);
});

test('codes of a newer format are reported, not kept', () => {
	const r = backupReceiver();
	assert.equal(r.add('QT2:CW:00000000:0:1:'), 'newer');
	assert.equal(r.received, 0);
});

test('a whole transfer of a type the app does not handle is refused', async () => {
	const codes = await encodeTransfer('{"name":"Day A"}', { namespace: 'CW', type: 'routine' });
	await assert.rejects(
		receiveAll(backupReceiver(), codes),
		(err: TransferError) => err.code === 'unknown-type',
	);
});

test('an older format of the app is read beside the new one', async () => {
	// A made-up older format: `OLD:<id>:<index>:<total>:<data>`, raw bytes, type implied.
	const bytes = new Uint8Array(500).map((_, i) => (i * 3) % 256);
	const id = crc32Hex(bytes);
	const old = [0, 1].map(
		(i) => `OLD:${id}:${i}:2:${base45Encode(bytes.subarray(i * 250, (i + 1) * 250))}`,
	);
	const r = new TransferReceiver({
		namespace: 'CW',
		types: ['backup'],
		olderFormats: [
			{
				parse: (text) => {
					const m = /^OLD:([0-9A-F]{8}):(\d+):(\d+):(.*)$/.exec(text);
					return m ? { id: m[1], index: +m[2], total: +m[3], data: m[4] } : null;
				},
				finish: async (body) => ({ type: 'backup', body }),
			},
		],
	});
	const transfer = await receiveAll(r, old);
	assert.deepEqual(transfer.body, bytes);
});

// ── Full round trip through real QR codes ─────────────────────────────

/** Paint a QR matrix to RGBA pixels, `scale` px per module, dark on white. */
function toPixels(matrix: boolean[][], scale: number) {
	const size = matrix.length * scale;
	const data = new Uint8ClampedArray(size * size * 4).fill(255);
	matrix.forEach((row, y) =>
		row.forEach((dark, x) => {
			if (!dark) return;
			for (let dy = 0; dy < scale; dy++) {
				for (let dx = 0; dx < scale; dx++) {
					const p = ((y * scale + dy) * size + (x * scale + dx)) * 4;
					data[p] = data[p + 1] = data[p + 2] = 0;
				}
			}
		}),
	);
	return { data, size };
}

test('a transfer survives codes → QR → bundled reader → receiver at each density', async () => {
	const body = sampleBody();
	for (const density of ['low', 'medium', 'high'] as const) {
		const codes = await encodeTransfer(body, { namespace: 'CW', type: 'backup', density });
		const r = backupReceiver();
		for (const code of codes) {
			const { data, size } = toPixels(codeMatrix(code), 3);
			const read = jsQR(data, size, size, { inversionAttempts: 'dontInvert' });
			assert.ok(read, `${density}: reader found no code`);
			assert.equal(read.data, code);
			r.add(read.data);
		}
		assert.ok(r.complete, density);
		assert.equal(decodeText((await r.read()).body), body);
	}
});
