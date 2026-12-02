import { pickOne, pickWeighted, type Rand } from './rng';

/**
 * Makes short code to type, in fifteen languages. It is built from templates with names and numbers filled in, so no
 * two snippets are the same. A snippet has to be typeable as plain text with no Enter key, so every snippet is one
 * line: statements are joined with a space or a semicolon.
 *
 * Names are tracked inside a snippet: a name is declared once and later statements use names that exist, so the
 * JavaScript is valid (no `let x` twice). In Python a compound statement (for, if, def) cannot follow a semicolon,
 * so such a snippet is that one statement alone.
 *
 * What changes with the level: Beginner is short statements; Intermediate adds functions, conditions and loops;
 * Advanced adds arrow functions, objects, queries with several parts, and more symbols. Tests run JavaScript and
 * Python snippets through the real parsers and TypeScript through the TypeScript compiler (syntax and types); Java,
 * Kotlin, C++, C#, Go, Rust, Swift, PHP and Ruby are checked for balanced brackets and quotes only, since no compiler for them is used.
 *
 * The languages added after the first five (TypeScript, Java, Kotlin, C++, C#, Go, Rust, Swift, PHP, Ruby) are never picked by "Any", so
 * a shared challenge link made before they existed gives the same text as before.
 */

export type CodeLanguage = 'js' | 'ts' | 'python' | 'java' | 'kotlin' | 'cpp' | 'csharp' | 'go' | 'rust' | 'swift' | 'php' | 'ruby' | 'sql' | 'css' | 'html';

/** In the order the language buttons show. */
export const CODE_LANGUAGE_NAMES: Record<CodeLanguage, string> = {
  js: 'JavaScript',
  ts: 'TypeScript',
  python: 'Python',
  java: 'Java',
  kotlin: 'Kotlin',
  cpp: 'C++',
  csharp: 'C#',
  go: 'Go',
  rust: 'Rust',
  swift: 'Swift',
  php: 'PHP',
  ruby: 'Ruby',
  sql: 'SQL',
  css: 'CSS',
  html: 'HTML',
};

export const CODE_LANGUAGE_IDS = Object.keys(CODE_LANGUAGE_NAMES) as CodeLanguage[];

export interface CodeRequest {
  /** 0 Beginner, 1 Intermediate, 2 Advanced. */
  level: 0 | 1 | 2;
  /** How much a letter should be practised; names are chosen to favour weak keys. */
  weight: (letter: string) => number;
  /** Stop once the text has at least this many characters. */
  targetChars: number;
  rand: Rand;
  language?: CodeLanguage;
}

export interface CodeText {
  text: string;
  language: CodeLanguage;
}

const NOUNS = ['user', 'item', 'price', 'total', 'count', 'name', 'age', 'list', 'score', 'level', 'value', 'index', 'result', 'data', 'size', 'color', 'width', 'height', 'title', 'page', 'order', 'email', 'city', 'speed', 'money', 'path', 'step', 'rate', 'limit', 'cart', 'task', 'note', 'team', 'game', 'tag'];
const VERBS = ['get', 'set', 'add', 'remove', 'update', 'find', 'load', 'save', 'show', 'hide', 'check', 'make', 'format', 'parse', 'clear', 'reset', 'toggle', 'build', 'send'];
const WORDS = ['hello', 'world', 'typing', 'quick', 'green', 'blue', 'ready', 'start', 'done', 'apple', 'river', 'happy', 'sunny', 'light', 'paper', 'garden'];
const TABLES = ['users', 'items', 'orders', 'products', 'tasks', 'scores', 'teams', 'notes', 'games', 'cities'];
const COLORS = ['red', 'blue', 'green', 'black', 'gray', 'orange', 'purple', 'white'];
const TAGS = ['p', 'b', 'em', 'h1', 'h2', 'li', 'span'];

interface Ctx {
  r: Rand;
  weight: (letter: string) => number;
  level: 0 | 1 | 2;
  /** Every name declared in this snippet (variables and functions). */
  declared: string[];
  /** Just the variables, which later statements may use. */
  vars: string[];
  /** Typed languages only: variables by kind, so a template never adds to a string or prints an array. */
  nums: string[];
  strs: string[];
  arrs: string[];
}

function score(ctx: Ctx, w: string): number {
  let s = 0;
  for (const ch of w) s += ctx.weight(ch);
  return Math.pow(s / Math.max(1, w.length), 1.5);
}

