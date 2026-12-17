// Compatibility entry point. Use the same state and live checks as seo-verify.
if (!process.argv.includes('--live')) process.argv.push('--live');
if (!process.argv.includes('--json')) process.argv.push('--json');
await import('./seo-verify.mjs');
