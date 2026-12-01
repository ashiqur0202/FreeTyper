/**
 * Guide content for the test-length pages: /1-minute-typing-test, /2-minute-typing-test,
 * /3-minute-typing-test, /5-minute-typing-test and /10-minute-typing-test.
 *
 * Each page runs the same `TypingSpeedTest` with a different starting length
 * (`initialDuration`), so scoring is exactly the home page's: timer from the
 * first keystroke, net WPM = correct characters / 5 / minutes, accuracy =
 * correct / typed, Backspace removes the character stepped back over. The full
 * method lives on the home page guide (`typing-speed-content.ts`); these pages
 * only say what is specific to each length and link there. If scoring or the
 * test lengths change, update this file in the same commit.
 *
 * The only outside figure used is Dhakal et al., CHI 2018 (mean 51.56 WPM,
 * SD 20.2, 168,960 volunteers; top 10 % above about 78, bottom 10 % below
 * about 26), checked against the paper's results table on 2026-11-08.
 *
 * Last real edit: 2026-12-02 (2 and 10 minute pages added with their own outlines and diagrams, not the 5 minute template: worked score example, warm-up arithmetic and three graph shapes for 2 minutes; fade, plan, worked example and hands for 10 minutes; challenge links cover the 15 s to 5 min presets so 10 minutes has none; earlier edit 2026-11-27) (optional account: wording about where progress is stored; earlier edit 2026-11-21) (3 and 5 minute pages got their own sections: 30-second pacing blocks, text level and the challenge link for 3 minutes; minute checkpoints, three phases and comparable runs for 5 minutes; their visible dates are 2026-11-21 and the 1 minute page keeps 2026-11-20). Earlier: 2026-11-20 (text is generated; the FAQ on repeats) (study figures, limits and the Backspace rule are said once, on the 1 minute page and the home guide)
 */