function name(ctx: Ctx, list: readonly string[], not: readonly string[] = []): string {
  const usable = list.filter((w) => !not.includes(w));
  return pickWeighted(usable.length ? usable : list, (w) => score(ctx, w), ctx.r);
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** A fresh variable name (not declared yet): one word, or two joined (camelCase, snake_case in Python) from Intermediate. */
function declare(ctx: Ctx, style: 'camel' | 'snake'): string {
  for (let i = 0; i < 40; i++) {
    const a = name(ctx, NOUNS);
    let id = a;
    if (ctx.level > 0 && ctx.r() < 0.45) {
      const b = name(ctx, NOUNS, [a]);
      id = style === 'camel' ? a + cap(b) : a + '_' + b;
    }
    if (!ctx.declared.includes(id)) {
      ctx.declared.push(id);
      ctx.vars.push(id);
      return id;
    }
  }
  const fallback = `item${ctx.declared.length + 1}`;
  ctx.declared.push(fallback);
  ctx.vars.push(fallback);
  return fallback;
}

/** A name that already exists in the snippet (or a fresh one when nothing is declared yet). */
function existing(ctx: Ctx, style: 'camel' | 'snake'): string {
  return ctx.vars.length ? pickOne(ctx.vars, ctx.r) : declare(ctx, style);
}

function fnName(ctx: Ctx, style: 'camel' | 'snake' | 'pascal'): string {
  for (let i = 0; i < 40; i++) {
    const v = name(ctx, VERBS);
    const n = name(ctx, NOUNS);
    const id = style === 'camel' ? v + cap(n) : style === 'pascal' ? cap(v) + cap(n) : v + '_' + n;
    if (!ctx.declared.includes(id)) {
      ctx.declared.push(id);
      return id;
    }
  }
  return `run${ctx.declared.length}`;
}

function num(ctx: Ctx, max = 99): number {
  return 1 + Math.floor(ctx.r() * (ctx.level === 0 ? 9 : max));
}

type Kind = 'num' | 'str' | 'arr' | 'print';

/** A new variable of one kind (a number, a string or an array). */
function declareKind(ctx: Ctx, style: 'camel' | 'snake', kind: Exclude<Kind, 'print'>): string {
  const id = declare(ctx, style);
  (kind === 'num' ? ctx.nums : kind === 'str' ? ctx.strs : ctx.arrs).push(id);
  return id;
}

function pool(ctx: Ctx, kind: Kind): string[] {
  return kind === 'num' ? ctx.nums : kind === 'str' ? ctx.strs : kind === 'arr' ? ctx.arrs : [...ctx.nums, ...ctx.strs];
}

/** A variable of this kind that already exists in the snippet (a template that needs one only runs once there is one). */
function have(ctx: Ctx, kind: Kind): string {
  return pickOne(pool(ctx, kind), ctx.r);
}

/** A fresh type name such as User or Order (interfaces, types, enums). */
function typeName(ctx: Ctx): string {
  for (let i = 0; i < 40; i++) {
    const id = cap(name(ctx, NOUNS));
    if (!ctx.declared.includes(id)) {
      ctx.declared.push(id);
      return id;
    }
  }
  return `Type${ctx.declared.length + 1}`;
}

type Template = {
  level: 0 | 1 | 2;
  make: (c: Ctx) => string;
  /** A statement that must stand alone on its line (Python for, if, def; a method or struct in Java, C++, C#, Go, Rust). */
  alone?: boolean;
  /** Typed languages: only usable once the snippet has a variable of this kind. */
  needs?: Kind;
};

const JS: Template[] = [
  { level: 0, make: (c) => `let ${declare(c, 'camel')} = ${num(c)};` },
  { level: 0, make: (c) => `const ${declare(c, 'camel')} = "${name(c, WORDS)}";` },
  { level: 0, make: (c) => `console.log(${existing(c, 'camel')});` },
  { level: 0, make: (c) => { const a = existing(c, 'camel'); return `${a} = ${a} + ${num(c)};`; } },
  { level: 1, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `function ${fnName(c, 'camel')}(${x}, ${y}) { return ${x} + ${y}; }`; } },
  { level: 1, make: (c) => { const a = existing(c, 'camel'); return `if (${a} > ${num(c)}) { ${a} = 0; }`; } },
  { level: 1, make: (c) => `for (let i = 0; i < ${num(c, 20)}; i++) { console.log(i); }` },
  { level: 1, make: (c) => `const ${declare(c, 'camel')} = [${num(c)}, ${num(c)}, ${num(c)}];` },
  { level: 1, make: (c) => { const a = existing(c, 'camel'); return `while (${a} < ${num(c, 50)}) { ${a}++; }`; } },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `const ${fnName(c, 'camel')} = (${x}) => ${x} * ${num(c, 20)};`; } },
  { level: 2, make: (c) => { const src = existing(c, 'camel'); return `const { ${declare(c, 'camel')}, ${declare(c, 'camel')} } = ${src};`; } },
  { level: 2, make: (c) => { const a = name(c, NOUNS); const b = name(c, NOUNS, [a]); return `const ${declare(c, 'camel')} = { ${a}: ${num(c)}, ${b}: "${name(c, WORDS)}" };`; } },
  { level: 2, make: (c) => { const src = existing(c, 'camel'); return `const ${declare(c, 'camel')} = ${src}.map((n) => n + ${num(c, 9)}).filter(Boolean);`; } },
  { level: 2, make: (c) => `async function ${fnName(c, 'camel')}() { const res = await fetch("/api/${name(c, NOUNS)}"); return res.json(); }` },
  { level: 2, make: (c) => `try { ${fnName(c, 'camel')}(); } catch (err) { console.error(err); }` },
  { level: 2, make: (c) => `const ${declare(c, 'camel')} = ${num(c)} > ${num(c)} ? "${name(c, WORDS)}" : "${name(c, WORDS, [])}";` },
];

