/**
 * The words for Send and Receive by QR. The QR transfer reports kinds; this app writes the
 * messages (US-083, US-084).
 */
import type { CameraProblem, CameraUnavailable } from '../qrTransfer/browser.ts';

export function cameraUnavailableMessage(reason: CameraUnavailable): string {
	return reason === 'insecure'
		? 'The camera only works over HTTPS or on localhost. Open the app from a secure address to receive.'
		: 'This browser has no camera access.';
}

export function cameraProblemMessage(problem: CameraProblem): string {
	switch (problem) {
		case 'refused':
			return "Camera access was refused. Allow the camera in this site's browser settings, then try again.";
		case 'no-camera':
			return 'No camera was found on this device.';
		case 'busy':
			return 'The camera is busy — close any other app using it, then try again.';
		default:
			return 'Could not start the camera.';
	}
}

/** Shown while scanning codes that this app cannot use (US-084). */
export const FOREIGN_CODES = 'These codes are from another app.';
export const NEWER_CODES =
	'These codes were made by a newer version. Update the app, then scan again.';
