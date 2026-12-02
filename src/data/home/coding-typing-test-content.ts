/**
 * Guide content for /coding-typing-test: the speed test opened on its Code text type, with a page of its own
 * for people who search for a coding, code or programming typing test or one for a single language.
 *
 * Every statement describes what the code does today (`engine/code.ts`, `testText.ts`, `challengeLink.ts`,
 * `lib/leaderboard/rules.ts`): code is generated from templates in five languages (JavaScript, Python, SQL, CSS,
 * HTML), one line per snippet with no Enter key or indentation, the difficulty level maps to the generator's
 * Beginner, Intermediate and Advanced (test levels 1 and 2, 3 and 4, 5), code runs can be sent as challenge links
 * (the language travels in the link) and count for the leaderboard like other text types. The sample snippets in
 * the table were produced by the real generator. If the generator, the languages or the scoring change, update
 * this file in the same commit.
 *
 * The only outside evidence is the pair of developer time studies summarised, with links, in our post on typing
 * speed for programmers; no typing-speed benchmark for programmers is quoted because we found none.
 *
 * Last real edit: 2026-12-02 (page created).
 */

export type CodingPage = {
  slug: string;
  seconds: number;
  meta: { title: string; description: string };
  previewHtml: string;
  bodyHtml: string;
  faqs: { question: string; answer: string }[];
  howToSteps: { name: string; text: string }[];
  howToName: string;
};

const byline = (iso: string, label: string): string => `
<p class="article-byline">
  <span>By <a href="/about#author"><strong>Ashiqur Rahman</strong></a></span>
  <span>Last updated <time datetime="${iso}">${label}</time></span>
</p>`;

const faqs: CodingPage['faqs'] = [
  {
    question: 'What is a coding typing test?',
    answer:
      'A typing test where the text is code instead of prose, so the symbols (brackets, quotes, colons, operators) count as much as the letters. Here you choose JavaScript, Python, SQL, CSS or HTML, type for the length you pick, and get net WPM, accuracy and a speed graph.',
  },
  {
    question: 'Is there a free Python typing test?',
    answer:
      'Yes. Open this page, press Python in the language row under the typing box, and the test fills with Python snippets. It is free, runs in your browser and needs no signup. The same goes for JavaScript, SQL, CSS and HTML.',
  },
  {
    question: 'Does it have Java, C++ or C# typing tests?',
    answer:
      'No. The five languages are JavaScript, Python, SQL, CSS and HTML. Choosing Any mixes them. If a language you need is missing, tell us on the contact page; we would rather say so than pretend.',
  },
  {
    question: 'Do I have to press Enter or type indentation?',
    answer:
      'No. Every snippet is a single line, with statements joined by a space or a semicolon, so the whole test is typed without the Enter key or leading spaces. That makes this a symbol and name drill, not a test of real multi-line editing.',
  },
  {
    question: 'Is typing code slower than typing normal text?',
    answer:
      'Usually, because the symbols sit away from the home row and you meet capitals and punctuation constantly. That is our reasoning, not a measured figure, so compare code runs only with other code runs, and the same language and level with each other.',
  },
  {
    question: 'How fast should a programmer type?',
    answer:
      'There is no benchmark we trust. We looked for a study of programmers\' typing speed and found none. Two field studies of how developers spend their day put editing code at only about 5% of the time, so accuracy on symbols matters more than a high WPM score.',
  },
  {
    question: 'Can I practise code typing for free online, not just test it?',
    answer:
      'Yes. The typing practice page has a Code tab with the same five languages, and your language choice carries over. Practice adapts to the keys you miss, which on code are often the bracket and quote keys.',
  },
];

const howToSteps: CodingPage['howToSteps'] = [
  {
    name: 'Choose a language',
    text: 'The test opens on Code. Press JavaScript, Python, SQL, CSS or HTML in the language row under the typing box, or leave it on Any for a mix.',
  },
  {
    name: 'Choose a length',
    text: 'It opens at 60 seconds. Pick another length above the text, from 15 seconds to 30 minutes, or enter your own.',
  },
  {
    name: 'Type the code',
    text: 'The timer starts on your first keystroke. Type the snippet exactly as shown, with no Enter key needed, and use Backspace to fix a mistake.',
  },
  {
    name: 'Read the result',
    text: 'Look at net WPM, accuracy and the speed graph. Compare with other runs in the same language and at the same level.',
  },
];