const PY: Template[] = [
  { level: 0, make: (c) => `${declare(c, 'snake')} = ${num(c)}` },
  { level: 0, make: (c) => `print("${name(c, WORDS)}")` },
  { level: 0, make: (c) => `${declare(c, 'snake')} = "${name(c, WORDS)}"` },
  { level: 1, make: (c) => `${declare(c, 'snake')} = [${num(c)}, ${num(c)}, ${num(c)}]` },
  { level: 1, make: (c) => { const a = existing(c, 'snake'); return `${a} = ${a} + ${num(c)}`; } },
  { level: 1, make: (c) => `print(len(${existing(c, 'snake')}))` },
  { level: 1, alone: true, make: (c) => `for i in range(${num(c, 20)}): print(i)` },
  { level: 1, alone: true, make: (c) => `if ${existing(c, 'snake')} > ${num(c)}: print("${name(c, WORDS)}")` },
  { level: 2, make: (c) => `squares = [n * n for n in range(${num(c, 20)})]` },
  { level: 2, make: (c) => `${fnName(c, 'snake')} = lambda n: n + ${num(c, 20)}` },
  { level: 2, make: (c) => { const a = name(c, NOUNS); const b = name(c, NOUNS, [a]); return `${declare(c, 'snake')} = {"${a}": ${num(c)}, "${b}": "${name(c, WORDS)}"}`; } },
  { level: 2, make: (c) => `names = [w.upper() for w in ["${name(c, WORDS)}", "${name(c, WORDS)}"]]` },
  { level: 2, alone: true, make: (c) => { const x = name(c, NOUNS); return `def ${fnName(c, 'snake')}(${x}, step=${num(c, 9)}): return ${x} * step`; } },
];

const SQL: Template[] = [
  { level: 0, make: (c) => `SELECT * FROM ${pickOne(TABLES, c.r)};` },
  { level: 0, make: (c) => `SELECT ${name(c, NOUNS)} FROM ${pickOne(TABLES, c.r)};` },
  { level: 0, make: (c) => `SELECT * FROM ${pickOne(TABLES, c.r)} LIMIT ${num(c)};` },
  { level: 1, make: (c) => { const a = name(c, NOUNS); const b = name(c, NOUNS, [a]); return `SELECT ${a}, ${b} FROM ${pickOne(TABLES, c.r)} WHERE ${a} > ${num(c)};`; } },
  { level: 1, make: (c) => `SELECT COUNT(*) FROM ${pickOne(TABLES, c.r)};` },
  { level: 1, make: (c) => `SELECT * FROM ${pickOne(TABLES, c.r)} ORDER BY ${name(c, NOUNS)};` },
  { level: 2, make: (c) => { const k = name(c, NOUNS); return `SELECT ${k}, SUM(${name(c, NOUNS, [k])}) FROM ${pickOne(TABLES, c.r)} GROUP BY ${k} ORDER BY ${k} DESC;`; } },
  { level: 2, make: (c) => `UPDATE ${pickOne(TABLES, c.r)} SET ${name(c, NOUNS)} = '${name(c, WORDS)}' WHERE id = ${num(c)};` },
  { level: 2, make: (c) => { const a = name(c, NOUNS); const b = name(c, NOUNS, [a]); return `INSERT INTO ${pickOne(TABLES, c.r)} (${a}, ${b}) VALUES ('${name(c, WORDS)}', ${num(c)});`; } },
];

const CSS: Template[] = [
  { level: 0, make: (c) => `.${name(c, NOUNS)} { color: ${pickOne(COLORS, c.r)}; }` },
  { level: 0, make: (c) => `${pickOne(['p', 'h1', 'a', 'li', 'body'], c.r)} { color: ${pickOne(COLORS, c.r)}; }` },
  { level: 0, make: () => `body { margin: 0; }` },
  { level: 1, make: (c) => `.${name(c, NOUNS)} { margin: ${num(c, 30)}px; padding: ${num(c, 30)}px; }` },
  { level: 1, make: (c) => `#${name(c, NOUNS)} { width: ${num(c, 90)}%; height: ${num(c, 90)}px; }` },
  { level: 2, make: (c) => `.${name(c, NOUNS)}:hover > a { background: ${pickOne(COLORS, c.r)}; border-radius: ${num(c, 20)}px; }` },
  { level: 2, make: (c) => `@media (max-width: ${100 + num(c, 90) * 10}px) { .${name(c, NOUNS)} { display: none; } }` },
];

const HTML: Template[] = [
  { level: 0, make: (c) => { const t = pickOne(TAGS, c.r); return `<${t}>${cap(name(c, WORDS))}</${t}>`; } },
  { level: 1, make: (c) => `<a href="/${name(c, NOUNS)}">${cap(name(c, WORDS))}</a>` },
  { level: 1, make: (c) => { const a = name(c, WORDS); return `<ul><li>${a}</li><li>${name(c, WORDS, [a])}</li></ul>`; } },
  { level: 2, make: (c) => `<div class="${name(c, NOUNS)}"><button type="button" onclick="${fnName(c, 'camel')}()">${cap(name(c, WORDS))}</button></div>` },
  { level: 2, make: (c) => `<input type="text" name="${name(c, NOUNS)}" placeholder="${cap(name(c, WORDS))}">` },
];

