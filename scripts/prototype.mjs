// Runs any prototype/* branch in Expo.
//
//   npm run prototype                 pick from a list
//   npm run prototype -- deck         the branch whose name contains "deck"
//   npm run prototype -- deck --dev   development mode (fast refresh)
//
// Each branch runs from its own git worktree, so your checkout is never
// switched. Without --dev, Expo runs minified with dev mode off, which is how
// animation smoothness should be judged.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline/promises';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

// The main checkout, even when this is run from inside a worktree.
const root = dirname(git('rev-parse', '--path-format=absolute', '--git-common-dir'));

const args = process.argv.slice(2);
const dev = args.includes('--dev');
const query = args.find((a) => !a.startsWith('--'));

function fail(message) {
  console.error(message);
  process.exit(1);
}

function prototypes() {
  const refs = git('for-each-ref', '--format=%(refname)', 'refs/heads/prototype', 'refs/remotes/origin/prototype');
  const names = refs.split('\n').filter(Boolean).map((ref) => ref.replace(/^refs\/(heads|remotes\/origin)\//, ''));
  return [...new Set(names)].sort();
}

async function choose(all) {
  const matches = query ? all.filter((name) => name.includes(query)) : all;
  if (matches.length === 0) fail(`No prototype matches "${query}". Available:\n  ${all.join('\n  ')}`);
  if (query && matches.length === 1) return matches[0];

  matches.forEach((name, i) => console.log(`  ${i + 1}. ${name}`));
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await prompt.question('Which prototype? ');
  prompt.close();
  return matches[Number(answer) - 1] ?? fail('No such number.');
}

// The folder where the branch is already checked out, or a new worktree.
function folderFor(branch) {
  const entry = git('worktree', 'list', '--porcelain')
    .split('\n\n')
    .find((block) => block.split('\n').includes(`branch refs/heads/${branch}`));
  const existing = entry?.split('\n')[0].replace(/^worktree /, '');
  if (existing && existsSync(existing)) return existing;

  const folder = join(root, '.claude', 'worktrees', branch.replaceAll('/', '-'));
  // Creates the local branch from origin when it only exists there.
  execFileSync('git', ['worktree', 'add', folder, branch], { stdio: 'inherit' });
  return folder;
}

function run(command, commandArgs, cwd) {
  const { status } = spawnSync(command, commandArgs, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  return status ?? 0;
}

const all = prototypes();
if (all.length === 0) fail('No prototype/* branches. Try `git fetch`.');
const branch = await choose(all);
const folder = folderFor(branch);
const app = join(folder, 'apps', 'mobile');

// Without its own node_modules a worktree would silently borrow the main
// checkout's, which may not match the branch.
if (!existsSync(join(folder, 'node_modules')) && run('npm', ['install'], folder) !== 0) {
  fail('npm install failed.');
}

// .env is not in git, so a new worktree has none.
const env = join(root, 'apps', 'mobile', '.env');
if (existsSync(env) && !existsSync(join(app, '.env'))) copyFileSync(env, join(app, '.env'));

console.log(`\n${branch} (${folder})\n`);
process.exit(run('npx', ['expo', 'start', ...(dev ? [] : ['--no-dev', '--minify'])], app));
