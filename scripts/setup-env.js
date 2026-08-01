#!/usr/bin/env node
/**
 * One-shot local environment setup for SO GOOD Beauty.
 * Usage: npm run setup
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.join(__dirname, '..');
const envPath = path.join(root, '.env');
const examplePath = path.join(root, '.env.example');

console.log('\nSO GOOD Beauty — environment setup\n');

if (!fs.existsSync(envPath)) {
  fs.copyFileSync(examplePath, envPath);
  console.log('✓ Created .env from .env.example');
} else {
  console.log('✓ .env already exists');
}

console.log('→ Installing npm dependencies…');
execSync('npm install --legacy-peer-deps', { cwd: root, stdio: 'inherit' });

const env = fs.readFileSync(envPath, 'utf8');
const hasUrl = /EXPO_PUBLIC_SUPABASE_URL=.+\S/.test(env);
const hasKey = /EXPO_PUBLIC_SUPABASE_ANON_KEY=.+\S/.test(env);

console.log('\n── Status ──────────────────────────────────');
console.log(`  Node:     ${process.version}`);
console.log(`  .env:     ready`);
console.log(`  Supabase: ${hasUrl && hasKey ? 'configured' : 'NOT set (app runs in local demo)'}`);
console.log(`  Admin PIN: sogood (change in .env)`);
console.log('────────────────────────────────────────────');

if (!hasUrl || !hasKey) {
  console.log(`
Next (to go live):
  1. Create a project at https://supabase.com/dashboard
  2. SQL Editor → paste supabase/schema.sql → Run
  3. Project Settings → API → copy URL + anon key into .env
  4. npm start

Until then: npm start  (local / demo mode)
`);
} else {
  console.log('\nReady: npm start\n');
}
