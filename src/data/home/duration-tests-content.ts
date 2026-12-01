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
 * Last real edit: 2026-12-02 (2 and 10 minute pages added, each with its own sections: two halves and half-minute checkpoints for 2 minutes, stamina, pacing and two-minute checkpoints for 10 minutes; challenge links cover the 15 s to 5 min presets so 10 minutes has none; earlier edit 2026-11-27) (optional account: wording about where progress is stored; earlier edit 2026-11-21) (3 and 5 minute pages got their own sections: 30-second pacing blocks, text level and the challenge link for 3 minutes; minute checkpoints, three phases and comparable runs for 5 minutes; their visible dates are 2026-11-21 and the 1 minute page keeps 2026-11-20). Earlier: 2026-11-20 (text is generated; the FAQ on repeats) (study figures, limits and the Backspace rule are said once, on the 1 minute page and the home guide)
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

const twoMinute: DurationPage = {
  minutes: 2,
  slug: '2-minute-typing-test',
  seconds: 120,
  meta: {
    title: '2 Minute Typing Test — Free WPM and Accuracy Check',
    description:
      'Take a free 2 minute typing test: two full minutes of timing from your first key, with net WPM, accuracy and a speed graph that compares your first and second minute. No signup.',
  },
  howToName: 'How to Take a 2 Minute Typing Test',
  faqs: [
    {
      question: 'How many words do I type in a 2 minute typing test?',
      answer:
        "It depends on your speed. Net WPM counts a word as five characters, so at a steady 50 net WPM you type about 100 words in two minutes, which is about 500 correct characters. At 80 you type about 160 words. The test builds more text than anyone can finish, and the timer ends the run.",
    },
    {
      question: 'Why take a 2 minute test instead of 1 or 3 minutes?',
      answer:
        "Two minutes is long enough that a slow start or one lucky stretch counts for less than in a single minute, and short enough that most people can stay focused the whole time. It also gives the speed graph two full minutes to compare. That is our reasoning, not a measured result: we have no data that says two minutes is the best length.",
    },
    {
      question: 'Can I compare a 2 minute score with a 1 minute score?',
      answer:
        "Net WPM is worked out the same way on every length, so the numbers use the same scale, but the runs are not the same test. Fatigue, focus and the text itself can change a score from one length to the next. Compare 2 minute runs with other 2 minute runs, and treat a difference between lengths as a hint rather than proof.",
    },
    {
      question: 'What is the consistency score?',
      answer:
        "It is 100 minus how much your per-second speed varied, as the standard deviation divided by the average, in percent. Steady typing scores high, bursts and stalls score low. It is our own measure, so do not compare it with numbers from other sites.",
    },
    {
      question: 'Can I challenge a friend to a 2 minute test, and does it count for the leaderboard?',
      answer:
        "Yes to both. After a finished 2 minute run on sentences, words or code, Challenge a friend makes a link that rebuilds the same text and length for your friend. If you are logged in, a run of one minute or longer with at least 95% accuracy also counts for the leaderboard. The number row test and the daily challenge cannot be shared as a challenge link.",
    },
    {
      question: 'Is this a typing certificate?',
      answer:
        "Not an official one. After a run of at least 30 seconds with at least 90% accuracy you can download a certificate picture, but it is a keepsake: the test is timed in your browser and not independently verified. If you need a certificate for an employer, ask them which test they accept.",
    },
  ],
  howToSteps: [
    {
      name: 'Get ready',
      text: 'Sit with your wrists in a neutral position. This page opens with 2 minutes selected.',
    },
    {
      name: 'Start typing',
      text: 'The two minutes begin on your first keystroke. Use Backspace to fix mistakes and keep an even pace.',
    },
    {
      name: 'Read the graph',
      text: 'Compare your first minute with your second: a level line is steady, a falling line means you slowed down.',
    },
    {
      name: 'Run it again',
      text: 'Compare results only with other 2 minute runs, and repeat on another day before you trust the number.',
    },
  ],
  previewHtml: `
<h2>2 Minute Typing Test — Two Full Minutes, Two Halves to Compare</h2>${byline('2026-12-02', 'December 2, 2026')}
<p>This is a free 2 minute typing test. The timer starts on your first key and runs for 120 seconds. You get net WPM, accuracy, a speed graph and a consistency score, and the graph lets you put your first minute next to your second.</p>
<p>Below: what two minutes shows that one minute does not, a checkpoint table, and what this test is not.</p>
`,
  bodyHtml: `
<h2 id="how-the-2-minute-test-works">How this 2 minute test works</h2>
<p>The 120 seconds start on your first keystroke. Net WPM is correct characters divided by five, divided by two minutes. Accuracy and the Backspace rule are the same as on every length and are written out in the <a href="/">typing speed test guide</a>. The other lengths with their own page are the <a href="/1-minute-typing-test">1 minute</a>, <a href="/3-minute-typing-test">3 minute</a>, <a href="/5-minute-typing-test">5 minute</a> and <a href="/10-minute-typing-test">10 minute</a> tests.</p>

<h2 id="what-two-minutes-shows">What two minutes shows</h2>
<p>In one minute, the first few seconds of warming up and one lucky stretch both weigh a lot. Over two minutes they weigh less, and the speed graph has enough length to show a pattern. The simplest pattern to read is the two halves: if the second minute sits at or above the first, you warmed up and held on; if it sits clearly below, you started faster than you could keep up. This is our way of reading the graph, not a standard.</p>

<h2 id="reading-your-two-halves">Reading your two halves</h2>
<ul>
<li><strong>Second half higher:</strong> you probably needed the first minute to settle. A short warm-up before the test may help; that is a suggestion, not something we measured.</li>
<li><strong>Both halves level:</strong> a steady run. The consistency score on the result should be high too.</li>
<li><strong>Second half lower:</strong> look for a cluster of mistakes or a stall. Try a pace you could hold for the full two minutes.</li>
</ul>

<h2 id="half-minute-checkpoints">Half-minute checkpoints</h2>
<p>Net WPM is correct characters divided by five, divided by the minutes, so at a steady speed the correct characters grow by the same step every half minute. The table is arithmetic from that rule, not user data.</p>
<table>
<thead><tr><th>Steady net WPM</th><th>After 30 s</th><th>After 60 s</th><th>After 90 s</th><th>After 120 s</th></tr></thead>
<tbody>
<tr><td>30</td><td>75</td><td>150</td><td>225</td><td>300</td></tr>
<tr><td>40</td><td>100</td><td>200</td><td>300</td><td>400</td></tr>
<tr><td>50</td><td>125</td><td>250</td><td>375</td><td>500</td></tr>
<tr><td>60</td><td>150</td><td>300</td><td>450</td><td>600</td></tr>
<tr><td>80</td><td>200</td><td>400</td><td>600</td><td>800</td></tr>
</tbody>
</table>
<p>The figures are correct characters typed so far. Use the table after the run, not during it: compare the gold line at each half minute with the row for your speed.</p>

<h2 id="pacing-a-two-minute-run">Pacing a two minute run</h2>
<p>These are our suggestions, not a tested method.</p>
<ul>
<li><strong>Start at a pace you could keep for two minutes,</strong> not the pace of a one minute sprint.</li>
<li><strong>Look slightly ahead</strong> of the character you are typing; the text scrolls with you.</li>
<li><strong>Fix mistakes only when they are close.</strong> A long chain of Backspaces costs more time than one early correction.</li>
<li><strong>Judge the run by both halves,</strong> not only by the final number.</li>
</ul>

<h2 id="challenge-and-leaderboard-over-two-minutes">Challenge a friend and the leaderboard</h2>
<p>After a finished 2 minute run on sentences, words or code, the Challenge a friend button makes a link that rebuilds the same text, text type, 2 minute length and text level, and shows your net WPM and accuracy as the target. The number row test and the daily challenge cannot be shared this way. If you are logged in, a run of one minute or longer with at least 95% accuracy is also ranked on the <a href="/leaderboard">leaderboard</a>; the boards and their rules are written there.</p>

<h2 id="typical-scores-over-two-minutes">Typical scores</h2>
<p>The study people usually quote, Dhakal and colleagues (CHI 2018), used short copied sentences, not two-minute passages, so use it only as a rough reference. The numbers are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a>, and <a href="/blog/good-typing-speed">what a good typing speed is</a> covers how to read them.</p>

<h2 id="keeping-two-minute-results-comparable">Keeping 2 minute results comparable</h2>
<p>The list under the keyboard shows your latest speed-test runs, and the result card compares a run with your earlier speed tests. Those comparisons only mean something when the runs are alike: the same length, the same text type (sentences, words or code) and, for sentences and words, the same text level. A 2 minute run on code is not comparable with a 2 minute run on sentences.</p>

<h2 id="limits-of-the-2-minute-test">Limits of this test</h2>
<ul>
<li>Two minutes should be steadier than one (that is reasoning, not something we measured), but it is still one run: repeat it on another day before you trust the number.</li>
<li>Employer and exam typing tests choose their own length, text and scoring, so a result here will not match them exactly. This page is practice.</li>
<li>The <a href="/#limits-of-this-test">home guide</a> lists the limits that apply to every length.</li>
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
    title: '10 Minute Typing Test — Free Stamina and WPM Check',
    description:
      'Take a free 10 minute typing test: net WPM, accuracy and a speed graph that shows whether you hold your pace or fade over a long run. No signup, nothing to install.',
  },
  howToName: 'How to Take a 10 Minute Typing Test',
  faqs: [
    {
      question: 'How many words do I type in a 10 minute typing test?',
      answer:
        "It depends on your speed. Net WPM counts a word as five characters, so at a steady 50 net WPM you type about 500 words in ten minutes, which is about 2,500 correct characters. At 80 you type about 800 words. The test builds more text than most people finish, and the timer ends the run.",
    },
    {
      question: 'Is a 10 minute test harder than a 1 minute test?',
      answer:
        "It asks for something different: holding your pace and your accuracy for a long time instead of going as fast as you can for a short one. Many people find their speed drops over a long run, but we do not have a measured figure for how much. The speed graph shows whether yours did.",
    },
    {
      question: 'Why take a 10 minute typing test?',
      answer:
        "To see stamina. A short test shows your top speed; a long one shows how well you keep it, and whether mistakes pile up as you tire. It is also closer to the sustained typing some jobs involve, though employer tests have their own rules and this page is practice.",
    },
    {
      question: 'Does a 10 minute run count for the leaderboard, and can I challenge a friend?',
      answer:
        "If you are logged in, a run of one minute or longer with at least 95% accuracy counts for the leaderboard, and that includes 10 minutes. Challenge links are different: they cover the preset lengths from 15 seconds to 5 minutes, so a 10 minute run cannot be sent as a challenge.",
    },
    {
      question: 'What is the consistency score?',
      answer:
        "It is 100 minus how much your per-second speed varied, as the standard deviation divided by the average, in percent. Steady typing scores high, bursts and stalls score low. It is our own measure, so do not compare it with numbers from other sites.",
    },
    {
      question: 'Is this a typing certificate?',
      answer:
        "Not an official one. After a run of at least 30 seconds with at least 90% accuracy you can download a certificate picture, but it is a keepsake: the test is timed in your browser and not independently verified. If you need a certificate for an employer, ask them which test they accept.",
    },
  ],
  howToSteps: [
    {
      name: 'Get comfortable',
      text: 'Ten minutes is a long time at the keyboard. Sit with your wrists in a neutral position. This page opens with 10 minutes selected.',
    },
    {
      name: 'Start at a pace you can hold',
      text: 'The ten minutes begin on your first keystroke. Start a little slower than a sprint; Backspace fixes mistakes.',
    },
    {
      name: 'Read the graph',
      text: 'Look for a line that holds level or one that falls, and for clusters of mistakes late in the run.',
    },
    {
      name: 'Rest',
      text: 'Rest your hands before another long run, and compare results only with other 10 minute runs.',
    },
  ],
  previewHtml: `
<h2>10 Minute Typing Test — Can You Hold Your Pace?</h2>${byline('2026-12-02', 'December 2, 2026')}
<p>This is a free 10 minute typing test. The timer starts on your first key and runs for 600 seconds. You get net WPM, accuracy, a speed graph and a consistency score, so you can see whether you hold your speed and accuracy for the whole run or fade.</p>
<p>Below: what a long run shows, how to prepare, a checkpoint table, and what this test is not.</p>
`,
  bodyHtml: `
<h2 id="how-the-10-minute-test-works">How this 10 minute test works</h2>
<p>The 600 seconds start on your first keystroke. Net WPM is correct characters divided by five, divided by ten minutes. Accuracy and the Backspace rule are the same as on every length and are written out in the <a href="/">typing speed test guide</a>. Shorter runs have their own pages: the <a href="/1-minute-typing-test">1 minute</a>, <a href="/2-minute-typing-test">2 minute</a>, <a href="/3-minute-typing-test">3 minute</a> and <a href="/5-minute-typing-test">5 minute</a> tests.</p>

<h2 id="what-ten-minutes-shows">What ten minutes shows</h2>
<p>A one minute test shows how fast you can go. Ten minutes shows how much of that you can keep. If your gold line starts high and sinks, or mistakes cluster in the last minutes, you probably started too hard, tired, or lost focus. We read the graph this way as a reasonable interpretation; the test cannot tell you which of those it was.</p>

<h2 id="pacing-a-ten-minute-run">Pacing a ten minute run</h2>
<p>These are our suggestions, not a tested method.</p>
<ul>
<li><strong>Start below your sprint speed.</strong> If the first two minutes feel like a race, the last ones will probably be slower.</li>
<li><strong>Do not stop to re-read.</strong> Look slightly ahead of the character you are typing; the text scrolls with you.</li>
<li><strong>Keep mistakes small.</strong> Over ten minutes a habit of long Backspace chains adds up to a lot of lost time.</li>
<li><strong>Compare the first two minutes with the last two</strong> on the graph. If the end sits well below the start, your next goal is holding pace, not top speed.</li>
</ul>

<h2 id="preparing-for-a-long-run">Preparing for a long run</h2>
<ul>
<li><strong>Sit well.</strong> A relaxed, neutral wrist position matters more over ten minutes; see <a href="/blog/fix-typing-posture-and-avoid-wrist-pain">posture and wrist pain</a>.</li>
<li><strong>Rest afterwards,</strong> and avoid back-to-back long runs. If your hands hurt, stop; this page is practice, not a reason to push through pain.</li>
</ul>

<h2 id="two-minute-checkpoints">Checkpoints every two minutes</h2>
<p>Net WPM is correct characters divided by five, divided by the minutes, so at a steady speed the correct characters grow by the same step every two minutes: the speed times five characters times two. The table is arithmetic from that rule, not user data.</p>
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
<p>Use it after the run: compare the gold line at each two-minute mark with the row for your speed. A last two minutes clearly below the first two is the fade that a long test exists to show.</p>

<h2 id="leaderboard-and-challenge-over-ten-minutes">Leaderboard and challenge links</h2>
<p>If you are logged in, a run of one minute or longer with at least 95% accuracy counts for the <a href="/leaderboard">leaderboard</a>, and that includes a 10 minute run; the boards and their rules are written there. Challenge a friend links are different: they cover the preset lengths from 15 seconds to 5 minutes, so a 10 minute run cannot be sent as a challenge. For a shared target over a shorter time, use the <a href="/5-minute-typing-test">5 minute test</a>.</p>

<h2 id="ten-minutes-and-job-or-exam-tests">Ten minutes and job or exam tests</h2>
<p>Employer and exam typing tests choose their own length, text and scoring, so a result here will not match them exactly. Our post on <a href="/blog/data-entry-typing-test">data entry typing tests</a> explains how such tests are scored and how to prepare. This page is practice.</p>

<h2 id="typical-scores-over-ten-minutes">Typical scores</h2>
<p>The study people usually quote, Dhakal and colleagues (CHI 2018), used short copied sentences, not ten-minute passages, so use it only as a rough reference. The numbers are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a>, and <a href="/blog/good-typing-speed">what a good typing speed is</a> covers how to read them.</p>

<h2 id="keeping-ten-minute-results-comparable">Keeping 10 minute results comparable</h2>
<p>The list under the keyboard shows your latest speed-test runs, and the result card compares a run with your earlier speed tests. Those comparisons only mean something when the runs are alike: the same length, the same text type (sentences, words or code) and, for sentences and words, the same text level. A 10 minute run says little about a 1 minute one.</p>

<h2 id="limits-of-the-10-minute-test">Limits of this test</h2>
<ul>
<li>One long run in one sitting reflects how focused or tired you were that day, so compare it only with other 10 minute runs and repeat it on another day.</li>
<li>The <a href="/#limits-of-this-test">home guide</a> lists the limits that apply to every length, and the certificate question below says what the certificate picture is.</li>
</ul>

<h2 id="10-minute-typing-test-faq">10 minute typing test FAQ</h2>
FAQ_HTML
${sourcesHtml('<li>Posture and data-entry advice: our own posts, linked above, which list their sources.</li>')}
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