// The templates below for TypeScript, Java, Kotlin, C++, C#, Go, Rust, Swift, PHP and Ruby track what each variable is (number, string or
// array), and a template marked `needs` only runs once the snippet has a variable of that kind.
const TS: Template[] = [
  { level: 0, make: (c) => `let ${declareKind(c, 'camel', 'num')}: number = ${num(c)};` },
  { level: 0, make: (c) => `const ${declareKind(c, 'camel', 'str')}: string = "${name(c, WORDS)}";` },
  { level: 0, needs: 'print', make: (c) => `console.log(${have(c, 'print')});` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `${a} = ${a} + ${num(c)};`; } },
  { level: 1, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `function ${fnName(c, 'camel')}(${x}: number, ${y}: number): number { return ${x} + ${y}; }`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if (${a} > ${num(c)}) { ${a} = 0; }`; } },
  { level: 1, make: (c) => `for (let i = 0; i < ${num(c, 20)}; i++) { console.log(i); }` },
  { level: 1, make: (c) => `const ${declareKind(c, 'camel', 'arr')}: number[] = [${num(c)}, ${num(c)}, ${num(c)}];` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `while (${a} < ${num(c, 50)}) { ${a}++; }`; } },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `const ${fnName(c, 'camel')} = (${x}: number): number => ${x} * ${num(c, 20)};`; } },
  { level: 2, make: (c) => { const t = typeName(c); const a = name(c, NOUNS); return `interface ${t} { ${a}: string; ${name(c, NOUNS, [a])}: number }`; } },
  { level: 2, make: (c) => `type ${typeName(c)} = string | number;` },
  { level: 2, make: (c) => `enum ${typeName(c)} { ${cap(name(c, WORDS))}, Other }` },
  { level: 2, make: (c) => `function ${fnName(c, 'camel')}<T>(items: T[]): T { return items[0]; }` },
  { level: 2, make: (c) => `async function ${fnName(c, 'camel')}(): Promise<void> { const res = await fetch("/api/${name(c, NOUNS)}"); console.log(res.status); }` },
  { level: 2, needs: 'arr', make: (c) => { const src = have(c, 'arr'); return `const ${declareKind(c, 'camel', 'arr')} = ${src}.map((n: number) => n + ${num(c, 9)});`; } },
  { level: 2, make: () => `try { JSON.parse("{}"); } catch (err) { console.error(err); }` },
];

const JAVA: Template[] = [
  { level: 0, make: (c) => `int ${declareKind(c, 'camel', 'num')} = ${num(c)};` },
  { level: 0, make: (c) => `String ${declareKind(c, 'camel', 'str')} = "${name(c, WORDS)}";` },
  { level: 0, needs: 'print', make: (c) => `System.out.println(${have(c, 'print')});` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `${a} = ${a} + ${num(c)};`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if (${a} > ${num(c)}) { ${a} = 0; }`; } },
  { level: 1, make: (c) => `for (int i = 0; i < ${num(c, 20)}; i++) { System.out.println(i); }` },
  { level: 1, make: (c) => `int[] ${declareKind(c, 'camel', 'arr')} = {${num(c)}, ${num(c)}, ${num(c)}};` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `while (${a} < ${num(c, 50)}) { ${a}++; }`; } },
  { level: 1, alone: true, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `public static int ${fnName(c, 'camel')}(int ${x}, int ${y}) { return ${x} + ${y}; }`; } },
  { level: 2, needs: 'arr', make: (c) => `for (int n : ${have(c, 'arr')}) { System.out.println(n); }` },
  { level: 2, make: (c) => `List<Integer> ${declare(c, 'camel')} = new ArrayList<>();` },
  { level: 2, make: (c) => `Map<String, Integer> ${declare(c, 'camel')} = new HashMap<>();` },
  { level: 2, make: (c) => `String ${declareKind(c, 'camel', 'str')} = ${num(c)} > ${num(c)} ? "${name(c, WORDS)}" : "${name(c, WORDS)}";` },
  { level: 2, make: () => `try { Thread.sleep(100); } catch (InterruptedException e) { e.printStackTrace(); }` },
  { level: 2, needs: 'num', make: (c) => `System.out.println("Total: " + ${have(c, 'num')});` },
  { level: 2, alone: true, make: (c) => `public static void ${fnName(c, 'camel')}(String ${name(c, NOUNS)}) { System.out.println("${name(c, WORDS)}"); }` },
];

