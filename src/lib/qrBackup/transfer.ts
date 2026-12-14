/**
 * How Cosmic Workout uses the QR transfer (US-083): its namespace, its one type, and a
 * reader for the `CW1` codes it sent before v1.15.0. Pure, so the old reader is tested in
 * Node. Docs: docs/architecture/qr-backup.md.
 */
import { TransferReceiver, inflate } from '../qrTransfer/core.ts';
import type { Frame, OlderFormat } from '../qrTransfer/core.ts';

/** Every code this app sends starts `QT1:CW:`. */
export const QR_NAMESPACE = 'CW';

/** A backup envelope as JSON: Everything, or a range of days. */
export const BACKUP_TYPE = 'backup';

const CW1_RE = /^CW1:([0-9A-F]{8}):(\d{1,5}):(\d{1,5}):([0-9A-Z $%*+\-./:]*)$/;

/**
 * The format before v1.15.0: `CW1:<id>:<index>:<total>:<base45 data>`, the deflated
 * backup JSON with no header, and the CRC-32 over it. Drop it once no device sends it.
 */
export const CW1_FORMAT: OlderFormat = {
	parse(text: string): Frame | null {
		const m = CW1_RE.exec(text);
		if (!m) return null;
		const index = Number(m[2]);
		const total = Number(m[3]);
		if (total < 1 || index >= total) return null;
		return { id: m[1], index, total, data: m[4] };
	},
	async finish(bytes: Uint8Array) {
		return { type: BACKUP_TYPE, body: await inflate(bytes) };
	},
};

/** A receiver for this app's backups, in the new format and the old. */
export function createBackupReceiver(): TransferReceiver {
	return new TransferReceiver({
		namespace: QR_NAMESPACE,
		types: [BACKUP_TYPE],
		olderFormats: [CW1_FORMAT],
	});
}
