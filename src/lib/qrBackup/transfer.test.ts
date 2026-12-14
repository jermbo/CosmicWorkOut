// Cosmic Workout on the QR transfer (US-083): a phone still on v1.14.0 sends `CW1` codes,
// and this version must read them. Only a second device would show this break.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	base45Encode,
	crc32Hex,
	decodeText,
	deflate,
	encodeText,
	encodeTransfer,
} from '../qrTransfer/core.ts';
import { BACKUP_TYPE, QR_NAMESPACE, createBackupReceiver } from './transfer.ts';

/** Codes exactly as v1.14.0 built them: deflate the JSON, CRC it, split, base45. */
async function cw1Codes(json: string, bytesPerFrame: number): Promise<string[]> {
	const bytes = await deflate(encodeText(json));
	const id = crc32Hex(bytes);
	const total = Math.max(1, Math.ceil(bytes.length / bytesPerFrame));
	return Array.from(
		{ length: total },
		(_, i) =>
			`CW1:${id}:${i}:${total}:${base45Encode(bytes.subarray(i * bytesPerFrame, (i + 1) * bytesPerFrame))}`,
	);
}

const json = JSON.stringify({
	format: 'cosmic-workout-backup',
	version: 1,
	sessions: Array.from({ length: 30 }, (_, i) => ({ id: `s${i}`, date: '2026-12-01' })),
});

test('old CW1 codes give the same backup as v1.14.0 sent', async () => {
	const receiver = createBackupReceiver();
	for (const code of (await cw1Codes(json, 250)).reverse()) receiver.add(code);
	const transfer = await receiver.read();
	assert.equal(transfer.type, BACKUP_TYPE);
	assert.equal(decodeText(transfer.body), json);
});

test('new codes from this app are read', async () => {
	const codes = await encodeTransfer(json, { namespace: QR_NAMESPACE, type: BACKUP_TYPE });
	assert.ok(codes[0].startsWith('QT1:CW:'));
	const receiver = createBackupReceiver();
	for (const code of codes) receiver.add(code);
	assert.equal(decodeText((await receiver.read()).body), json);
});

test('switching from old codes to new ones starts over', async () => {
	const receiver = createBackupReceiver();
	receiver.add((await cw1Codes(json, 250))[0]);
	const codes = await encodeTransfer(json, { namespace: QR_NAMESPACE, type: BACKUP_TYPE });
	assert.equal(receiver.add(codes[0]), 'restarted');
});