const CPP: Template[] = [
  { level: 0, make: (c) => `int ${declareKind(c, 'camel', 'num')} = ${num(c)};` },
  { level: 0, make: (c) => `std::string ${declareKind(c, 'camel', 'str')} = "${name(c, WORDS)}";` },
  { level: 0, needs: 'print', make: (c) => `std::cout << ${have(c, 'print')} << std::endl;` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `${a} = ${a} + ${num(c)};`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if (${a} > ${num(c)}) { ${a} = 0; }`; } },
  { level: 1, make: (c) => `for (int i = 0; i < ${num(c, 20)}; i++) { std::cout << i << std::endl; }` },
  { level: 1, make: (c) => `std::vector<int> ${declareKind(c, 'camel', 'arr')} = {${num(c)}, ${num(c)}, ${num(c)}};` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `while (${a} < ${num(c, 50)}) { ${a}++; }`; } },
  { level: 1, alone: true, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `int ${fnName(c, 'camel')}(int ${x}, int ${y}) { return ${x} + ${y}; }`; } },
  { level: 2, needs: 'arr', make: (c) => `for (int n : ${have(c, 'arr')}) { std::cout << n << std::endl; }` },
  { level: 2, needs: 'arr', make: (c) => `${have(c, 'arr')}.push_back(${num(c)});` },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `auto ${fnName(c, 'camel')} = [](int ${x}) { return ${x} * ${num(c, 20)}; };`; } },
  { level: 2, make: (c) => { const a = name(c, WORDS); return `std::map<std::string, int> ${declare(c, 'camel')} = {{"${a}", ${num(c)}}, {"${name(c, WORDS, [a])}", ${num(c)}}};`; } },
  { level: 2, needs: 'num', make: (c) => `std::cout << (${have(c, 'num')} > ${num(c)} ? "${name(c, WORDS)}" : "${name(c, WORDS)}") << std::endl;` },
  { level: 2, make: (c) => `auto ${declare(c, 'camel')} = std::make_unique<int>(${num(c)});` },
  { level: 2, alone: true, make: (c) => `void ${fnName(c, 'camel')}(const std::string& ${name(c, NOUNS)}) { std::cout << "${name(c, WORDS)}" << std::endl; }` },
];

const CSHARP: Template[] = [
  { level: 0, make: (c) => `int ${declareKind(c, 'camel', 'num')} = ${num(c)};` },
  { level: 0, make: (c) => `string ${declareKind(c, 'camel', 'str')} = "${name(c, WORDS)}";` },
  { level: 0, needs: 'print', make: (c) => `Console.WriteLine(${have(c, 'print')});` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `${a} = ${a} + ${num(c)};`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if (${a} > ${num(c)}) { ${a} = 0; }`; } },
  { level: 1, make: (c) => `for (int i = 0; i < ${num(c, 20)}; i++) { Console.WriteLine(i); }` },
  { level: 1, make: (c) => `int[] ${declareKind(c, 'camel', 'arr')} = { ${num(c)}, ${num(c)}, ${num(c)} };` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `while (${a} < ${num(c, 50)}) { ${a}++; }`; } },
  { level: 1, alone: true, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `static int ${fnName(c, 'pascal')}(int ${x}, int ${y}) { return ${x} + ${y}; }`; } },
  { level: 2, needs: 'arr', make: (c) => `foreach (var n in ${have(c, 'arr')}) { Console.WriteLine(n); }` },
  { level: 2, make: (c) => `var ${declare(c, 'camel')} = new List<int> { ${num(c)}, ${num(c)}, ${num(c)} };` },
  { level: 2, make: (c) => { const a = name(c, WORDS); return `var ${declare(c, 'camel')} = new Dictionary<string, int> { { "${a}", ${num(c)} }, { "${name(c, WORDS, [a])}", ${num(c)} } };`; } },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `Func<int, int> ${fnName(c, 'camel')} = ${x} => ${x} * ${num(c, 20)};`; } },
  { level: 2, needs: 'num', make: (c) => `Console.WriteLine($"Total: {${have(c, 'num')}}");` },
  { level: 2, make: (c) => `string ${declareKind(c, 'camel', 'str')} = ${num(c)} > ${num(c)} ? "${name(c, WORDS)}" : "${name(c, WORDS)}";` },
  { level: 2, make: () => `try { Console.WriteLine(int.Parse("42")); } catch (Exception e) { Console.WriteLine(e.Message); }` },
  { level: 2, alone: true, make: (c) => `static void ${fnName(c, 'pascal')}(string ${name(c, NOUNS)}) { Console.WriteLine("${name(c, WORDS)}"); }` },
];

