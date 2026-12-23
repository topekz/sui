/** Runs the independent browser-test parts side by side. */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const file = fileURLToPath(new URL('./e2e.mjs', import.meta.url));
const codes = await Promise.all(['pages-360', 'pages-768', 'pages-1280', 'tutor-0', 'tutor-1', 'tutor-2', 'tutor-3', 'controls', 'answers', 'learn-0', 'learn-1', 'learn-2', 'memory', 'app'].map((x) => new Promise((r) => spawn(process.execPath, [file, x], { stdio: 'inherit' }).on('close', r))));
process.exit(codes.some(Boolean) ? 1 : 0);
