/**
 * The app's name as a person reads it. Page titles, the loading label, backup messages,
 * and the icon's label all read it from here, so a rename touches this file.
 *
 * The home-screen label ("Cosmic") lives in `static/manifest.webmanifest` and `src/app.html`,
 * which are not TypeScript. See docs/architecture/code-names.md.
 */
export const APP_NAME = 'Cosmic Workout';

/**
 * The app's code name: the IndexedDB databases and the backup file and format. These are
 * stored data or downloaded files, so changing this value strands existing data. See
 * docs/architecture/code-names.md before changing it.
 */
export const APP_SLUG = 'cosmic-workout';
