'use strict';
// Setzt NODE_TLS_REJECT_UNAUTHORIZED BEVOR tsx und alle Module geladen werden.
// Damit ist das Flag garantiert gesetzt, wenn die Anthropic SDK HTTPS-Verbindungen aufbaut.
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const { spawn } = require('child_process');

const child = spawn(
  'npx',
  ['tsx', 'watch', 'src/index.ts'],
  { stdio: 'inherit', env: process.env, shell: true }
);

child.on('exit', (code) => process.exit(code || 0));
child.on('error', (err) => { console.error('Fehler beim Starten des Servers:', err); process.exit(1); });
