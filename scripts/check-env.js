#!/usr/bin/env node
/**
 * Reports LOCAL DEMO vs CLOUD from .env without failing the process.
 * Exit 0 always when .env exists — empty Supabase keys are valid (demo).
 */
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  console.error('Missing .env — run: npm run setup');
  process.exit(1);
}

const raw = fs.readFileSync(envPath, 'utf8');
const vars = {};
for (const line of raw.split('\n')) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) vars[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
}

const checks = [
  ['EXPO_PUBLIC_SUPABASE_URL', 'Supabase URL'],
  ['EXPO_PUBLIC_SUPABASE_ANON_KEY', 'Supabase anon key'],
  ['EXPO_PUBLIC_ADMIN_PIN', 'Admin PIN'],
  ['EXPO_PUBLIC_PAYMENTS_API_URL', 'Payments API'],
  ['EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY', 'Stripe publishable'],
  ['EXPO_PUBLIC_SHIPPING_API_URL', 'Shipping API'],
  ['EXPO_PUBLIC_EAS_PROJECT_ID', 'EAS project (push)'],
];

const url = vars.EXPO_PUBLIC_SUPABASE_URL || '';
const key = vars.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
const cloud = Boolean(url && key);

console.log('\nSO GOOD Beauty — environment\n');
for (const [keyName, label] of checks) {
  const on = Boolean(vars[keyName]);
  const mark = on ? '✓' : '○';
  console.log(`  ${mark} ${label}${on ? '' : ' (empty)'}`);
}

console.log(`\nMode: ${cloud ? 'CLOUD' : 'LOCAL DEMO'}`);
console.log(
  cloud
    ? '  → Auth, DB sync, and checkout login gate will use Supabase.\n'
    : '  → App runs fully offline. Fill SUPABASE URL + anon key to switch to CLOUD.\n'
);
console.log('SQL (when creating a project):');
console.log('  1) supabase/schema.sql');
console.log('  2) supabase/migrations/002_phase2.sql');
console.log('  3) supabase/migrations/003_avatars_storage.sql');
console.log('  4) supabase/migrations/004_products_catalog.sql');
console.log('  5) supabase/migrations/005_orders.sql');
console.log('  6) supabase/migrations/006_payments.sql');
console.log('  7) supabase/migrations/007_admin_dashboard.sql');
console.log('  8) supabase/migrations/008_admin_ops.sql');
console.log('  9) supabase/migrations/009_notifications_rewards.sql');
console.log('Edge: create-payment, finalize-checkout, refund-payment, notify');
console.log('Admin web: cd admin-web && npm run dev\n');
console.log('Roadmap: docs/PHASE2_ROADMAP.md\n');
process.exit(0);