const GO: Template[] = [
  { level: 0, make: (c) => `${declareKind(c, 'camel', 'num')} := ${num(c)}` },
  { level: 0, make: (c) => `${declareKind(c, 'camel', 'str')} := "${name(c, WORDS)}"` },
  { level: 0, needs: 'print', make: (c) => `fmt.Println(${have(c, 'print')})` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `${a} = ${a} + ${num(c)}`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if ${a} > ${num(c)} { ${a} = 0 }`; } },
  { level: 1, make: (c) => `for i := 0; i < ${num(c, 20)}; i++ { fmt.Println(i) }` },
  { level: 1, make: (c) => `${declareKind(c, 'camel', 'arr')} := []int{${num(c)}, ${num(c)}, ${num(c)}}` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `for ${a} < ${num(c, 50)} { ${a}++ }`; } },
  { level: 1, alone: true, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `func ${fnName(c, 'camel')}(${x} int, ${y} int) int { return ${x} + ${y} }`; } },
  { level: 2, needs: 'arr', make: (c) => `for _, n := range ${have(c, 'arr')} { fmt.Println(n) }` },
  { level: 2, needs: 'arr', make: (c) => { const a = have(c, 'arr'); return `${a} = append(${a}, ${num(c)})`; } },
  { level: 2, make: (c) => { const a = name(c, WORDS); return `${declare(c, 'camel')} := map[string]int{"${a}": ${num(c)}, "${name(c, WORDS, [a])}": ${num(c)}}`; } },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `${fnName(c, 'camel')} := func(${x} int) int { return ${x} * ${num(c, 20)} }`; } },
  { level: 2, needs: 'arr', make: (c) => `fmt.Println(len(${have(c, 'arr')}))` },
  { level: 2, make: (c) => `defer fmt.Println("${name(c, WORDS)}")` },
  { level: 2, alone: true, make: (c) => { const a = name(c, NOUNS); return `type ${typeName(c)} struct { ${cap(a)} string; ${cap(name(c, NOUNS, [a]))} int }`; } },
];

const RUST: Template[] = [
  { level: 0, make: (c) => `let mut ${declareKind(c, 'snake', 'num')} = ${num(c)};` },
  { level: 0, make: (c) => `let ${declareKind(c, 'snake', 'str')} = "${name(c, WORDS)}";` },
  { level: 0, needs: 'print', make: (c) => `println!("{}", ${have(c, 'print')});` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `${a} = ${a} + ${num(c)};`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if ${a} > ${num(c)} { ${a} = 0; }`; } },
  { level: 1, make: (c) => `for i in 0..${num(c, 20)} { println!("{}", i); }` },
  { level: 1, make: (c) => `let ${declareKind(c, 'snake', 'arr')} = vec![${num(c)}, ${num(c)}, ${num(c)}];` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `while ${a} < ${num(c, 50)} { ${a} += 1; }`; } },
  { level: 1, alone: true, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `fn ${fnName(c, 'snake')}(${x}: i32, ${y}: i32) -> i32 { ${x} + ${y} }`; } },
  { level: 2, needs: 'arr', make: (c) => `for n in &${have(c, 'arr')} { println!("{}", n); }` },
  { level: 2, needs: 'arr', make: (c) => `println!("{:?}", ${have(c, 'arr')});` },
  { level: 2, needs: 'arr', make: (c) => { const src = have(c, 'arr'); return `let ${declareKind(c, 'snake', 'arr')}: Vec<i32> = ${src}.iter().map(|x| x + ${num(c, 9)}).collect();`; } },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `let ${fnName(c, 'snake')} = |${x}: i32| ${x} * ${num(c, 20)};`; } },
  { level: 2, make: (c) => `let ${declare(c, 'snake')}: Option<i32> = Some(${num(c)});` },
  { level: 2, needs: 'num', make: (c) => `match ${have(c, 'num')} { ${num(c)} => println!("${name(c, WORDS)}"), _ => println!("${name(c, WORDS)}") }` },
  { level: 2, make: (c) => `let ${declareKind(c, 'snake', 'str')}: String = String::from("${name(c, WORDS)}");` },
  { level: 2, alone: true, make: (c) => { const a = name(c, NOUNS); return `struct ${typeName(c)} { ${a}: String, ${name(c, NOUNS, [a])}: i32 }`; } },
];

