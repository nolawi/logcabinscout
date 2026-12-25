// Read-only snapshot of committed queue and listing data, public Actions runs, and the live feed.
// Run: npm run ops:report. Prints the report; writes no files and never touches Instagram.
import { execFileSync } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';

const repository = 'https://api.github.com/repos/nolawi/logcabinscout';
const feedUrl = 'https://logcabinscout.com/listings.json';
const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const committed = path => JSON.parse(execFileSync('git', ['show', head + ':' + path], { encoding: 'utf8' }));
const { posts } = committed('data/instagram-queue.json');
const history = committed('data/instagram-post-history.json');
const { attempts } = committed('data/listing-status-history.json');
const feed = committed('public/listings.json');
const now = new Date();
const staleBefore = now.getTime() - 30 * 86400000;
const latestBy = (rows, getKey) => {
  const map = new Map();
  for (const row of rows) map.set(getKey(row), row);
  return map;
};

async function getJson(url, valid) {
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) return { error: 'HTTP ' + response.status };
    const data = await response.json();
    return valid(data) ? { data } : { error: 'unexpected response format' };
  } catch {
    return { error: 'network or JSON response unavailable' };
  }
}

const isFeed = data => Array.isArray(data) && data.every(row => row && typeof row.id === 'string')
  && new Set(data.map(row => row.id)).size === data.length;
const isWorkflow = data => Array.isArray(data?.workflow_runs);
const workflows = [
  ['Website deployment', 'deploy.yml'],
  ['Instagram publishing', 'instagram-queue.yml'],
  ['Meta connection check', 'meta-connection.yml'],
  ['RentCast discovery', 'rentcast-discover.yml'],
];
const [live, ...runs] = await Promise.all([
  getJson(feedUrl, isFeed),
  ...workflows.map(async ([name, file]) => {
    const url = repository + '/actions/workflows/' + file + '/runs?branch=main';
    const [recent, successful, failed] = await Promise.all([
      getJson(url + '&per_page=1', isWorkflow),
      getJson(url + '&status=success&per_page=1', isWorkflow),
      getJson(url + '&status=failure&per_page=1', isWorkflow),
    ]);
    return { name, recent, successful, failed };
  }),
]);

const claims = latestBy(history.posts, row => row.listingId);
const ready = posts.filter(post => !claims.has(post.listing.id));
const unresolved = [...claims.values()].filter(row => ['publishing', 'needs-review'].includes(row.state));
const unresolvedSources = [...latestBy(attempts, row => row.id).values()].filter(row => row.status === 'unknown');
const stale = feed.filter(row => Number.isFinite(Date.parse(row.lastCheckedAt)) && Date.parse(row.lastCheckedAt) < staleBefore);
const undated = feed.filter(row => !Number.isFinite(Date.parse(row.lastCheckedAt)));
const summarize = rows => rows.length ? rows.map(row => '- ' + row).join('\n') : '- None.';
const runLabel = ({data, error}) => {
  const run = data?.workflow_runs[0];
  if (error) return 'Unavailable (' + error + ')';
  if (!run) return 'No matching run';
  return '[' + String(run.conclusion ?? run.status) + '](' + run.html_url + ') · ' + run.updated_at;
};

console.log('# Log Cabin Scout operations report\n\nGenerated ' + now.toISOString() + ' from commit `' + head.slice(0, 7) + '`.');

console.log('\n## Instagram queue\n');
console.log('- Ready: ' + ready.length + ' of 7 target');
console.log('- Confirmed published: ' + [...claims.values()].filter(row => row.state === 'published').length);
console.log('- Publishing or awaiting reconciliation: ' + unresolved.length);
console.log(summarize(ready.map(post => post.id + ' · ' + post.listing.location)));
if (unresolved.length) console.log(summarize(unresolved.map(row => row.queueId + ' · ' + row.state)));
console.log('- Recorded confirmed failures: ' + (history.failedAttempts?.length ?? 0));

console.log('\n## Source checks\n');
console.log('- Last recorded check: ' + (attempts.at(-1)?.checkedAt ?? 'none'));
console.log('- Latest recorded result unconfirmed: ' + unresolvedSources.length);
if (unresolvedSources.length) console.log(summarize(unresolvedSources.map(row => row.id + ' · ' + row.checkedAt)));
console.log('- Listing facts older than 30 days: ' + stale.length + ' · no valid check date: ' + undated.length);
if (stale.length || undated.length) console.log(summarize([...stale, ...undated].map(row => row.id + ' · ' + (row.lastCheckedAt ?? 'no check date'))));

console.log('\n## Workflow runs\n');
console.log('| Workflow | Latest run | Latest success | Latest failure |\n| --- | --- | --- | --- |');
for (const { name, recent, successful, failed } of runs) {
  console.log('| ' + name + ' | ' + runLabel(recent) + ' | ' + runLabel(successful) + ' | ' + runLabel(failed) + ' |');
}
console.log('\nThe Meta connection check reports the last observed connection result. A failed run requires checking its logs to identify the cause.');

console.log('\n## Website deployment drift\n');
if (live.error) {
  console.log('Live feed unavailable (' + live.error + '). Deployment drift is unknown.');
} else {
  const liveById = latestBy(live.data, row => row.id);
  const committedById = latestBy(feed, row => row.id);
  const missing = feed.filter(row => !liveById.has(row.id));
  const different = feed.filter(row => liveById.has(row.id) && !isDeepStrictEqual(row, liveById.get(row.id)));
  const liveOnly = live.data.filter(row => !committedById.has(row.id));
  console.log('- ' + feed.length + ' committed listings · ' + live.data.length + ' live listings');
  console.log('- Committed and absent from the live feed: ' + missing.length);
  if (missing.length) console.log(summarize(missing.map(row => row.id + ' · ' + row.title)));
  console.log('- Present in both feeds with different data: ' + different.length);
  if (different.length) console.log(summarize(different.map(row => row.id + ' · ' + row.title)));
  console.log('- Live only: ' + liveOnly.length);
  if (liveOnly.length) console.log(summarize(liveOnly.map(row => row.id + ' · ' + row.title)));
}
