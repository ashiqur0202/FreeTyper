/**
 * Guide content for /coding-typing-test: the speed test opened on its Code text type, with a page of its own
 * for people who search for a coding, code or programming typing test or one for a single language.
 *
 * Every statement describes what the code does today (`engine/code.ts`, `testText.ts`, `challengeLink.ts`,
 * `lib/leaderboard/rules.ts`): code is generated from templates in fifteen languages (JavaScript, TypeScript, Python,
 * Java, Kotlin, C++, C#, Go, Rust, Swift, PHP, Ruby, SQL, CSS, HTML), one line per snippet with no Enter key or indentation, "Any" mixes
 * only the original five (JavaScript, Python, SQL, CSS, HTML) so older challenge links keep their text, the
 * difficulty level maps to the generator's Beginner, Intermediate and Advanced (test levels 1 and 2, 3 and 4, 5),
 * code runs can be sent as challenge links (the language travels in the link) and count for the leaderboard like
 * other text types. What is checked (`scripts/text-engine/code-check.js`): JavaScript and Python snippets with the
 * real parsers, TypeScript with the TypeScript compiler (syntax and types), the rest only for matching brackets and
 * quotes, never compiled (Java, Kotlin, C++, C#, Go, Rust, Swift, PHP, Ruby). The sample snippets in the table were produced by the real generator. If the generator,
 * the languages or the scoring change, update this file in the same commit.
 *
 * The only outside evidence is the pair of developer time studies summarised, with links, in our post on typing
 * speed for programmers; no typing-speed benchmark for programmers is quoted because we found none.
 *
 * Last real edit: 2026-12-02 (page created; Java, C++, C#, TypeScript, Go, Rust, PHP, Kotlin, Swift and Ruby added the same day).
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
      'A typing test where the text is code instead of prose, so the symbols (brackets, quotes, colons, operators) count as much as the letters. Here you choose a language (Python, Java, C++, JavaScript, Kotlin and more), type for the length you pick, and get net WPM, accuracy and a speed graph.',
  },
  {
    question: 'Which programming languages can I choose?',
    answer:
      'Fifteen: JavaScript, TypeScript, Python, Java, Kotlin, C++, C#, Go, Rust, Swift, PHP, Ruby, SQL, CSS and HTML. Press one in the language row under the typing box. Any mixes only the original five (JavaScript, Python, SQL, CSS and HTML); the other ten appear when you choose them by name.',
  },
  {
    question: 'Is there a free Python typing test?',
    answer:
      'Yes. Open this page, press Python in the language row under the typing box, and the test fills with Python snippets. It is free, runs in your browser and needs no signup. The same goes for every other language in the row.',
  },
  {
    question: 'Is there a Java, C++ or C# typing test?',
    answer:
      'Yes. Press Java, C++ or C# in the language row. The snippets are statements such as variable declarations, loops and printing (for example System.out.println in Java, std::cout in C++ and Console.WriteLine in C#). They are typing text: we check that the brackets and quotes match but we do not compile them.',
  },
  {
    question: 'Is the code valid, or just random symbols?',
    answer:
      'It is built from templates of real statements. Our tests run the JavaScript and Python snippets through the real parsers and the TypeScript snippets through the TypeScript compiler. For Java, Kotlin, C++, C#, Go, Rust, Swift, PHP and Ruby we only check that brackets and quotes match, so a snippet may not compile on its own (Go, for one, refuses to compile a variable that is declared and never used, and our snippets often do that). Treat it as typing practice, not as code to copy.',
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
      'Yes. The typing practice page has a Code tab with the same fifteen languages, and your language choice carries over. Practice adapts to the keys you miss, which on code are often the bracket and quote keys.',
  },
];

const howToSteps: CodingPage['howToSteps'] = [
  {
    name: 'Choose a language',
    text: 'The test opens on Code. Press a language in the row under the typing box (for example Python, Java, C++ or JavaScript), or leave it on Any for a mix of JavaScript, Python, SQL, CSS and HTML.',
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
      'Free coding typing test: type Python, Java, C++, JavaScript, C#, Kotlin, Go, Rust, Swift, PHP and more for 15 seconds to 30 minutes. No signup.',
  },
  howToName: 'How to Take a Coding Typing Test',
  faqs,
  howToSteps,
  previewHtml: `
<h2>Coding Typing Test — Type Code in Python, Java, C++, JavaScript and 11 More Languages</h2>${byline('2026-12-02', 'December 2, 2026')}
<p>This is a free coding typing test, which some people search for as a code typing test or a programming typing test: the same speed test as the home page, opened on its Code text type. Pick a language, type the snippet, and you get net WPM, accuracy and a graph of your speed. It is a code typing test for programmers, students and anyone who wants their brackets, quotes and operators to come out clean.</p>
<p>Below: what the code looks like and what it is not, why symbols slow you down, a short note on each language (a Python typing test, a Java typing test, Kotlin, C++, C#, JavaScript, TypeScript, Go, Rust, Swift, PHP, Ruby, HTML, CSS and SQL), and how to choose a length.</p>
`,
  bodyHtml: `
<h2 id="how-the-coding-typing-test-works">How the coding typing test works</h2>
<p>Under the typing box you will see a row of text types, and this page opens on <strong>Code</strong>. When Code is selected a second row appears with the languages: Any, JavaScript, TypeScript, Python, Java, Kotlin, C++, C#, Go, Rust, Swift, PHP, Ruby, SQL, CSS and HTML. Any mixes only the original five (JavaScript, Python, SQL, CSS and HTML); choose the others by name. The timer starts on your first keystroke, runs for the length you chose (60 seconds to begin with), and net WPM is correct characters divided by five, divided by the minutes. Accuracy and the Backspace rule are the same as everywhere on the site and are written out in the <a href="/">typing speed test guide</a>. You can change the length from 15 seconds to 30 minutes, or enter your own, and the page also works as an online coding typing test for 5 minutes or longer.</p>

<h2 id="what-the-code-looks-like">What the code looks like, and what it is not</h2>
<p>The snippets are generated, not copied from a list: templates have names and numbers filled in, so no two snippets are the same. Each snippet is one line, with statements joined by a space or a semicolon. That means you never press Enter or type indentation, and in Python a block such as a loop appears as one statement on its own line. The test is therefore a drill for symbols and names, not a test of editing real multi-line code in an editor. The samples below were made by the generator itself; every test makes new ones.</p>
<table>
<thead><tr><th>Language</th><th>Beginner sample</th><th>Advanced sample</th></tr></thead>
<tbody>
<tr><td>Python</td><td><code>height = 9; print("apple"); size = "river"; note = 1; order = 3</code></td><td><code>money = money + 99; squares = [n * n for n in range(5)]; names = [w.upper() for w in ["paper", "quick"]]</code></td></tr>
<tr><td>Java</td><td><code>int city = 9; String name = "garden"; System.out.println(name); city = city + 4;</code></td><td><code>try { Thread.sleep(100); } catch (InterruptedException e) { e.printStackTrace(); } List&lt;Integer&gt; name = new ArrayList&lt;&gt;();</code></td></tr>
<tr><td>Kotlin</td><td><code>val cart = "river"; println(cart); var path = 1; path = path + 4; val user = "blue"</code></td><td><code>val countNote = mapOf("world" to 7, "quick" to 1); val height = if (30 &gt; 11) "typing" else "river"; for (i in 0 until 3) { println(i) }</code></td></tr>
<tr><td>C++</td><td><code>std::string size = "world"; std::cout &lt;&lt; size &lt;&lt; std::endl; int name = 5;</code></td><td><code>auto nameWidth = std::make_unique&lt;int&gt;(51); std::map&lt;std::string, int&gt; scorePrice = {{"apple", 89}, {"blue", 7}};</code></td></tr>
<tr><td>C#</td><td><code>int color = 3; color = color + 1; string size = "typing"; Console.WriteLine(color);</code></td><td><code>var name = new List&lt;int&gt; { 33, 24, 27 }; Func&lt;int, int&gt; parseTotal = rate =&gt; rate * 6; string count = 72 &gt; 95 ? "hello" : "typing";</code></td></tr>
<tr><td>JavaScript</td><td><code>let page = 6; const tag = "light"; page = page + 5; console.log(page);</code></td><td><code>const user = 7 &gt; 37 ? "start" : "apple"; for (let i = 0; i &lt; 15; i++) { console.log(i); }</code></td></tr>
<tr><td>TypeScript</td><td><code>const color: string = "garden"; let step: number = 3; step = step + 8;</code></td><td><code>enum Money { Garden, Other } async function makeCount(): Promise&lt;void&gt; { const res = await fetch("/api/index"); console.log(res.status); }</code></td></tr>
<tr><td>Go</td><td><code>color := 1; color = color + 3; age := "green"; fmt.Println(color); size := 7</code></td><td><code>listNote := map[string]int{"happy": 78, "blue": 83}; for i := 0; i &lt; 17; i++ { fmt.Println(i) }; defer fmt.Println("green")</code></td></tr>
<tr><td>Rust</td><td><code>let mut size = 2; size = size + 5; println!("{}", size); let color = "garden";</code></td><td><code>let height: Option&lt;i32&gt; = Some(24); for i in 0..14 { println!("{}", i); } let update_tag = |path: i32| path * 5;</code></td></tr>
<tr><td>Swift</td><td><code>let path = "green"; print(path); var team = 2; team = team + 8; let city = "blue"</code></td><td><code>let hideUser = { (score: Int) -&gt; Int in score * 1 }; let step = ["garden": 4, "world": 11]; var scoreTeam: Int? = 94</code></td></tr>
<tr><td>PHP</td><td><code>$price = 9; $price = $price + 8; echo $price; $width = "ready"; echo $width;</code></td><td><code>try { throw new Exception("world"); } catch (Exception $e) { echo $e-&gt;getMessage(); } $note = ["blue" =&gt; 3, "quick" =&gt; 90];</code></td></tr>
<tr><td>HTML</td><td><code>&lt;span&gt;Done&lt;/span&gt; &lt;b&gt;Green&lt;/b&gt; &lt;b&gt;River&lt;/b&gt; &lt;p&gt;Blue&lt;/p&gt;</code></td><td><code>&lt;div class="rate"&gt;&lt;button type="button" onclick="findResult()"&gt;Light&lt;/button&gt;&lt;/div&gt;</code></td></tr>
<tr><td>CSS</td><td><code>body { margin: 0; } .rate { color: black; } p { color: blue; }</code></td><td><code>.note { margin: 24px; padding: 27px; } .tag:hover &gt; a { background: gray; border-radius: 9px; }</code></td></tr>
<tr><td>SQL</td><td><code>SELECT * FROM teams LIMIT 9; SELECT * FROM items; SELECT result FROM notes;</code></td><td><code>SELECT rate, SUM(size) FROM items GROUP BY rate ORDER BY rate DESC;</code></td></tr>
</tbody>
</table>
<p>The level menu changes the code too. Levels 1 and 2 give short statements; levels 3 and 4 add functions, conditions and loops; level 5 adds arrow functions, objects, queries with several parts and more symbols. In Python, Java, Kotlin, C++, C#, Go, Rust and Swift a block, method or struct is a snippet on its own, because it cannot sit between plain statements. Our own tests run the JavaScript and Python snippets through the real parsers and the TypeScript snippets through the TypeScript compiler, so those are valid code. For Java, Kotlin, C++, C#, Go, Rust, Swift, PHP and Ruby we only check that brackets and quotes match; we do not compile them, so they are typing text and not code to copy.</p>

<h2 id="why-symbols-slow-you-down">Why symbols slow you down</h2>
<p>In prose most of your keystrokes are letters on or near the home row. In code a big share are brackets, braces, quotes, colons, semicolons and operators, which sit at the edges of the keyboard and often need Shift. A wrong one also counts as an error, so a clean run needs accuracy on exactly the keys that are hardest to hit. That is our reasoning and not a measured figure, but it is why we suggest comparing code runs only with other code runs. The <a href="/keyboard-guide">keyboard finger chart</a> shows which finger owns each symbol key.</p>

<h2 id="a-python-typing-test">Python typing test</h2>
<p>Python has few braces, so the symbols that matter are colons, parentheses, square brackets, quotes, the underscore in names such as <code>step_path</code> and the comparison and arithmetic operators. Names are lowercase with underscores, which keeps Shift use lower than in JavaScript. Choose Python in the language row for a Python typing speed test of statements like list comprehensions and <code>for</code> loops.</p>

<h2 id="a-javascript-typing-test">JavaScript typing test</h2>
<p>JavaScript brings braces, parentheses, semicolons, the arrow <code>=&gt;</code> and quotes together, and names are written in camelCase, so you press Shift in the middle of a word (<code>indexLevel</code>, <code>saveCity</code>). It is usually the language with the most Shift presses per line in this test, which is a good reason to take a JavaScript typing speed test on its own and not mixed with the others.</p>

<h2 id="a-java-typing-test">Java typing test</h2>
<p>Java ends every statement with a semicolon and wraps blocks in braces, with types written out in full: <code>int</code>, <code>String</code>, and at Advanced <code>List&lt;Integer&gt;</code> and <code>Map&lt;String, Integer&gt;</code>, where the angle brackets need Shift. The long call <code>System.out.println</code> comes up again and again, so a Java typing speed test is partly a drill in typing that one phrase cleanly. Methods such as <code>public static int addTotal(int a, int b)</code> appear as a snippet of their own.</p>

<h2 id="a-kotlin-typing-test">Kotlin typing test</h2>
<p>Kotlin needs fewer semicolons than Java and declares with <code>val</code> and <code>var</code>, with the type after a colon: <code>var scoreStep: Int? = 39</code>. Strings can carry a dollar sign, as in <code>println("Total: $total")</code>. Advanced adds <code>listOf</code>, <code>mapOf("a" to 1)</code>, lambdas such as <code>{ x: Int -&gt; x * 3 }</code>, <code>if</code> used as a value and a <code>data class</code> as a snippet of its own. Statements are joined with <code>; </code> to keep each snippet on one line.</p>

<h2 id="a-cpp-typing-test">C++ typing test</h2>
<p>C++ snippets lean on the double colon in <code>std::string</code> and <code>std::cout</code>, the stream operator <code>&lt;&lt;</code> and <code>std::endl</code>, so Shift and the colon key come up constantly. Advanced adds <code>std::vector&lt;int&gt;</code>, <code>std::map</code> with nested braces, lambdas such as <code>[](int x) { return x * 3; }</code> and <code>std::make_unique</code>. The test leaves out <code>#include</code> lines and the <code>main</code> function, so it is a drill in statements.</p>

<h2 id="a-csharp-typing-test">C# typing test</h2>
<p>C# looks like Java with its own habits: method names start with a capital (<code>Console.WriteLine</code>, <code>FindTeam</code>), <code>foreach (var n in list)</code> loops, <code>List&lt;int&gt;</code> and <code>Dictionary</code> with braces, lambdas with <code>=&gt;</code>, and at Advanced a string with interpolation such as <code>$"Total: {total}"</code>, which mixes a dollar sign, quotes and braces.</p>

<h2 id="a-typescript-typing-test">TypeScript typing test</h2>
<p>TypeScript is JavaScript with types, so you type the same braces and arrows plus a colon and a type after each name: <code>let step: number = 3;</code>, <code>number[]</code>, <code>Promise&lt;void&gt;</code>. Advanced adds <code>interface</code>, <code>type</code>, <code>enum</code> and generics such as <code>&lt;T&gt;</code>. Our tests run these snippets through the TypeScript compiler, so they are valid TypeScript.</p>

<h2 id="a-go-typing-test">Go typing test</h2>
<p>Go declares with <code>:=</code>, which is a colon and an equals sign in a row, and it prints with <code>fmt.Println</code>. Go does not end a statement with a semicolon, so in this test statements are joined with <code>; </code> only to keep each snippet on one line. Advanced adds <code>[]int{...}</code>, <code>map[string]int{...}</code>, <code>func</code> values, <code>defer</code> and a <code>struct</code> as a snippet of its own.</p>

<h2 id="a-rust-typing-test">Rust typing test</h2>
<p>Rust prints with a macro, <code>println!("{}", x)</code>, where the exclamation mark, quotes and braces all need Shift. Names are snake_case, numbers are declared <code>let mut</code>, and ranges are written <code>0..10</code>. Advanced adds <code>vec![...]</code>, closures such as <code>|x: i32| x * 5</code>, <code>Option&lt;i32&gt;</code>, <code>String::from</code> and <code>match</code>.</p>

<h2 id="a-swift-typing-test">Swift typing test</h2>
<p>Swift declares with <code>let</code> and <code>var</code>, prints with <code>print(...)</code> and writes ranges as <code>0..&lt;10</code>. Advanced adds closures such as <code>{ (x: Int) -&gt; Int in x * 3 }</code>, dictionaries like <code>["a": 1]</code>, optionals with a question mark (<code>Int?</code>), string interpolation with a backslash and parentheses, and a <code>struct</code> as a snippet of its own.</p>

<h2 id="a-php-typing-test">PHP typing test</h2>
<p>Every PHP variable starts with a dollar sign (<code>$total</code>), so Shift and the 4 key repeat all through a snippet. You also meet <code>echo</code>, the array arrow <code>=&gt;</code>, <code>foreach ($list as $n)</code>, short functions with <code>fn($x) =&gt; ...</code> and the object arrow in <code>$e-&gt;getMessage()</code>. The snippets have no opening <code>&lt;?php</code> tag.</p>

<h2 id="a-ruby-typing-test">Ruby typing test</h2>
<p>Ruby has no braces around most code and no type names, so a snippet is mostly names, <code>=</code>, quotes and a few symbols. The symbols that do appear are the hash arrow <code>=&gt;</code>, the lambda arrow <code>-&gt;(x) { x * 3 }</code>, blocks like <code>{ |n| puts n }</code> with the pipe key, interpolation written <code>#{total}</code>, and <code>:symbol</code> names. Names are snake_case. The one-line forms <code>if ... then ... end</code> and <code>def name(a, b) a + b end</code> are valid Ruby.</p>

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
<li>The fifteen languages are JavaScript, TypeScript, Python, Java, Kotlin, C++, C#, Go, Rust, Swift, PHP, Ruby, SQL, CSS and HTML. There is no R, Dart, Scala, Bash or others yet, and Any mixes only the original five.</li>
<li>Java, Kotlin, C++, C#, Go, Rust, Swift, PHP and Ruby snippets are checked only for matching brackets and quotes. They are not compiled and some would not compile as written.</li>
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