const PHP: Template[] = [
  { level: 0, make: (c) => `$${declareKind(c, 'camel', 'num')} = ${num(c)};` },
  { level: 0, make: (c) => `$${declareKind(c, 'camel', 'str')} = "${name(c, WORDS)}";` },
  { level: 0, needs: 'print', make: (c) => `echo $${have(c, 'print')};` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `$${a} = $${a} + ${num(c)};`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if ($${a} > ${num(c)}) { $${a} = 0; }`; } },
  { level: 1, make: (c) => `for ($i = 0; $i < ${num(c, 20)}; $i++) { echo $i; }` },
  { level: 1, make: (c) => `$${declareKind(c, 'camel', 'arr')} = [${num(c)}, ${num(c)}, ${num(c)}];` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `while ($${a} < ${num(c, 50)}) { $${a}++; }`; } },
  { level: 1, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `function ${fnName(c, 'camel')}($${x}, $${y}) { return $${x} + $${y}; }`; } },
  { level: 2, needs: 'arr', make: (c) => `foreach ($${have(c, 'arr')} as $n) { echo $n; }` },
  { level: 2, needs: 'arr', make: (c) => `$${have(c, 'arr')}[] = ${num(c)};` },
  { level: 2, needs: 'arr', make: (c) => `echo count($${have(c, 'arr')});` },
  { level: 2, make: (c) => { const a = name(c, WORDS); return `$${declare(c, 'camel')} = ["${a}" => ${num(c)}, "${name(c, WORDS, [a])}" => ${num(c)}];`; } },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `$${fnName(c, 'camel')} = fn($${x}) => $${x} * ${num(c, 20)};`; } },
  { level: 2, needs: 'num', make: (c) => `echo "Total: $${have(c, 'num')}";` },
  { level: 2, make: (c) => `try { throw new Exception("${name(c, WORDS)}"); } catch (Exception $e) { echo $e->getMessage(); }` },
  { level: 2, needs: 'num', make: (c) => `$${declareKind(c, 'camel', 'str')} = $${have(c, 'num')} > ${num(c)} ? "${name(c, WORDS)}" : "${name(c, WORDS)}";` },
];

const KOTLIN: Template[] = [
  { level: 0, make: (c) => `var ${declareKind(c, 'camel', 'num')} = ${num(c)}` },
  { level: 0, make: (c) => `val ${declareKind(c, 'camel', 'str')} = "${name(c, WORDS)}"` },
  { level: 0, needs: 'print', make: (c) => `println(${have(c, 'print')})` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `${a} = ${a} + ${num(c)}`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if (${a} > ${num(c)}) { ${a} = 0 }`; } },
  { level: 1, make: (c) => `for (i in 0 until ${num(c, 20)}) { println(i) }` },
  { level: 1, make: (c) => `val ${declareKind(c, 'camel', 'arr')} = listOf(${num(c)}, ${num(c)}, ${num(c)})` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `while (${a} < ${num(c, 50)}) { ${a}++ }`; } },
  { level: 1, alone: true, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `fun ${fnName(c, 'camel')}(${x}: Int, ${y}: Int): Int { return ${x} + ${y} }`; } },
  { level: 2, needs: 'arr', make: (c) => `for (n in ${have(c, 'arr')}) { println(n) }` },
  { level: 2, needs: 'arr', make: (c) => { const src = have(c, 'arr'); return `val ${declareKind(c, 'camel', 'arr')} = ${src}.map { it + ${num(c, 9)} }`; } },
  { level: 2, make: (c) => { const a = name(c, WORDS); return `val ${declare(c, 'camel')} = mapOf("${a}" to ${num(c)}, "${name(c, WORDS, [a])}" to ${num(c)})`; } },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `val ${fnName(c, 'camel')} = { ${x}: Int -> ${x} * ${num(c, 20)} }`; } },
  { level: 2, needs: 'num', make: (c) => `println("Total: $${have(c, 'num')}")` },
  { level: 2, make: (c) => `val ${declareKind(c, 'camel', 'str')} = if (${num(c)} > ${num(c)}) "${name(c, WORDS)}" else "${name(c, WORDS)}"` },
  { level: 2, make: (c) => `var ${declare(c, 'camel')}: Int? = ${num(c)}` },
  { level: 2, alone: true, make: (c) => { const a = name(c, NOUNS); return `data class ${typeName(c)}(val ${a}: String, val ${name(c, NOUNS, [a])}: Int)`; } },
];

