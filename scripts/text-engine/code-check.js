// Code generator check: JavaScript snippets are parsed with node, Python with Python's ast (needs `python`), TypeScript with the
// TypeScript compiler (syntax and types), CSS, HTML and SQL by structure; Java, Kotlin, C++, C#, Go, Rust, Swift, PHP and Ruby only for balanced brackets and quotes
// (no compiler for them is used). Also checks that the first five languages still give the same text as the committed generator.
// Run: node scripts/text-engine/code-check.js
process.argv[2] = process.argv[2] || require('os').tmpdir() + '/freetyper-text-engine';
require('fs').mkdirSync(process.argv[2], { recursive: true });
// CSS/HTML/SQL with structure checks. Also prints samples per level.
const ts = require('typescript');
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const root = require('path').join(__dirname, '..', '..', 'src', 'components', 'skills', 'typing') + '/';
const out = process.argv[2] + '/eng/';
for (const rel of ['engine/rng', 'engine/code']) {
  const src = fs.readFileSync(root + rel + '.ts', 'utf8');
  const dest = out + rel + '.js'; fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2019' } }).outputText);
}
const C = require(out + 'engine/code.js'), R = require(out + 'engine/rng.js');
let bad = 0; const fail = (m) => { bad++; if (bad < 12) console.log('FAIL', m); };
const py = [];
const counts = {};
const ALL = ['js', 'ts', 'python', 'java', 'kotlin', 'cpp', 'csharp', 'go', 'rust', 'swift', 'php', 'ruby', 'sql', 'css', 'html'];
const ts_snippets = [];
const balanced = (text) => {
  const st = []; let q = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === String.fromCharCode(92)) i++; else if (ch === q) q = null; continue; }
    if (ch === '"') q = ch;
    else if ('([{'.includes(ch)) st.push(ch);
    else if (')]}'.includes(ch)) { if (st.pop() !== { ')': '(', ']': '[', '}': '{' }[ch]) return false; }
  }
  return !q && st.length === 0;
};
for (const language of ALL) {
  for (const level of [0, 1, 2]) {
    for (let i = 0; i < 400; i++) {
      const { text } = C.generateCode({ level, language, weight: () => 1, targetChars: 60 + (i % 4) * 60, rand: R.seeded(language + level + i) });
      counts[language] = (counts[language] || 0) + 1;
      if (!/^[\x20-\x7e]+$/.test(text)) fail('non-ascii ' + text);
      if (language !== 'python' && language !== 'js' && /\b(?:let|val|var|const)\s+(?:mut\s+)?(\w+)\b[^;=]*=\s*\1[.\s;]/.test(text)) fail('uses a name in its own declaration ' + language + ' ' + text);
      if (/^(\w+) = \1\.map/.test(text) || /; (\w+) = \1\.map/.test(text)) fail('ruby self map ' + text);
      if (text.length < 8) fail('too short ' + language + ' ' + text);
      if (['java', 'kotlin', 'cpp', 'csharp', 'go', 'rust', 'swift', 'php', 'ruby'].includes(language)) { if (!balanced(text)) fail(language + ' brackets ' + text); if (/\$\$|undefined|NaN/.test(text)) fail(language + ' junk ' + text); }
      if (language === 'ts' && i < 200) ts_snippets.push(text);
      if (language === 'js') { try { new vm.Script(text); } catch (e) { fail('js ' + e.message + ' :: ' + text); } }
      else if (language === 'python') py.push(text);
      else if (language === 'css') { if ((text.match(/{/g) || []).length !== (text.match(/}/g) || []).length) fail('css braces ' + text); }
      else if (language === 'html') { const o = (text.match(/<[a-z]+/g) || []).filter((t) => !['<input', '<a'].includes(t) || true).length; const cl = (text.match(/<\/[a-z0-9]+>/g) || []).length; if (!text.startsWith('<')) fail('html ' + text); if (cl === 0 && !text.includes('<input')) fail('html no closing ' + text); }
      else if (language === 'sql') { if (!/;$/.test(text)) fail('sql no semicolon ' + text); if ((text.match(/'/g) || []).length % 2) fail('sql quotes ' + text); }
    }
  }
}
// TypeScript: syntax and types with the real compiler (one program per snippet, library files read once)
{
  const opts = { target: ts.ScriptTarget.ES2022, lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'], strict: true, noEmit: true, types: [], noUnusedLocals: false };
  const host = ts.createCompilerHost(opts, true);
  const cache = new Map(); const gsf = host.getSourceFile.bind(host);
  host.getSourceFile = (f, l, ...r) => { if (!f.includes('lib.')) return gsf(f, l, ...r); if (!cache.has(f)) cache.set(f, gsf(f, l, ...r)); return cache.get(f); };
  let tsBad = 0, old;
  for (const text of ts_snippets) {
    const src = 'export {}; ' + text;
    const h = { ...host, getSourceFile: (f, l, ...r) => f === 'snippet.ts' ? ts.createSourceFile(f, src, l, true) : host.getSourceFile(f, l, ...r), fileExists: (f) => f === 'snippet.ts' || host.fileExists(f), readFile: (f) => f === 'snippet.ts' ? src : host.readFile(f), writeFile() {} };
    const prog = ts.createProgram(['snippet.ts'], opts, h, old); old = prog;
    const d = [...prog.getSyntacticDiagnostics(prog.getSourceFile('snippet.ts')), ...prog.getSemanticDiagnostics(prog.getSourceFile('snippet.ts'))];
    if (d.length) { tsBad++; fail('ts ' + ts.flattenDiagnosticMessageText(d[0].messageText, ' ') + ' :: ' + text); }
  }
  console.log(ts_snippets.length + ' typescript snippets,', tsBad, 'bad');
}
// The first five languages must give the same text as the committed generator (shared challenge links depend on it)
{
  let oldSrc = '';
  try { oldSrc = cp.execFileSync('git', ['show', (process.env.BASE || 'HEAD') + ':src/components/skills/typing/engine/code.ts'], { cwd: path.join(__dirname, '..', '..'), encoding: 'utf8', maxBuffer: 1 << 24 }); } catch { /* not in a repo */ }
  if (oldSrc && !oldSrc.includes('CODE_LANGUAGE_IDS')) {
    fs.mkdirSync(out + 'old/engine', { recursive: true });
    fs.copyFileSync(out + 'engine/rng.js', out + 'old/engine/rng.js');
    fs.writeFileSync(out + 'old/engine/code.js', ts.transpileModule(oldSrc, { compilerOptions: { module: 'commonjs', target: 'es2019' } }).outputText);
    const O = require(out + 'old/engine/code.js'); let diff = 0, n = 0;
    for (const language of [undefined, 'js', 'python', 'sql', 'css', 'html']) for (const level of [0, 1, 2]) for (let i = 0; i < 200; i++) {
      const args = (r) => ({ level, language, weight: (ch) => 1 + (ch.charCodeAt(0) % 3), targetChars: 60 + (i % 4) * 60, rand: r });
      const a = O.generateCode(args(R.seeded('same' + language + level + i))), b = C.generateCode(args(R.seeded('same' + language + level + i)));
      n++; if (a.text !== b.text || a.language !== b.language) { diff++; fail('changed ' + language + ' ' + a.text + ' => ' + b.text); }
    }
    console.log(n + ' old-language snippets compared with the committed generator,', diff, 'different');
  } else console.log('(committed generator already has the new languages: same-text comparison skipped)');
}
// Python: parse with the real parser
fs.writeFileSync(process.argv[2] + '/py-snippets.json', JSON.stringify(py));
const pyres = cp.spawnSync('python', ['-c', "import ast,json,sys\nxs=json.load(open(sys.argv[1]))\nbad=[]\nfor x in xs:\n    try: ast.parse(x)\n    except SyntaxError as e: bad.append((x,str(e)))\nprint(len(xs),'python snippets,',len(bad),'bad')\nfor b in bad[:8]: print(b)", process.argv[2] + '/py-snippets.json'], { encoding: 'utf8' });
console.log(pyres.stdout.trim(), pyres.stderr.trim());
if (/ 0 bad/.test(pyres.stdout) === false) bad++;
console.log('snippets per language', JSON.stringify(counts), '| failures', bad);
for (const level of [0, 1, 2]) {
  console.log('\n[level ' + level + ']');
  for (const language of ALL) console.log('  ' + language.padEnd(6), C.generateCode({ level, language, weight: () => 1, targetChars: 90, rand: R.seeded('show' + language + level) }).text);
}
process.exit(bad ? 1 : 0);
