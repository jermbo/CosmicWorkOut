// Copies the read-only project folders in /source to /app, then runs the given command and
// keeps copying each change until that command ends. The copy goes one way only.
//
// Why a copy: the dev server and the build write next to the source (.svelte-kit and
// tokens.generated.ts), and the container must not change the real files.
// Why it checks on a timer: file events from the host don't always reach a container.
import { spawn } from 'node:child_process';
import {
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	rmSync,
	rmdirSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';

const SOURCE = '/source';
const TARGET = '/app';
const CHECK_EVERY_MS = 500;
const FOLDERS = readdirSync(SOURCE);

/** Every file in the shared folders, as paths relative to `root`. Links are skipped. */
function listFiles(root) {
	const files = [];
	const walk = (folder) => {
		for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
			const path = join(folder, entry.name);
			if (entry.isDirectory()) walk(path);
			else if (entry.isFile() && entry.name !== '.DS_Store') files.push(path);
		}
	};
	for (const folder of FOLDERS) if (existsSync(join(root, folder))) walk(folder);
	return files;
}

/** Changes whenever the file is saved or replaced. */
function stampOf(path) {
	const { mtimeMs, ctimeMs, size } = statSync(path);
	return `${mtimeMs}:${ctimeMs}:${size}`;
}

function remove(path) {
	rmSync(join(TARGET, path), { force: true });
	// Remove the folders that this leaves empty. rmdir refuses a folder with files in it.
	for (let folder = dirname(path); folder !== '.'; folder = dirname(folder)) {
		try {
			rmdirSync(join(TARGET, folder));
		} catch {
			return;
		}
	}
}

function copy(path) {
	const content = readFileSync(join(SOURCE, path));
	const target = join(TARGET, path);
	if (existsSync(target) && readFileSync(target).equals(content)) return;
	mkdirSync(dirname(target), { recursive: true });
	writeFileSync(target, content);
}

/** The stamp of each file at its last copy. At the start, everything in /app may be old. */
const copied = new Map(listFiles(TARGET).map((path) => [path, 'unknown']));

function sync() {
	const current = new Map(listFiles(SOURCE).map((path) => [path, stampOf(join(SOURCE, path))]));
	for (const path of copied.keys()) {
		if (current.has(path)) continue;
		remove(path);
		copied.delete(path);
	}
	for (const [path, stamp] of current) {
		if (copied.get(path) === stamp) continue;
		copy(path);
		copied.set(path, stamp);
	}
}

function keepSyncing() {
	try {
		sync();
	} catch (error) {
		// A file can vanish between the listing and the copy. The next check settles it.
		if (error.code !== 'ENOENT') console.error('[sync]', error.message);
	}
	setTimeout(keepSyncing, CHECK_EVERY_MS);
}

sync();

const [command, ...args] = process.argv.slice(2);
const child = spawn(command, args, { cwd: TARGET, stdio: 'inherit' });
child.on('error', (error) => {
	console.error(error.message);
	process.exit(1);
});
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));

keepSyncing();