const SWIFT: Template[] = [
  { level: 0, make: (c) => `var ${declareKind(c, 'camel', 'num')} = ${num(c)}` },
  { level: 0, make: (c) => `let ${declareKind(c, 'camel', 'str')} = "${name(c, WORDS)}"` },
  { level: 0, needs: 'print', make: (c) => `print(${have(c, 'print')})` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `${a} = ${a} + ${num(c)}`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if ${a} > ${num(c)} { ${a} = 0 }`; } },
  { level: 1, make: (c) => `for i in 0..<${num(c, 20)} { print(i) }` },
  { level: 1, make: (c) => `let ${declareKind(c, 'camel', 'arr')} = [${num(c)}, ${num(c)}, ${num(c)}]` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `while ${a} < ${num(c, 50)} { ${a} += 1 }`; } },
  { level: 1, alone: true, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `func ${fnName(c, 'camel')}(${x}: Int, ${y}: Int) -> Int { return ${x} + ${y} }`; } },
  { level: 2, needs: 'arr', make: (c) => `for n in ${have(c, 'arr')} { print(n) }` },
  { level: 2, needs: 'arr', make: (c) => { const src = have(c, 'arr'); return `let ${declareKind(c, 'camel', 'arr')} = ${src}.map { $0 + ${num(c, 9)} }`; } },
  { level: 2, make: (c) => { const a = name(c, WORDS); return `let ${declare(c, 'camel')} = ["${a}": ${num(c)}, "${name(c, WORDS, [a])}": ${num(c)}]`; } },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `let ${fnName(c, 'camel')} = { (${x}: Int) -> Int in ${x} * ${num(c, 20)} }`; } },
  { level: 2, needs: 'num', make: (c) => `print("Total: \\(${have(c, 'num')})")` },
  { level: 2, make: (c) => `let ${declareKind(c, 'camel', 'str')} = ${num(c)} > ${num(c)} ? "${name(c, WORDS)}" : "${name(c, WORDS)}"` },
  { level: 2, make: (c) => `var ${declare(c, 'camel')}: Int? = ${num(c)}` },
  { level: 2, alone: true, make: (c) => { const a = name(c, NOUNS); return `struct ${typeName(c)} { var ${a}: String; var ${name(c, NOUNS, [a])}: Int }`; } },
];

const RUBY: Template[] = [
  { level: 0, make: (c) => `${declareKind(c, 'snake', 'num')} = ${num(c)}` },
  { level: 0, make: (c) => `${declareKind(c, 'snake', 'str')} = "${name(c, WORDS)}"` },
  { level: 0, needs: 'print', make: (c) => `puts ${have(c, 'print')}` },
  { level: 0, needs: 'num', make: (c) => { const a = have(c, 'num'); return `${a} = ${a} + ${num(c)}`; } },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `if ${a} > ${num(c)} then ${a} = 0 end`; } },
  { level: 1, make: (c) => `${num(c, 20)}.times { |i| puts i }` },
  { level: 1, make: (c) => `${declareKind(c, 'snake', 'arr')} = [${num(c)}, ${num(c)}, ${num(c)}]` },
  { level: 1, needs: 'num', make: (c) => { const a = have(c, 'num'); return `while ${a} < ${num(c, 50)} do ${a} += 1 end`; } },
  { level: 1, make: (c) => { const x = name(c, NOUNS); const y = name(c, NOUNS, [x]); return `def ${fnName(c, 'snake')}(${x}, ${y}) ${x} + ${y} end`; } },
  { level: 2, needs: 'arr', make: (c) => `${have(c, 'arr')}.each { |n| puts n }` },
  { level: 2, needs: 'arr', make: (c) => { const src = have(c, 'arr'); return `${declareKind(c, 'snake', 'arr')} = ${src}.map { |n| n + ${num(c, 9)} }`; } },
  { level: 2, make: (c) => { const a = name(c, WORDS); return `${declare(c, 'snake')} = { "${a}" => ${num(c)}, "${name(c, WORDS, [a])}" => ${num(c)} }`; } },
  { level: 2, make: (c) => { const x = name(c, NOUNS); return `${fnName(c, 'snake')} = ->(${x}) { ${x} * ${num(c, 20)} }`; } },
  { level: 2, needs: 'num', make: (c) => `puts "Total: #{${have(c, 'num')}}"` },
  { level: 2, make: (c) => `${declareKind(c, 'snake', 'str')} = ${num(c)} > ${num(c)} ? "${name(c, WORDS)}" : "${name(c, WORDS)}"` },
  { level: 2, make: (c) => `begin; raise "${name(c, WORDS)}"; rescue => e; puts e.message; end` },
  { level: 2, make: (c) => { const a = name(c, NOUNS); return `class ${typeName(c)}; attr_reader :${a}, :${name(c, NOUNS, [a])}; end`; } },
];

const BY_LANGUAGE: Record<CodeLanguage, { templates: Template[]; join: string }> = {
  js: { templates: JS, join: ' ' },
  ts: { templates: TS, join: ' ' },
  python: { templates: PY, join: '; ' },
  java: { templates: JAVA, join: ' ' },
  cpp: { templates: CPP, join: ' ' },
  csharp: { templates: CSHARP, join: ' ' },
  go: { templates: GO, join: '; ' },
  rust: { templates: RUST, join: ' ' },
  php: { templates: PHP, join: ' ' },
  kotlin: { templates: KOTLIN, join: '; ' },
  swift: { templates: SWIFT, join: '; ' },
  ruby: { templates: RUBY, join: '; ' },
  sql: { templates: SQL, join: ' ' },
  css: { templates: CSS, join: ' ' },
  html: { templates: HTML, join: ' ' },
};

/** The languages a level may get when none is chosen: Beginner skips SQL (it needs the most symbols and words). The newer languages are left out on purpose (see the note at the top). */
function languagesFor(level: 0 | 1 | 2): CodeLanguage[] {
  return level === 0 ? ['js', 'python', 'html', 'css'] : ['js', 'python', 'sql', 'css', 'html'];
}

const STANDALONE = new Set<CodeLanguage>(['python', 'java', 'kotlin', 'cpp', 'csharp', 'go', 'rust', 'swift']);

export function generateCode(req: CodeRequest): CodeText {
  const language = req.language ?? pickOne(languagesFor(req.level), req.rand);
  const { templates, join } = BY_LANGUAGE[language];
  const ctx: Ctx = { r: req.rand, weight: req.weight, level: req.level, declared: [], vars: [], nums: [], strs: [], arrs: [] };
  const usable = templates.filter((t) => t.level <= req.level);
  const chain = usable.filter((t) => !t.alone);
  // the newest level of the typist weighs most, so Advanced gets mostly advanced shapes
  const weightOf = (t: Template) => (t.level === req.level ? 3 : 1);

  // Python: a for, if or def cannot follow a semicolon; Java, C++, C#, Go and Rust: a method or struct cannot sit among
  // statements. So now and then the whole snippet is one such statement.
  const alone = usable.filter((t) => t.alone);
  if (STANDALONE.has(language) && alone.length && req.rand() < 0.2) {
    return { text: pickWeighted(alone, weightOf, req.rand).make(ctx), language };
  }

  const parts: string[] = [];
  const used = new Set<Template>();
  let total = 0;
  for (let guard = 0; total < req.targetChars && guard < 40; guard++) {
    // a different kind of statement each time, until every kind has been used
    const ready = chain.filter((t) => !t.needs || pool(ctx, t.needs).length > 0);
    const fresh = ready.filter((t) => !used.has(t));
    const t = pickWeighted(fresh.length ? fresh : ready, weightOf, req.rand);
    const piece = t.make(ctx);
    if (parts.includes(piece)) continue;
    used.add(t);
    parts.push(piece);
    total += piece.length + join.length;
  }
  return { text: parts.join(join), language };
}