export type DurationPage = {
  minutes: 1 | 2 | 3 | 5 | 10;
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

const sourcesHtml = (extra: string): string => `
<h2 id="sources-and-method">Sources and method</h2>
<ul class="article-sources">
<li>Scoring and rules: how the test on this page works, the same as the <a href="/">typing speed test</a>. The full method is written there.</li>
<li>Typical-speed figures: Dhakal, Feit, Kristensson and Oulasvirta, <a href="https://userinterfaces.aalto.fi/136Mkeystrokes/" rel="noopener" target="_blank">Observations on Typing from 136 Million Keystrokes</a>, CHI 2018.</li>
${extra}
</ul>
<p class="article-note">Written and maintained by <a href="/about#author">Ashiqur Rahman</a>. If the test behaves differently from what is described here, <a href="/contact">tell me</a> and I will fix the page or the test.</p>`;

const oneMinute: DurationPage = {
  minutes: 1,
  slug: '1-minute-typing-test',
  seconds: 60,
  meta: {
    title: '1 Minute Typing Test — Free WPM Check, No Signup',
    description:
      'Take a free 1 minute typing test: the timer starts on your first key, and you get net WPM, accuracy and a speed graph. Nothing to install, no signup.',
  },
  howToName: 'How to Take a 1 Minute Typing Test',
  faqs: [
    {
      question: 'How many words do I need to type in a 1 minute typing test?',
      answer:
        'There is no number to reach. Your score is words per minute, where a word is five typed characters, so it is whatever you manage in the 60 seconds. The passage is long enough that even a very fast typist, about 300 words a minute, would not run out.',
    },
    {
      question: 'Is a 1 minute typing test accurate?',
      answer:
        'It is a quick check, not a precise measure. In a short run one slow stretch or one lucky stretch counts for more, so two runs can differ noticeably. Take three and read the middle one, or use the 3 minute test for a steadier number.',
    },
    {
      question: 'When does the 60 seconds start?',
      answer:
        'On your first keystroke, not when the page loads. You can read the text first, then start typing.',
    },
    {
      question: 'Can I fix mistakes during the test?',
      answer:
        'Yes. Backspace removes the character you step back over from the count, so a corrected mistake stops being an error, but the time spent fixing it still counts. The home page guide explains this in full.',
    },
    {
      question: 'Is my 1 minute score saved?',
      answer:
        'In your own browser. The latest five test results are kept on this device, and the totals feed your progress page. You do not need an account; if you choose to log in, the progress totals (never what you typed) are also saved to your account. Clearing your site data erases what is kept on this device.',
    },
  ],
  howToSteps: [
    {
      name: 'Click the text and read the first words',
      text: 'The test is set to 1 minute. Nothing runs until you type.',
    },
    {
      name: 'Start typing',
      text: 'The 60 seconds begin on your first keystroke. Type the text as shown, and use Backspace to fix a mistake.',
    },
    {
      name: 'Read your result',
      text: 'When the time ends you get net WPM, accuracy, a speed graph and the weak spots from the run.',
    },
    {
      name: 'Repeat twice and compare',
      text: 'One short run is noisy. Take two or three runs and look at the middle score.',
    },
  ],
  previewHtml: `
<h2>1 Minute Typing Test — Check Your WPM in 60 Seconds</h2>${byline('2026-11-27', 'November 27, 2026')}
<p>This is a free 1 minute typing test. Press a key to start the 60 seconds, type the text, and you get your net words per minute, your accuracy and a graph of your speed through the minute. It is the fastest way to see roughly where you stand.</p>
<p>Below: what a single minute can and cannot tell you, what typical scores look like, and when a longer test gives a better answer.</p>
`,
  bodyHtml: `
<h2 id="how-the-1-minute-test-works">How this 1 minute test works</h2>
<p>The clock starts on your first keystroke and stops at 60 seconds. Net WPM is your correct characters divided by five, divided by the minutes; at one minute that is simply your correct characters divided by five. Accuracy is correct characters out of all characters typed. You can switch the text between words, sentences and code above the passage. The same rules apply on every length, and the <a href="/">typing speed test guide</a> explains them, including what Backspace does to your score.</p>

<h2 id="what-one-minute-shows">What one minute shows, and what it does not</h2>
<p>A minute is long enough to show your usual speed on a text you have not seen. It is short enough that one stumble, a slow start or a lucky run of easy words moves the number. That is plain arithmetic, not a measured figure. The section on a more reliable score below has our suggestions.</p>
<p>The speed graph under your result shows where the minute went. A dip in the gold line is a hard stretch; a wide gap to the dashed grey line means mistakes were costing you time.</p>

<h2 id="typical-scores">What typical scores look like</h2>
<p>In a study of 168,960 volunteers copying sentences (Dhakal and colleagues, CHI 2018), the mean was 51.56 WPM with a standard deviation of 20.2. The fastest tenth were above about 78 WPM and the slowest tenth below about 26. The volunteers chose to take part and the task was short sentences, so treat these as a reference point, not a target. Our post on <a href="/blog/good-typing-speed">what a good typing speed is</a> goes through the numbers and their limits.</p>

<h2 id="score-in-characters">What a 1 minute score means in characters</h2>
<p>Because the test is exactly one minute, it is easy to turn a score into keystrokes. The table is plain arithmetic from the scoring rule, not data from users.</p>
<table>
<thead><tr><th>Net WPM</th><th>Correct characters in 60 seconds</th><th>About how many keys a second</th></tr></thead>
<tbody>
<tr><td>20</td><td>100</td><td>1.7</td></tr>
<tr><td>40</td><td>200</td><td>3.3</td></tr>
<tr><td>60</td><td>300</td><td>5</td></tr>
<tr><td>80</td><td>400</td><td>6.7</td></tr>
<tr><td>100</td><td>500</td><td>8.3</td></tr>
</tbody>
</table>
<p>Spaces and punctuation count as characters, so a "word" here is five characters, not a dictionary word. A typist who makes ten extra mistakes loses those keystrokes from the total, which is why accuracy and speed are shown together.</p>

<h2 id="getting-a-reliable-1-minute-score">Getting a more reliable 1 minute score</h2>
<p>These are our suggestions, not a tested method.</p>
<ol>
<li><strong>Use the same text type each time.</strong> Sentences contain capital letters and punctuation, code is full of symbols, and plain words are easiest, so the same typist scores differently on each. Compare like with like.</li>
<li><strong>Take three runs and read the middle one.</strong> One lucky or unlucky minute is easy to get.</li>
<li><strong>Check accuracy before speed.</strong> We suggest 95% as a floor before you chase speed. That cut-off is our own, and a fast run with many mistakes says little about your typing.</li>
<li><strong>Test at a similar time of day,</strong> sitting the same way, if you are tracking progress over weeks.</li>
</ol>

<h2 id="1-minute-versus-other-lengths">1 minute compared with shorter and longer tests</h2>
<p>The test can also run for 15 or 30 seconds, or 2, 3, 5 and more minutes. Shorter runs finish faster but a single stumble weighs even more; longer runs smooth the noise but ask for more focus and rest. One minute is a common middle ground for a quick check. For a number you plan to track, a longer run is usually steadier, which follows from averaging over more keystrokes; we have not measured it.</p>

<h2 id="when-to-use-a-longer-test">When to use a longer test</h2>
<ul>
<li>You want a steadier number: use the <a href="/3-minute-typing-test">3 minute test</a>.</li>
<li>You want to see how your speed holds up as you tire: use the <a href="/5-minute-typing-test">5 minute test</a>.</li>
<li>You want to improve rather than measure: use <a href="/typing-practice">typing practice</a>, which works on your weakest keys and letter pairs.</li>
</ul>

<h2 id="limits-of-the-1-minute-test">Limits of this test</h2>
<ul>
<li>It measures copying text. Composing your own sentences is usually slower.</li>
<li>The certificate picture is a keepsake, not an official qualification, and employer or exam tests have their own rules.</li>
<li>It is built for a physical keyboard.</li>
</ul>

<h2 id="1-minute-typing-test-faq">1 minute typing test FAQ</h2>
FAQ_HTML
${sourcesHtml('')}
`,
};

const threeMinute: DurationPage = {
  minutes: 3,
  slug: '3-minute-typing-test',
  seconds: 180,
  meta: {
    title: '3 Minute Typing Test — Free WPM and Accuracy Check',
    description:
      'Take a free 3 minute typing test: a steadier WPM than a single minute, with a speed graph and consistency score so you can see if you slow down. No signup.',
  },
  howToName: 'How to Take a 3 Minute Typing Test',
  faqs: [
    {
      question: 'Why take a 3 minute typing test instead of 1 minute?',
      answer:
        'Over three minutes a slow start or one lucky stretch counts for less, so the score is usually steadier. It also gives the speed graph and consistency score more to show. The cost is that you need to keep focus for longer.',
    },
    {
      question: 'Is my WPM lower on a longer test?',
      answer:
        'It can be, if you tire or rush and make more mistakes, but it does not have to be. We do not have a measured figure for it. The speed graph shows whether your gold line sank over the three minutes; if it did, you have found something to work on.',
    },
    {
      question: 'What is the consistency score?',
      answer:
        'It is 100 minus how much your per-second speed varied, as the standard deviation divided by the average, in percent. Steady typing scores high, bursts and stalls score low. It is our own measure, so do not compare it with numbers from other sites.',
    },
    {
      question: 'Do I get the same text every time?',
      answer:
        'No. New text is made each time you start a test (sentences and words are generated, code snippets are a fixed set), and it is long enough for about 300 words a minute.',
    },
    {
      question: 'Can I challenge a friend to a 3 minute test?',
      answer:
        'Yes. After a finished 3 minute run on sentences, words or code, press Challenge a friend. The link rebuilds the same text and length for your friend and shows your score as the target. The number row test and the daily challenge cannot be shared this way.',
    },
    {
      question: 'Which text level should I use for 3 minutes?',
      answer:
        'Use one level for a whole series of runs. Standard (level 3) is the default. Harder levels have longer words and more punctuation, so scores on different levels do not compare.',
    },
  ],
  howToSteps: [
    {
      name: 'Choose the 3 minute length',
      text: 'This page opens with 3 minutes selected. You can change the length above the text at any time.',
    },
    {
      name: 'Type the text',
      text: 'The three minutes start on your first keystroke. Use Backspace to fix mistakes and keep a steady pace.',
    },
    {
      name: 'Read the graph and consistency',
      text: 'Check whether your speed line stayed level or fell, and which keys and letter pairs cost you time.',
    },
    {
      name: 'Compare with your earlier runs',
      text: 'Each result shows how it compares with your previous run. Repeat on another day and compare like with like.',
    },
  ],
  previewHtml: `
<h2>3 Minute Typing Test — A Steadier WPM Check</h2>${byline('2026-11-27', 'November 27, 2026')}
<p>This is a free 3 minute typing test. The timer starts on your first key. When it ends you get net WPM, accuracy, a speed graph and a consistency score, which show whether you kept your pace or slowed down.</p>
<p>Below: why three minutes tells you more than one, how to read the graph, and what the study numbers can and cannot say about a run this long.</p>
`,
  bodyHtml: `
<h2 id="how-the-3-minute-test-works">How this 3 minute test works</h2>
<p>The 180 seconds start on your first keystroke, and net WPM is correct characters divided by five, divided by three. Accuracy and the Backspace rule are the same on every length and are written out in the <a href="/">typing speed test guide</a>.</p>

<h2 id="why-three-minutes">Why three minutes</h2>
<p>A longer run averages out a slow first few seconds and one-off stumbles, so repeat scores should sit closer together than they do over one minute. That follows from how averages work; we have not measured it on FreeTyper. Three minutes is also long enough for the graph and the consistency score to mean something, which a 1 minute run only just allows.</p>

<h2 id="reading-the-graph">Reading the graph over three minutes</h2>
<ul>
<li><strong>A level gold line</strong> means you held your pace.</li>
<li><strong>A line that falls</strong> means you slowed. That can be tiredness, tension or rushing into mistakes; the red dots show if mistakes bunched up in the same stretch.</li>
<li><strong>A high consistency score</strong> means steady typing. Because it is our own measure, use it only to compare your own runs.</li>
</ul>
<p>How the graph, consistency and weak spots are calculated is written out in the <a href="/">home page guide</a>.</p>

<h2 id="what-the-study-numbers-mean-here">What the study numbers mean here</h2>
<p>The figures people quote come from Dhakal and colleagues (CHI 2018), where volunteers copied short sentences, not a three-minute passage, so use them as a rough reference and not a target for this length. The numbers and their limits are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a> and in <a href="/blog/good-typing-speed">what a good typing speed is</a>.</p>

<h2 id="why-your-line-might-fall">Why your speed line might fall</h2>
<p>If the gold line sinks across the three minutes, the test cannot say why, but there are a few usual suspects, which are possible readings and not findings: you started faster than you can hold, you tensed up, or mistakes began to pile up and slowed you down. The red dots and the gap to the dashed grey line help tell them apart: dots clustered late point to mistakes, and a steady fall with few dots points to pace or fatigue. Our post on <a href="/blog/improve-typing-accuracy">improving typing accuracy</a> goes through what the research says about errors.</p>

<h2 id="using-the-3-minute-test-to-improve">Using it to improve</h2>
<p>Our suggestion, not a measured method: take one 3 minute test a few times a week at a similar time of day, read the graph, then spend practice time on the keys and pairs it flags. <a href="/typing-practice">Typing practice</a> has an adaptive tab for that, and our post on <a href="/blog/how-to-type-faster">how to type faster</a> covers what the research does and does not support.</p>

<h2 id="pacing-in-thirty-second-blocks">Pacing a 3 minute run in 30-second blocks</h2>
<p>Three minutes is six blocks of 30 seconds. Net WPM is correct characters divided by five, divided by the minutes. If you hold a steady net WPM, you need the same number of correct characters in every block: the speed times five characters times half a minute. The table is arithmetic from that rule, not user data, and its last column is the six blocks added up.</p>
<table>
<thead><tr><th>Steady net WPM</th><th>Correct characters in each 30 seconds</th><th>Words in each 30 seconds</th><th>Correct characters in the whole 3 minutes</th></tr></thead>
<tbody>
<tr><td>30</td><td>75</td><td>15</td><td>450</td></tr>
<tr><td>40</td><td>100</td><td>20</td><td>600</td></tr>
<tr><td>50</td><td>125</td><td>25</td><td>750</td></tr>
<tr><td>60</td><td>150</td><td>30</td><td>900</td></tr>
<tr><td>80</td><td>200</td><td>40</td><td>1,200</td></tr>
</tbody>
</table>
<p>Our suggestion for using it: pick the row just above your last result and think in blocks instead of chasing every second. Afterwards, split the gold line into six stretches and see which stretch dipped first; that is the block to work on.</p>

<h2 id="choose-a-text-level-for-3-minutes">Choosing a text level for a 3 minute run</h2>
<p>For sentences and words, the test has a difficulty menu with five text levels, from 1 (Beginner) to 5 (Expert). Standard, level 3, is the default. Higher levels bring longer words and more punctuation, digits and quotation marks, so the same typist should expect a lower score on a harder level. That is the effect of harder text, not a figure we measured. For a series of 3 minute runs, pick one level and keep it, because a score on level 4 cannot be compared with one on level 2. Code snippets and the number row test have their own text and ignore this menu.</p>

<h2 id="challenge-a-friend-over-three-minutes">Challenge a friend over 3 minutes</h2>
<p>After a finished 3 minute run on sentences, words or code, the Challenge a friend button makes a link. The link holds a short code that rebuilds the same text, the text type, the 3 minute length, the text level, and your net WPM and accuracy. When your friend opens it, they type the same text for the same three minutes, and the page shows your score as the target. The link carries only the code and your score, nothing you typed is uploaded, and your friend does not need an account. The number row test and the daily challenge cannot be shared this way, because they have their own rules. A longer run averages out lucky stretches, so a 3 minute result is a steadier target to chase than a 15 second one; that is reasoning, not something we measured.</p>

<h2 id="limits-of-the-3-minute-test">Limits of this test</h2>
<ul>
<li>Three minutes should be steadier than one (that is reasoning, not something we measured), but it is still one run: repeat it on another day before you trust the number.</li>
<li>The consistency score is our own measure, so compare it only with your own runs. The <a href="/#limits-of-this-test">home guide</a> lists the limits that apply to every length.</li>
</ul>

<h2 id="3-minute-typing-test-faq">3 minute typing test FAQ</h2>
FAQ_HTML
${sourcesHtml('')}
`,
};

const fiveMinute: DurationPage = {
  minutes: 5,
  slug: '5-minute-typing-test',
  seconds: 300,
  meta: {
    title: '5 Minute Typing Test — Free, Shows How Your Speed Holds Up',
    description:
      'Take a free 5 minute typing test to see your WPM and whether your speed and accuracy hold over a longer run. Speed graph and consistency score, no signup.',
  },
  howToName: 'How to Take a 5 Minute Typing Test',
  faqs: [
    {
      question: 'Who uses a 5 minute typing test?',
      answer:
        'Some people use it to see how their speed holds up over a longer run. Employers and exams that test typing set their own lengths and rules, so check theirs. Our post on data entry typing tests explains how those tests are scored.',
    },
    {
      question: 'Is this a typing certificate?',
      answer:
        'Not an official one. After a run of at least 30 seconds with at least 90% accuracy you can download a certificate picture, but it is a keepsake: the test is timed in your browser and not independently verified. If you need a certificate for an employer, ask them which test they accept.',
    },
    {
      question: 'Should I warm up first?',
      answer:
        'It can help to type a short passage in practice first. That is our suggestion, not something we have measured. Sit properly, with your wrists in a neutral position; our post on posture and wrist pain covers what is known about that.',
    },
    {
      question: 'What should my total be after each minute?',
      answer:
        'It depends on your pace. A steady 40 WPM is about 200 correct characters a minute and 60 WPM about 300. The checkpoint table on this page lists the totals. Use it after the run to see where you fell behind your own pace.',
    },
    {
      question: 'Can I compare a 5 minute score with a 1 minute score?',
      answer:
        'Not directly. A longer run averages out a fast start and includes any fade, so the two numbers measure slightly different things. Compare 5 minute runs with 5 minute runs.',
    },
    {
      question: 'What if I get tired halfway through?',
      answer:
        'Finish the run anyway and look at the graph. A falling speed line, or mistakes bunching in the last minutes, shows where you tire. That is useful information, not a failed test.',
    },
  ],
  howToSteps: [
    {
      name: 'Settle in',
      text: 'Sit with your wrists in a neutral position. This page opens with 5 minutes selected.',
    },
    {
      name: 'Start typing',
      text: 'The five minutes begin on your first keystroke. Use Backspace to fix mistakes and keep an even pace.',
    },
    {
      name: 'Read the graph',
      text: 'Look for a line that holds level, or one that falls in the last minutes, and for clusters of mistakes.',
    },
    {
      name: 'Take a break',
      text: 'Rest your hands before another long run, and compare results only with other 5 minute runs.',
    },
  ],
  previewHtml: `
<h2>5 Minute Typing Test — Speed Over a Longer Run</h2>${byline('2026-11-21', 'November 21, 2026')}
<p>This is a free 5 minute typing test. The timer starts on your first key. You get net WPM, accuracy, a speed graph and a consistency score, so you can see whether your speed and accuracy hold for the whole five minutes or fade.</p>
<p>Below: what a longer run shows, how to prepare, and what this test is not.</p>
`,
  bodyHtml: `
<h2 id="how-the-5-minute-test-works">How this 5 minute test works</h2>
<p>The 300 seconds start on your first keystroke. Net WPM is correct characters divided by five, divided by five minutes; accuracy and the Backspace rule are the same as on every length and are written out in the <a href="/">typing speed test guide</a>.</p>

<h2 id="what-five-minutes-shows">What five minutes shows</h2>
<p>The longest of our three preset lengths shows how your speed and accuracy hold, not only how fast you can go for a minute. If your gold line starts high and sinks, or mistakes cluster in the last minutes, you are starting too hard, tiring, or losing focus. We read the graph this way as a reasonable interpretation; the test cannot tell you which cause it is.</p>

<h2 id="pacing-a-five-minute-run">Pacing a five minute run</h2>
<p>These are our suggestions, not a tested method.</p>
<ul>
<li><strong>Find a pace you could hold for the full time.</strong> If the first minute feels like a sprint, the last ones will probably be slower.</li>
<li><strong>Do not stop to re-read.</strong> Look slightly ahead of the character you are typing; the text scrolls with you.</li>
<li><strong>Fix mistakes only when they are close.</strong> A long chain of Backspaces costs more time than one early correction.</li>
<li><strong>Compare the start and the end of the graph.</strong> If the gold line at the end sits well below the start, your next goal is holding pace, not top speed.</li>
</ul>

<h2 id="preparing-for-a-long-run">Preparing for a long run</h2>
<ul>
<li><strong>Sit well.</strong> A relaxed, neutral wrist position matters more over five minutes; see <a href="/blog/fix-typing-posture-and-avoid-wrist-pain">posture and wrist pain</a>.</li>
<li><strong>Rest afterwards,</strong> and avoid back-to-back long runs.</li>
</ul>

<h2 id="five-minutes-and-job-tests">Five minutes and job or exam tests</h2>
<p>Employer and exam typing tests choose their own length, text and scoring, so a result here will not match them exactly. Our post on <a href="/blog/data-entry-typing-test">data entry typing tests</a> explains how such tests are scored and how to prepare. This page is practice.</p>

<h2 id="typical-scores-over-five-minutes">Typical scores</h2>
<p>The study people usually quote, Dhakal and colleagues (CHI 2018), used short copied sentences, not five-minute passages, so use it as a rough reference only. The numbers are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a>, and <a href="/blog/good-typing-speed">what a good typing speed is</a> covers their limits.</p>

<h2 id="minute-by-minute-checkpoints">Minute-by-minute checkpoints</h2>
<p>Five minutes is five blocks of one minute. Net WPM is correct characters divided by five, divided by the minutes, so at a steady speed the correct characters you have typed by the end of each minute grow by the same step: the speed times five characters. The table is arithmetic from that rule, not user data, and its last column is the five-minute total.</p>
<table>
<thead><tr><th>Steady net WPM</th><th>After 1 minute</th><th>After 2</th><th>After 3</th><th>After 4</th><th>After 5</th></tr></thead>
<tbody>
<tr><td>30</td><td>150</td><td>300</td><td>450</td><td>600</td><td>750</td></tr>
<tr><td>40</td><td>200</td><td>400</td><td>600</td><td>800</td><td>1,000</td></tr>
<tr><td>50</td><td>250</td><td>500</td><td>750</td><td>1,000</td><td>1,250</td></tr>
<tr><td>60</td><td>300</td><td>600</td><td>900</td><td>1,200</td><td>1,500</td></tr>
<tr><td>80</td><td>400</td><td>800</td><td>1,200</td><td>1,600</td><td>2,000</td></tr>
</tbody>
</table>
<p>Use it after the run, not during it. Compare the first and the last minute of your graph with these steps: a last minute clearly below the first is the fade that a five-minute test exists to show. Over five minutes the time spent fixing mistakes also adds up, which is one reason the same typist can score differently on a short and a long test.</p>

<h2 id="three-phases-of-a-long-run">Three phases of a long run</h2>
<p>These are our own suggestions, not a tested method. Think of a long run as a settle, a hold and a finish. Use the first minute to find a pace that feels slightly easy. Hold that pace through minutes two to four without chasing the clock. In the last minute, speed up only if your mistakes have stayed low. The graph then answers two plain questions: did the hold stay level, and did the finish cost accuracy?</p>

<h2 id="keeping-five-minute-results-comparable">Keeping 5 minute results comparable</h2>
<p>The list under the keyboard shows your last five speed-test runs of any length, newest first, and the result card compares a run with your earlier speed tests. Those comparisons only mean something when the runs are alike: the same length, the same text type (sentences, words or code), and for sentences and words the same text level. Change one thing at a time. A simple routine, again our suggestion: one 5 minute run a week on the same level and at a similar time of day, and read the graph before you read the number.</p>

<h2 id="limits-of-the-5-minute-test">Limits of this test</h2>
<ul>
<li>One long run in one sitting reflects how focused or tired you were that day, so compare it only with other 5 minute runs.</li>
<li>The <a href="/#limits-of-this-test">home guide</a> lists the limits that apply to every length, and the certificate question below says what the certificate picture is.</li>
</ul>

<h2 id="5-minute-typing-test-faq">5 minute typing test FAQ</h2>
FAQ_HTML
${sourcesHtml('<li>Posture and data-entry advice: our own posts, linked above, which list their sources.</li>')}
`,
};

/**
 * A small schematic line chart for explaining what a speed graph can look like. The shapes are invented for
 * the explanation (the caption says so); they are not user data. Drawn as inline SVG so it needs no image file.
 * `ticks` is how many equal parts the time axis is split into by dashed lines.
 */
const shape = (label: string, caption: string, values: number[], ticks: number): string => {
  const W = 200;
  const H = 110;
  const pad = 12;
  const x = (i: number) => pad + (i / (values.length - 1)) * (W - 2 * pad);
  // The values run from about 30 to 90, stretched over the height so the shape is easy to see.
  const y = (v: number) => H - 26 - ((v - 30) / 60) * (H - 46);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const grid = Array.from({ length: ticks - 1 }, (_, k) => {
    const gx = pad + ((k + 1) / ticks) * (W - 2 * pad);
    return `<line x1="${gx.toFixed(1)}" x2="${gx.toFixed(1)}" y1="14" y2="${H - 26}" stroke="var(--color-surface-border)" stroke-dasharray="3 4"/>`;
  }).join('');
  return `<figure style="margin:0;max-width:220px;flex:1 1 180px"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}: ${caption}" style="width:100%;height:auto"><line x1="${pad}" x2="${W - pad}" y1="${H - 26}" y2="${H - 26}" stroke="var(--color-surface-border)"/>${grid}<path d="${d}" fill="none" stroke="var(--color-accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="12" fill="var(--color-text-dim)">${label}</text></svg><figcaption style="font-size:0.85em;opacity:0.8">${caption}</figcaption></figure>`;
};
const shapes = (items: string[]): string => `<div style="display:flex;flex-wrap:wrap;gap:1rem;margin:1rem 0">${items.join('')}</div>`;

const twoMinute: DurationPage = {
  minutes: 2,
  slug: '2-minute-typing-test',
  seconds: 120,
  meta: {
    title: '2 Minute Typing Test — Free WPM Check, Two Halves Compared',
    description:
      'Take a free 2 minute typing test and see net WPM, accuracy and a speed graph. See how a slow start weighs less than in one minute, and what your two halves say. No signup.',
  },
  howToName: 'How to Take a 2 Minute Typing Test',
  faqs: [
    {
      question: 'How many characters do I type in a 2 minute typing test?',
      answer:
        'It depends on your speed. Net WPM counts five characters as a word, so the correct characters in two minutes are your net WPM times ten. At 40 net WPM that is 400 correct characters, at 60 it is 600, at 80 it is 800. Mistakes you leave in the text are typed characters too, but they are not counted as correct.',
    },
    {
      question: 'Is two minutes enough to find my real typing speed?',
      answer:
        'It is a better snapshot than one minute, but it is still one run. How rested you are, the text you got and how warm your hands are all move the number. Our suggestion is to take it two or three times on different days and look at the middle result. We have no study that says two minutes is the ideal length.',
    },
    {
      question: 'Why is my second minute slower than my first?',
      answer:
        'The test cannot tell you why, but the usual suspects are starting faster than you can hold, a run of mistakes that you then slowed down to fix, or attention drifting. Look at where the gold line bends and whether red mistake dots sit just before the dip. If they do, accuracy is the problem to work on, not stamina.',
    },
    {
      question: 'Do I have to reach the end of the text?',
      answer:
        'No. The test builds more text than anyone can type in two minutes (enough for 300 words a minute), so you will not run out. The timer ends the run, and only what you typed counts.',
    },
    {
      question: 'Can I share a 2 minute result?',
      answer:
        'After a finished run on sentences, words or code, Challenge a friend gives a link that rebuilds the same text and the 2 minute length with your score as the target. After at least 30 seconds with 90% accuracy you can also save a certificate picture; it is a keepsake, because the test runs in your browser and nobody verifies it.',
    },
  ],
  howToSteps: [
    {
      name: 'Settle in',
      text: 'Sit with your wrists in a neutral position. This page opens with 2 minutes already selected.',
    },
    {
      name: 'Type from the first key',
      text: 'The 120 seconds start on your first keystroke. Pick a pace you could hold for two full minutes.',
    },
    {
      name: 'Compare your two halves',
      text: 'On the graph, put the first 60 seconds next to the second 60 seconds. Level, rising or falling each mean something different.',
    },
    {
      name: 'Repeat on another day',
      text: 'Take it again later and compare only with other 2 minute runs of the same text type and level.',
    },
  ],
  previewHtml: `
<h2>2 Minute Typing Test — Is Your Second Minute as Good as Your First?</h2>${byline('2026-12-02', 'December 2, 2026')}
<p>Run this free 2 minute typing test and the clock starts on your first key. Afterwards you get net WPM and accuracy like on every length, plus a speed graph you can cut in half to see how your first minute compares with your second.</p>
<p>Below: your score worked out by hand, why a slow start weighs less over two minutes, three graph shapes and what each suggests, and which length to pick.</p>
`,
  bodyHtml: `
<h2 id="work-out-your-own-score">Work out your own 2 minute score</h2>
<p>You can check the result without trusting us. Say you typed 590 characters in the two minutes, and 30 of them were wrong and left in the text. Then 560 were correct.</p>
<ul>
<li><strong>Net WPM:</strong> 560 correct characters ÷ 5 ÷ 2 minutes = <strong>56</strong>.</li>
<li><strong>Gross WPM:</strong> 590 typed characters ÷ 5 ÷ 2 minutes = <strong>59</strong>.</li>
<li><strong>Accuracy:</strong> 560 ÷ 590 = 94.9%, shown as <strong>95%</strong>.</li>
</ul>
<p>One more rule matters: when you press Backspace, the character you step back over leaves the tally, so a mistake you fix does not count as an error, but the seconds you spent fixing it were still on the clock. The full method, with the same example logic for every length, is in the <a href="/">typing speed test guide</a>.</p>

<h2 id="why-a-slow-start-weighs-less">Why a slow start weighs less over two minutes</h2>
<p>Almost everyone types the first seconds more slowly. Here is the arithmetic, using made-up numbers to show the effect, not measured data. Take someone who types a steady 60 net WPM except for the first 10 seconds, which go at half speed.</p>
<ul>
<li>In a <strong>1 minute</strong> test those 10 seconds cost the equivalent of 5 seconds of typing, so the score is 60 × 55 ÷ 60 = <strong>55 WPM</strong>, which is 5 below their real pace.</li>
<li>In a <strong>2 minute</strong> test the same slow start costs the same 5 seconds, but out of 120: 60 × 115 ÷ 120 = <strong>57.5 WPM</strong>, which is only 2.5 below.</li>
</ul>
<p>The longer the run, the more a warm-up is spread out. That is the main reason a 2 minute score tends to sit closer to your true pace than a 1 minute score, and also why a 3 or 5 minute score is closer still.</p>

<h2 id="three-shapes-of-a-two-minute-graph">Three shapes your 2 minute graph can take</h2>
<p>After a run the result card draws your speed over time. Imagine a dashed line down the middle at 60 seconds. These are schematic pictures made to explain, not real runs.</p>
${shapes([
  shape('Rising', 'The second half is faster than the first.', [45, 55, 62, 66, 70, 72], 2),
  shape('Level', 'Both halves are about the same.', [62, 60, 63, 61, 62, 62], 2),
  shape('Falling', 'The second half is slower than the first.', [78, 72, 64, 58, 52, 50], 2),
])}
<ul>
<li><strong>Rising:</strong> you probably needed the first minute to settle. A few easy sentences before the test might help; that is our suggestion, not a measured result.</li>
<li><strong>Level:</strong> a steady run. Your consistency score should be high, and your result is a fair picture of the pace you can hold for two minutes.</li>
<li><strong>Falling:</strong> check for red mistake dots just before the line drops. A cluster usually means you went faster than your accuracy allows, and the slowdown was you correcting.</li>
</ul>

<h2 id="which-length-should-you-take">1, 2 or 3 minutes: which length should you take?</h2>
<p>This is our own advice, not a rule.</p>
<ul>
<li><strong>1 minute</strong> is the quick check and the shortest run that counts for the leaderboard. Open the <a href="/1-minute-typing-test">1 minute test</a> when you only want a number.</li>
<li><strong>2 minutes</strong> is the one to pick when you want to see whether you settle and hold, without committing to a long sit.</li>
<li><strong>3 and 5 minutes</strong> show steadiness better. See the <a href="/3-minute-typing-test">3 minute test</a> and the <a href="/5-minute-typing-test">5 minute test</a>.</li>
<li><strong>10 minutes</strong> is for stamina and is its own thing: the <a href="/10-minute-typing-test">10 minute test</a>.</li>
</ul>

<h2 id="text-and-level-in-a-two-minute-run">Text and level in a 2 minute run</h2>
<p>You choose the text type above the typing box: standard, words, sentences, quotes, facts, code or mixed. For sentences and words you also choose a difficulty from 1 (Beginner) to 5 (Expert); level 3 (Standard) is the default, and higher levels bring longer words and more punctuation and digits. Both change your score, so a 2 minute run on code or on level 5 is not comparable with a 2 minute run on level 3 sentences. Keep type and level the same when you compare your own runs.</p>

<h2 id="how-to-raise-a-two-minute-score">How to raise a 2 minute score</h2>
<p>These are suggestions. We have not tested them against alternatives.</p>
<ul>
<li><strong>Accuracy first.</strong> Above about 95% accuracy, fixing mistakes eats less of the clock. The <a href="/blog/improve-typing-accuracy">accuracy guide</a> goes into it.</li>
<li><strong>Find your slow keys.</strong> The opened result lists weak spots, the keys with several mistakes and slow letter pairs of that run. The <a href="/typing-practice">practice page</a> builds drills that favour them.</li>
<li><strong>Learn the layout, not only the speed.</strong> If you still look at the keys, the <a href="/typing-lessons">lessons</a> start from one key.</li>
</ul>

<h2 id="two-minute-leaderboard-and-challenge">Leaderboard and challenge links</h2>
<p>If you are logged in, a run of one minute or longer with at least 95% accuracy is ranked on the <a href="/leaderboard">leaderboard</a>, so a 2 minute run counts. The challenge link made after a run rebuilds the same text and length for a friend; it does not work for the number row test or the daily challenge.</p>

<h2 id="typical-scores-over-two-minutes">Where a score sits among typists</h2>
<p>The study people usually quote is Dhakal and colleagues (CHI 2018): copied sentences, not two-minute passages, so use it only as a loose reference. The figures are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a>, and <a href="/blog/good-typing-speed">what a good typing speed is</a> explains how to read them.</p>

<h2 id="limits-of-the-2-minute-test">Limits of this test</h2>
<ul>
<li>Two minutes is steadier than one by the arithmetic above, but a single run still moves with your mood, the text and the day. That is why we suggest repeating it.</li>
<li>Employer and exam tests set their own length, text and scoring, so this is practice, not a match for them.</li>
</ul>

<h2 id="2-minute-typing-test-faq">2 minute typing test FAQ</h2>
FAQ_HTML
${sourcesHtml('')}
`,
};

const tenMinute: DurationPage = {
  minutes: 10,
  slug: '10-minute-typing-test',
  seconds: 600,
  meta: {
    title: '10 Minute Typing Test — Free Endurance Check with Speed Graph',
    description:
      'A free 10 minute typing test for endurance: see whether you hold your WPM or fade, with a speed graph and a plan for your first long run. No signup, nothing to install.',
  },
  howToName: 'How to Take a 10 Minute Typing Test',
  faqs: [
    {
      question: 'Why does my speed drop in a long typing test?',
      answer:
        'The test cannot tell you which reason applies, but the common ones are starting too fast, tension building in the hands and shoulders, mistakes that pile up and cost time to fix, and attention wandering. Look at the graph: a slow, steady slide points to fatigue or focus, a sudden dip after red mistake dots points to accuracy.',
    },
    {
      question: 'How many words will I type in ten minutes?',
      answer:
        'Your net WPM times ten. At 40 net WPM that is about 400 words (2,000 correct characters), at 60 it is 600 words and at 80 it is 800. The test builds more text than most people finish, and the timer ends the run.',
    },
    {
      question: 'How often should I take a 10 minute test?',
      answer:
        'There is no research-backed schedule that we know of. Our suggestion is not to repeat it back to back, to leave a rest day or at least several hours between long runs, and to compare only with your other 10 minute runs. Stop if your hands or wrists hurt.',
    },
    {
      question: 'Is a 10 minute test a good place for a beginner to start?',
      answer:
        'Probably not as a first step. Learning where the keys are matters more than holding a pace, so start with the lessons and the 1 or 2 minute test, then try ten minutes once your accuracy is steady. This is our suggestion, not a rule.',
    },
    {
      question: 'Does a 10 minute run count for the leaderboard or a challenge?',
      answer:
        'For the leaderboard, yes: when you are logged in, a run of one minute or longer with at least 95% accuracy is ranked. A challenge link, no: those cover the preset lengths from 15 seconds to 5 minutes, so there is no friend link for a 10 minute run.',
    },
  ],
  howToSteps: [
    {
      name: 'Make yourself comfortable',
      text: 'Ten minutes is long. Sit with your wrists in a neutral position and keep water within reach. This page opens with 10 minutes already selected.',
    },
    {
      name: 'Start slower than a sprint',
      text: 'The 600 seconds begin on your first keystroke. Choose a pace you believe you can hold to the end.',
    },
    {
      name: 'Read the shape of the graph',
      text: 'Does the line hold, fade or finish strong? Look at the first two minutes against the last two.',
    },
    {
      name: 'Rest before you repeat',
      text: 'Give your hands a break, and compare the result only with other 10 minute runs.',
    },
  ],
  previewHtml: `
<h2>10 Minute Typing Test — Where Typing Stops Being a Sprint</h2>${byline('2026-12-02', 'December 2, 2026')}
<p>This free 10 minute typing test times 600 seconds from your first key. A short test shows how fast you can go; this one shows how much of that speed you can keep. You get net WPM, accuracy and a speed graph to read the shape of your run.</p>
<p>Below: what tends to change in a long run, three graph shapes, a suggested plan for a first attempt, your score worked out by hand and how to look after your hands.</p>
`,
  bodyHtml: `
<h2 id="what-changes-after-the-first-minutes">What tends to change after the first few minutes</h2>
<p>In a one minute test you can run on adrenaline. Over ten minutes other things show up. These are common reasons people slow down in long runs; they are our reading, and the test cannot say which one applies to you.</p>
<ul>
<li><strong>A start that was too fast.</strong> A pace that feels fine for a minute can be unsustainable for ten.</li>
<li><strong>Tension.</strong> Hands, forearms and shoulders tighten without you noticing.</li>
<li><strong>Mistakes that compound.</strong> Each fix costs seconds, and fixing while tired creates new slips.</li>
<li><strong>Attention.</strong> Eyes drift from the text, or you start thinking about the number.</li>
</ul>

<h2 id="three-shapes-of-a-long-run">Three shapes a 10 minute graph can take</h2>
<p>The result card plots your speed over time. Imagine dashed lines every two minutes. The pictures below are schematic, drawn to explain, and are not real runs.</p>
${shapes([
  shape('Fade', 'Strong start, slowly sinking line.', [70, 68, 64, 60, 57, 55, 54, 52, 52, 50], 5),
  shape('Hold', 'Roughly level from first to last minute.', [60, 63, 61, 62, 60, 62, 61, 62, 61, 62], 5),
  shape('Late push', 'Steady, then faster at the end.', [58, 60, 60, 59, 60, 60, 59, 62, 66, 72], 5),
])}
<ul>
<li><strong>Fade:</strong> the typical first-attempt shape. Next time start closer to the pace you reach at minute eight.</li>
<li><strong>Hold:</strong> the aim of a long test. Your result is a fair measure of sustained speed.</li>
<li><strong>Late push:</strong> you had speed in reserve. Starting a little faster would probably have raised the whole run.</li>
</ul>

<h2 id="a-plan-for-your-first-ten-minute-run">A suggested plan for your first 10 minute run</h2>
<p>This is a plan we suggest, not a tested method.</p>
<table>
<thead><tr><th>Minutes</th><th>What to do</th><th>What to watch</th></tr></thead>
<tbody>
<tr><td>0 to 2</td><td>Settle. Type a little below the pace you would use for a 1 minute test.</td><td>Mistakes in the first minute often mean you started too fast.</td></tr>
<tr><td>2 to 8</td><td>Hold. Keep the same rhythm and do not chase the clock.</td><td>If the line slides, check your shoulders and your grip on the wrists.</td></tr>
<tr><td>8 to 10</td><td>Finish. Speed up only if your mistakes have stayed low.</td><td>A strong finish with clean accuracy is the sign you left room early on.</td></tr>
</tbody>
</table>

<h2 id="work-out-your-own-ten-minute-score">Your 10 minute score, worked out by hand</h2>
<p>Say you typed 3,100 correct characters in ten minutes. Net WPM is 3,100 ÷ 5 ÷ 10 = <strong>62</strong>, which is 620 words. If a few of them were wrong and left in, those count toward gross WPM and against accuracy, but not toward net. The method for every length is in the <a href="/">typing speed test guide</a>.</p>
<p>The fade is also arithmetic. A typist who starts at 70 net WPM types 70 × 5 × 2 = 700 correct characters in the first two minutes. If they are down to 55 by the end, the last two minutes give 55 × 5 × 2 = 550. The 150-character gap is the cost of the fade, in a form you can see.</p>

<h2 id="checkpoints-every-two-minutes">Checkpoints every two minutes</h2>
<p>At a steady speed, correct characters grow by the same step every two minutes. The table is arithmetic from the net WPM rule, not user data; read it after the run, against the gold line at each two-minute mark.</p>
<table>
<thead><tr><th>Steady net WPM</th><th>After 2 min</th><th>After 4</th><th>After 6</th><th>After 8</th><th>After 10</th></tr></thead>
<tbody>
<tr><td>30</td><td>300</td><td>600</td><td>900</td><td>1,200</td><td>1,500</td></tr>
<tr><td>40</td><td>400</td><td>800</td><td>1,200</td><td>1,600</td><td>2,000</td></tr>
<tr><td>50</td><td>500</td><td>1,000</td><td>1,500</td><td>2,000</td><td>2,500</td></tr>
<tr><td>60</td><td>600</td><td>1,200</td><td>1,800</td><td>2,400</td><td>3,000</td></tr>
<tr><td>80</td><td>800</td><td>1,600</td><td>2,400</td><td>3,200</td><td>4,000</td></tr>
</tbody>
</table>

<h2 id="looking-after-your-hands">Looking after your hands</h2>
<p>This is general comfort advice, not medical advice.</p>
<ul>
<li>Keep your wrists in a neutral line instead of bent up or down; the <a href="/blog/fix-typing-posture-and-avoid-wrist-pain">posture and wrist pain guide</a> shows how.</li>
<li>Relax your shoulders and let your fingers do the work instead of pressing hard on the keys.</li>
<li>Rest afterwards, and do not stack long runs back to back.</li>
<li>If something hurts, stop. A typing score is never worth pain.</li>
</ul>

<h2 id="tracking-long-runs-over-weeks">Tracking long runs over weeks</h2>
<p>Because one long run depends so much on the day, the useful comparison is over weeks. Compare only your own 10 minute runs, with the same text type and level, using the list under the keyboard. Look at two things: whether the first two and last two minutes are drawing closer together (less fade), and which keys keep appearing as weak spots. The <a href="/typing-practice">practice page</a> will build drills around them.</p>

<h2 id="ten-minute-leaderboard-and-challenge">Leaderboard and challenge links</h2>
<p>When you are logged in, a run of one minute or longer with at least 95% accuracy counts for the <a href="/leaderboard">leaderboard</a>, so a clean 10 minute run is ranked. Challenge links cover the preset lengths from 15 seconds to 5 minutes, so you cannot send a 10 minute run to a friend. If you want a shared target, the <a href="/5-minute-typing-test">5 minute test</a> is the longest length that supports it.</p>

<h2 id="is-this-like-a-job-test">Is this like a job typing test?</h2>
<p>Employers and exams pick their own length, text and scoring, so a result here will not match theirs. What it does give you is practice at sustained typing. If you are preparing for one, read how <a href="/blog/data-entry-typing-test">data entry typing tests</a> are usually scored.</p>

<h2 id="typical-scores-over-ten-minutes">Where a score sits among typists</h2>
<p>The well-known study, Dhakal and colleagues (CHI 2018), used short copied sentences, so it says little about ten-minute runs. Use it as a loose reference: the figures are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a>, and <a href="/blog/good-typing-speed">what a good typing speed is</a> explains them.</p>

<h2 id="limits-of-the-10-minute-test">Limits of this test</h2>
<ul>
<li>One long run in one sitting reflects the day you had. Repeat it before you trust the number.</li>
<li>The consistency score is our own measure; compare it only with your own runs. Limits that hold for every test length are listed in the <a href="/#limits-of-this-test">home guide</a>.</li>
</ul>

<h2 id="10-minute-typing-test-faq">10 minute typing test FAQ</h2>
FAQ_HTML
${sourcesHtml('<li>Comfort advice: our own posture post, linked above, which lists its sources.</li>')}
`,
};

const withFaq = (page: DurationPage): DurationPage => ({
  ...page,
  bodyHtml: page.bodyHtml.replace(
    'FAQ_HTML',
    page.faqs.map((f) => `<h3>${f.question}</h3>\n<p>${f.answer}</p>`).join('\n'),
  ),
});

export const durationPages: DurationPage[] = [oneMinute, twoMinute, threeMinute, fiveMinute, tenMinute].map(withFaq);

export function getDurationPage(minutes: 1 | 2 | 3 | 5 | 10): DurationPage {
  return durationPages.find((p) => p.minutes === minutes) as DurationPage;
}