export const codingTestContent: CodingPage = {
  slug: 'coding-typing-test',
  seconds: 60,
  meta: {
    title: 'Coding Typing Test — Free Code Speed Test for Programmers',
    description:
      'Free coding typing test online: type JavaScript, Python, SQL, CSS or HTML for 15 seconds to 30 minutes and see your WPM, accuracy and speed graph. No signup.',
  },
  howToName: 'How to Take a Coding Typing Test',
  faqs,
  howToSteps,
  previewHtml: `
<h2>Coding Typing Test — Type Real Code in Python, JavaScript, SQL, CSS and HTML</h2>${byline('2026-12-02', 'December 2, 2026')}
<p>This is a free coding typing test, which some people search for as a code typing test or a programming typing test: the same speed test as the home page, opened on its Code text type. Pick a language, type the snippet, and you get net WPM, accuracy and a graph of your speed. It is a code typing test for programmers, students and anyone who wants their brackets, quotes and operators to come out clean.</p>
<p>Below: what the code looks like and what it is not, why symbols slow you down, a short note on each language (a Python typing test, a JavaScript typing test, HTML, CSS and SQL), and how to choose a length.</p>
`,
  bodyHtml: `
<h2 id="how-the-coding-typing-test-works">How the coding typing test works</h2>
<p>Under the typing box you will see a row of text types, and this page opens on <strong>Code</strong>. When Code is selected a second row appears with the languages: Any, JavaScript, Python, SQL, CSS and HTML. The timer starts on your first keystroke, runs for the length you chose (60 seconds to begin with), and net WPM is correct characters divided by five, divided by the minutes. Accuracy and the Backspace rule are the same as everywhere on the site and are written out in the <a href="/">typing speed test guide</a>. You can change the length from 15 seconds to 30 minutes, or enter your own, and the page also works as an online coding typing test for 5 minutes or longer.</p>

<h2 id="what-the-code-looks-like">What the code looks like, and what it is not</h2>
<p>The snippets are generated, not copied from a list: templates have names and numbers filled in, so no two snippets are the same. Each snippet is one line, with statements joined by a space or a semicolon. That means you never press Enter or type indentation, and in Python a block such as a loop appears as one statement on its own line. The test is therefore a drill for symbols and names, not a test of editing real multi-line code in an editor. The samples below were made by the generator itself; every test makes new ones.</p>
<table>
<thead><tr><th>Language</th><th>Beginner sample</th><th>Advanced sample</th></tr></thead>
<tbody>
<tr><td>Python</td><td><code>height = 9; print("apple"); size = "river"; note = 1; order = 3</code></td><td><code>money = money + 99; squares = [n * n for n in range(5)]; names = [w.upper() for w in ["paper", "quick"]]</code></td></tr>
<tr><td>JavaScript</td><td><code>let page = 6; const tag = "light"; page = page + 5; console.log(page);</code></td><td><code>const user = 7 &gt; 37 ? "start" : "apple"; for (let i = 0; i &lt; 15; i++) { console.log(i); }</code></td></tr>
<tr><td>HTML</td><td><code>&lt;span&gt;Done&lt;/span&gt; &lt;b&gt;Green&lt;/b&gt; &lt;b&gt;River&lt;/b&gt; &lt;p&gt;Blue&lt;/p&gt;</code></td><td><code>&lt;div class="rate"&gt;&lt;button type="button" onclick="findResult()"&gt;Light&lt;/button&gt;&lt;/div&gt;</code></td></tr>
<tr><td>CSS</td><td><code>body { margin: 0; } .rate { color: black; } p { color: blue; }</code></td><td><code>.note { margin: 24px; padding: 27px; } .tag:hover &gt; a { background: gray; border-radius: 9px; }</code></td></tr>
<tr><td>SQL</td><td><code>SELECT * FROM teams LIMIT 9; SELECT * FROM items; SELECT result FROM notes;</code></td><td><code>SELECT rate, SUM(size) FROM items GROUP BY rate ORDER BY rate DESC;</code></td></tr>
</tbody>
</table>
<p>The level menu changes the code too. Levels 1 and 2 give short statements; levels 3 and 4 add functions, conditions and loops; level 5 adds arrow functions, objects, queries with several parts and more symbols. Our own tests run the JavaScript and Python snippets through the real parsers, so what you type is valid code.</p>

<h2 id="why-symbols-slow-you-down">Why symbols slow you down</h2>
<p>In prose most of your keystrokes are letters on or near the home row. In code a big share are brackets, braces, quotes, colons, semicolons and operators, which sit at the edges of the keyboard and often need Shift. A wrong one also counts as an error, so a clean run needs accuracy on exactly the keys that are hardest to hit. That is our reasoning and not a measured figure, but it is why we suggest comparing code runs only with other code runs. The <a href="/keyboard-guide">keyboard finger chart</a> shows which finger owns each symbol key.</p>

<h2 id="a-python-typing-test">Python typing test</h2>
<p>Python has few braces, so the symbols that matter are colons, parentheses, square brackets, quotes, the underscore in names such as <code>step_path</code> and the comparison and arithmetic operators. Names are lowercase with underscores, which keeps Shift use lower than in JavaScript. Choose Python in the language row for a Python typing speed test of statements like list comprehensions and <code>for</code> loops.</p>

<h2 id="a-javascript-typing-test">JavaScript typing test</h2>
<p>JavaScript brings braces, parentheses, semicolons, the arrow <code>=&gt;</code> and quotes together, and names are written in camelCase, so you press Shift in the middle of a word (<code>indexLevel</code>, <code>saveCity</code>). It is usually the language with the most Shift presses per line in this test, which is a good reason to take a JavaScript typing speed test on its own and not mixed with the others.</p>

<h2 id="an-html-typing-test">HTML typing test</h2>
<p>HTML is almost all angle brackets, slashes and quotation marks: every tag opens and closes, and attributes such as <code>href="/page"</code> need quotes. The angle brackets are Shift on the comma and full stop keys, and the closing slash is its own key. An HTML code typing test rewards a steady rhythm for the repeated open-and-close pattern.</p>

<h2 id="a-css-typing-test">CSS typing test</h2>
<p>CSS snippets are braces, colons and semicolons repeated again and again, with selectors that start with a full stop or a hash, and values with units such as <code>px</code> and <code>%</code>. At higher levels you meet <code>:hover &gt; a</code>. If the semicolon and colon keys slow you down, a CSS typing test shows it quickly.</p>

<h2 id="an-sql-typing-test">SQL typing test</h2>
<p>SQL keywords are written in capitals (<code>SELECT</code>, <code>FROM</code>, <code>ORDER BY</code>) while table and column names are lowercase, so you switch case often, and a wrong case counts as an error like any other wrong character. Advanced snippets add <code>SUM(size)</code>, <code>GROUP BY</code> and <code>INSERT INTO</code> with quoted values.</p>

<h2 id="choosing-a-length-for-code">Choosing a length for a code test</h2>
<p>These are our suggestions, not a tested method. Start with <strong>60 seconds</strong> in one language to get a first number. Use <strong>2 or 3 minutes</strong> when you want to see whether your accuracy holds as the symbols repeat; the length pages explain how to read a longer run, for example the <a href="/3-minute-typing-test">3 minute typing test</a> and the <a href="/5-minute-typing-test">5 minute typing test</a>. Keep the language and the level the same from run to run so the numbers compare.</p>

<h2 id="speed-or-accuracy-for-programmers">Speed or accuracy: what matters for programmers</h2>
<p>We looked for a study of how fast programmers type and found none, so we do not quote a benchmark. Two field studies of how developers spend their time found that editing code is only about 5% of the day, while reading and understanding code takes most of it. Our post on <a href="/blog/typing-speed-for-programmers">typing speed for programmers</a> sets out the studies and what we take from them: for most developers, clean typing of symbols matters more than a high WPM score.</p>

<h2 id="challenge-leaderboard-and-practice">Challenge a friend, leaderboard and practice</h2>
<p>After a finished code run, Challenge a friend makes a link that rebuilds the same snippet text, length, level and language for your friend and shows your score as the target. If you are logged in, a run of one minute or longer with at least 95% accuracy counts for the <a href="/leaderboard">leaderboard</a>, where you can filter by text type. To work on the keys you miss, open <a href="/typing-practice">typing practice</a> and choose the Code tab; it uses the same languages and remembers your choice.</p>

<h2 id="limits-of-the-coding-typing-test">Limits of this test</h2>
<ul>
<li>The snippets are single lines with no Enter key and no indentation, so this is a symbol and speed drill, not a replica of editing real code.</li>
<li>Only JavaScript, Python, SQL, CSS and HTML are available. There is no Java, C++ or C#.</li>
<li>It is practice. Employer and exam tests set their own text and rules, and the <a href="/#limits-of-this-test">home guide</a> lists the limits that apply to every test.</li>
</ul>

<h2 id="coding-typing-test-faq">Coding typing test FAQ</h2>
FAQ_HTML

<h2 id="sources-and-method">Sources and method</h2>
<ul class="article-sources">
<li>Scoring and rules: the same as the <a href="/">typing speed test</a>, where the method is written in full.</li>
<li>How the code is made: our own code generator, described in the section above; the samples were produced by it.</li>
<li>Developer time studies: summarised with links in <a href="/blog/typing-speed-for-programmers">typing speed for programmers</a>.</li>
</ul>
<p class="article-note">Written and maintained by <a href="/about#author">Ashiqur Rahman</a>. If the test behaves differently from what is described here, <a href="/contact">tell me</a> and I will fix the page or the test.</p>
`.replace('FAQ_HTML', faqs.map((f) => `<h3>${f.question}</h3>\n<p>${f.answer}</p>`).join('\n')),
};
