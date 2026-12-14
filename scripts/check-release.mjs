// Run from the checkout for the release: node scripts/check-release.mjs PR_NUMBER
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const pr = process.argv[2];
assert.match(pr || '',/^\d+$/,'Pass the GitHub PR number');
const gh = (...args) => JSON.parse(execFileSync('gh',args,{encoding:'utf8'}));
const {state,mergeCommit} = gh('pr','view',pr,'--json','state,mergeCommit');
console.log('PR',pr,state,mergeCommit?.oid || '');
assert.equal(state,'MERGED');
const sha = mergeCommit.oid;
const {statuses} = gh('api',`repos/{owner}/{repo}/commits/${sha}/status`);
const deploy = statuses.find(s=>s.context==='CatManDog - CatManDog');
console.log('Railway production',deploy?.state || 'unknown');
assert.equal(deploy?.state,'success');
const path = readFileSync(new URL('../admin/index.html',import.meta.url),'utf8')
  .match(/src="(\/admin\/admin\.js\?v=[^"]+)"/)[1];
async function live(route) {
  const page = await fetch('https://catmandog.es'+route,{signal:AbortSignal.timeout(20000),redirect:'error'});
  console.log(route,page.status);
  assert.equal(page.status,200);
  return page.text();
}
assert.ok((await live('/admin/')).includes(path),'Admin version mismatch');
assert.equal((await live(path)).trim()===readFileSync(new URL('../admin/admin.js',import.meta.url),'utf8').trim(),true,'Admin script mismatch');
assert.match(await live('/'),/<html/i);
console.log('Live storefront and admin assets verified. Check the changed scenario separately.');
