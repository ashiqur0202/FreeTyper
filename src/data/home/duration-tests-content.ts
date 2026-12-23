/**
 * Guide content for the test-length pages: /15-second-typing-test, /30-second-typing-test,
 * /1-minute-typing-test, /2-minute-typing-test, /3-minute-typing-test, /5-minute-typing-test and
 * /10-minute-typing-test.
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
 * Last real edit: 2026-12-23 (5 minute page: title and description reworded to match the Bing query "typing test 5 minutes"; visible date bumped) (2026-12-09: 15 and 30 second pages added with their own outlines: what one character is worth, why sprints read high, accuracy weight, short-run graph smoothing from runStats.ts, certificate from 30 s (certificateRules.ts), no leaderboard under 1 minute (leaderboard/client.ts); pages are now looked up by seconds) (2026-12-02: 2 and 10 minute pages added with their own outlines and diagrams, not the 5 minute template: worked score example, warm-up arithmetic and three graph shapes for 2 minutes; fade, plan, worked example and hands for 10 minutes; challenge links cover the 15 s to 5 min presets so 10 minutes has none; earlier edit 2026-11-27) (optional account: wording about where progress is stored; earlier edit 2026-11-21) (3 and 5 minute pages got their own sections: 30-second pacing blocks, text level and the challenge link for 3 minutes; minute checkpoints, three phases and comparable runs for 5 minutes; their visible dates are 2026-11-21 and the 1 minute page keeps 2026-11-20). Earlier: 2026-11-20 (text is generated; the FAQ on repeats) (study figures, limits and the Backspace rule are said once, on the 1 minute page and the home guide)
 */

export type DurationPage = {
  /** How the length is named in headings and labels, e.g. "2 Minute" or "30 Second". */
  name: string;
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

/**
 * A small schematic bar chart: invented numbers used only to explain how to read a result, never user data
 * (the caption says so). Inline SVG, so it needs no image file and follows the site theme.
 */
const bars = (label: string, caption: string, values: number[], names: string[]): string => {
  const W = 220;
  const H = 120;
  const pad = 14;
  const base = H - 26;
  const gap = 10;
  const bw = (W - 2 * pad - gap * (values.length - 1)) / values.length;
  const rects = values
    .map((v, i) => {
      const h = (v / 80) * (base - 18);
      const x = pad + i * (bw + gap);
      return `<rect x="${x.toFixed(1)}" y="${(base - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="var(--color-accent)" opacity="0.85"/><text x="${(x + bw / 2).toFixed(1)}" y="${(base - h - 4).toFixed(1)}" text-anchor="middle" font-size="12" fill="var(--color-text-bright)">${v}</text><text x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--color-text-dim)">${names[i]}</text>`;
    })
    .join('');
  return `<figure style="margin:1rem 0;max-width:260px"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}: ${caption}" style="width:100%;height:auto"><line x1="${pad}" x2="${W - pad}" y1="${base}" y2="${base}" stroke="var(--color-surface-border)"/>${rects}</svg><figcaption style="font-size:0.85em;opacity:0.8">${caption}</figcaption></figure>`;
};

const oneMinute: DurationPage = {
  name: '1 Minute',
  slug: '1-minute-typing-test',
  seconds: 60,
  meta: {
    title: '1 Minute Typing Test — Free 60 Second WPM Speed Test',
    description:
      'Free 1 minute typing test online: 60 seconds timed from your first key, with WPM, accuracy and a speed graph. A quick typing speed test, no signup.',
  },
  howToName: 'How to Take a 1 Minute Typing Test',
  faqs: [
    {
      question: 'How do I take a free 1 minute typing test online?',
      answer:
        'Stay on this page, click the text and start typing. The 60 seconds begin on your first keystroke, so you can read the first words before you start. When the minute ends you see net WPM, accuracy and a speed graph. There is nothing to install and no signup.',
    },
    {
      question: 'What is a good or average score on a 1 minute typing test?',
      answer:
        'There is no number you have to reach; your score is simply the words per minute you managed. For context, a large study of people copying sentences found an average near 52 WPM, with the fastest tenth above about 78. The section on typical scores below gives the details and the limits of that study.',
    },
    {
      question: 'Is a 60 second typing test accurate?',
      answer:
        'It is a fair quick check but not a precise measure. In one minute a slow stretch or a lucky stretch moves the number, so two runs can differ by several WPM. Take three and read the middle one, or use a longer test when you need a steadier figure.',
    },
    {
      question: 'Do mistakes count in a typing test of 1 minute?',
      answer:
        'Yes. Net WPM counts only correct characters, and accuracy is correct characters out of everything you typed. If you press Backspace, the character you step back over leaves the count, so a fixed mistake is not an error, though the seconds spent fixing it still ran.',
    },
    {
      question: 'Where is my 1 minute typing test result saved?',
      answer:
        'In your own browser, on this device, with no account needed. If you choose to log in, your progress totals (never what you typed) are also saved to your account. Clearing your site data removes what this device holds.',
    },
    {
      question: 'Is there a 1 minute typing test for beginners?',
      answer:
        'Yes. Choose level 1 (Beginner) in the difficulty menu above the text for shorter, simpler words, and watch accuracy before speed. If you are still learning where the keys are, the free lessons teach one key at a time and the test can wait.',
    },
    {
      question: 'Should I take a 15 second, 30 second or 1 minute typing test?',
      answer:
        'Shorter runs finish quickly but one stumble matters even more. A minute gives the score some room to settle and is a sensible first benchmark; the other lengths are one click away above the text.',
    },
  ],
  howToSteps: [
    {
      name: 'Open the page and read the first words',
      text: 'The test is already set to 1 minute. Nothing runs until you press a key.',
    },
    {
      name: 'Type for 60 seconds',
      text: 'Type the text as shown. A mistake is marked and the cursor moves on; Backspace steps back if you want to fix it.',
    },
    {
      name: 'Read net WPM, accuracy and the graph',
      text: 'The result card shows your net WPM, your accuracy, a speed graph and the weak spots from the run.',
    },
    {
      name: 'Run it three times',
      text: 'One minute is noisy. Take three runs and use the middle score as your number.',
    },
  ],
  previewHtml: `
<h2>1 Minute Typing Test — Free 60 Second Typing Speed Test</h2>${byline('2026-12-02', 'December 2, 2026')}
<p>This is a free 1 minute typing test you can take right now. Press a key to start the 60 seconds, type the English paragraph, and you get your net words per minute (WPM), your accuracy and a graph of your speed through the minute. It is the quickest typing speed test for seeing roughly where you stand.</p>
<p>Below: what a single minute measures, what your score means in keystrokes, how typical scores look, and why two 60 second runs never match.</p>
`,
  bodyHtml: `
<h2 id="how-the-1-minute-test-works">What a 1 minute typing test measures</h2>
<p>The clock starts on your first keystroke and stops at 60 seconds. Net WPM is your correct characters divided by five, divided by the minutes, so at exactly one minute it is just your correct characters divided by five. Accuracy is correct characters out of everything typed. Above the passage you can switch the text between words, sentences, quotes, facts, code and a mix. The same rules apply on every length, and the <a href="/">typing speed test guide</a> spells them out, including what Backspace does to your score.</p>

<h2 id="score-in-characters">Your 1 minute score in keystrokes</h2>
<p>Because the typing test lasts exactly a minute, a score converts straight into keys. The table is arithmetic from the scoring rule, not data from users.</p>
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
<p>Spaces and punctuation count, so a "word" is five characters, not a dictionary word. Extra mistakes take keystrokes out of the correct total, which is why accuracy is shown beside speed.</p>

<h2 id="typical-scores">Typical scores: how fast do people type in a minute?</h2>
<p>The study people usually quote is Dhakal and colleagues (CHI 2018): 168,960 volunteers copying sentences, with a mean of 51.56 WPM and a standard deviation of 20.2. The fastest tenth were above about 78 WPM and the slowest tenth below about 26. The volunteers chose to take part and the task was short sentences, so read the figures as a reference point, not a target. Our post on <a href="/blog/good-typing-speed">what a good typing speed is</a> goes through them and their limits.</p>

<h2 id="why-two-runs-never-match">Why two 60 second runs never match</h2>
<p>One minute is short enough that a slow start, a hard stretch or a lucky run of easy words moves the result. Here is how to handle that with simple arithmetic. These numbers are an invented example, not measured data.</p>
${bars('Three runs', 'Three 1 minute runs: 54, 58 and 61 WPM. The middle one is 58.', [54, 58, 61], ['Run 1', 'Run 2', 'Run 3'])}
<p>The three runs average 57.7 WPM and the middle one is 58, so either number is a fair summary. A single run could have been 54 or 61, and without the others you would not know which kind of day it was. That is why we suggest three runs.</p>

<h2 id="getting-a-reliable-1-minute-score">How to get a 1 minute score you can trust</h2>
<p>These are our suggestions, not a tested method.</p>
<ol>
<li><strong>Keep the text type the same.</strong> Sentences have capitals and punctuation, code is full of symbols, plain words are easiest, so one typist scores differently on each.</li>
<li><strong>Read the middle of three.</strong> It filters out one lucky or unlucky minute.</li>
<li><strong>Look at accuracy first.</strong> A fast run with many mistakes says little. We suggest holding about 95% before you push speed; that cut-off is our own.</li>
<li><strong>Test under similar conditions</strong> (time of day, seating) if you are tracking progress over weeks.</li>
</ol>

<h2 id="1-minute-versus-other-lengths">Typing test 1 minute, or 15 and 30 seconds: which to take</h2>
<p>The test also runs for 15 or 30 seconds and for longer lengths. Shorter runs finish fast but a single stumble weighs even more; a minute is a common first benchmark. For a number you plan to track, longer runs average over more keystrokes, which follows from how averages work; we have not measured it. When you want a steadier reading go to the <a href="/2-minute-typing-test">2 minute</a> or <a href="/3-minute-typing-test">3 minute</a> test; to see how your speed holds as you tire, the <a href="/5-minute-typing-test">5 minute</a> and <a href="/10-minute-typing-test">10 minute</a> tests; to improve rather than measure, <a href="/typing-practice">typing practice</a> works on your weakest keys and letter pairs.</p>

<h2 id="what-happens-to-your-result">What happens to your result</h2>
<p>The result is kept in your browser, and the latest runs appear in the list under the keyboard. If you are logged in, a run of 60 seconds or longer with at least 95% accuracy is ranked on the <a href="/leaderboard">leaderboard</a>. The <a href="/daily-typing-challenge">daily challenge</a> is a fixed 60 second test with the same text for everyone, and it has its own rules.</p>

<h2 id="1-minute-test-for-beginners">A 1 minute typing test for beginners and adults</h2>
<p>If you are new to touch typing, or an adult coming back to it, a minute is a gentle first measurement. Set the difficulty to level 1 (Beginner), type slowly enough to stay near 95% accuracy, and treat the first score as your starting line, not a verdict. The free <a href="/typing-lessons">typing lessons</a> begin from one key if you want to build the habit first, and a run later in the week shows how far you have moved.</p>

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
  name: '3 Minute',
  slug: '3-minute-typing-test',
  seconds: 180,
  meta: {
    title: '3 Minute Typing Test — Free Typing Test for 3 Minutes (WPM)',
    description:
      'Free 3 minute typing test online: typing test 3 minutes long with WPM, accuracy, a speed graph and consistency score. A steadier typing speed test, no signup.',
  },
  howToName: 'How to Take a 3 Minute Typing Test',
  faqs: [
    {
      question: 'Is there a free typing test for 3 minutes online?',
      answer:
        'Yes, this page is one. The text is a running paragraph of everyday English, it opens with 3 minutes selected, the clock starts on your first keystroke, and you get net WPM, accuracy, a speed graph and a consistency score. You do not need an account or an install.',
    },
    {
      question: 'Is a 3 minute typing test better than a 1 minute test?',
      answer:
        'It is steadier, because a slow start or one bad stretch is one third of the run instead of all of it. It also gives the graph something to show. The price is that you must stay focused for longer, and we have not measured how much steadier the scores are.',
    },
    {
      question: 'How many words should I type in a 3 minute typing test?',
      answer:
        'There is no fixed target. Your net WPM times three is the number of words: at 40 WPM about 120 words (600 correct characters), at 60 about 180 (900), at 80 about 240 (1,200). The test builds more text than you can finish, so you will not run out.',
    },
    {
      question: 'Is my WPM lower on a 3 minute typing speed test?',
      answer:
        'It can be if you tire or rush into mistakes, but it does not have to be. We have no measured figure. The speed line on the graph shows whether yours sank, and if it did you have something specific to work on.',
    },
    {
      question: 'What is the consistency score?',
      answer:
        'It is 100 minus how much your per-second speed varied, as the standard deviation divided by the average, in percent. Steady typing scores high, bursts and stalls score low. It is our own measure, so compare it only with your own runs.',
    },
    {
      question: 'Can I challenge a friend to a 3 minute typing test?',
      answer:
        'Yes, after a finished run on any text type. The link rebuilds the same text and length for your friend and shows your score as the target. The number row test and the daily challenge cannot be shared this way.',
    },
  ],
  howToSteps: [
    {
      name: 'Check the length',
      text: 'This page opens with 3 minutes selected. You can change the length above the text at any time.',
    },
    {
      name: 'Type from the first key',
      text: 'The 180 seconds start on your first keystroke. Keep a steady pace and use Backspace to fix mistakes.',
    },
    {
      name: 'Compare your three minutes',
      text: 'Look at the graph for the first, second and third minute and at the consistency score.',
    },
    {
      name: 'Repeat on another day',
      text: 'Each result shows how it compares with your previous run. Compare like with like: same length, text type and level.',
    },
  ],
  previewHtml: `
<h2>3 Minute Typing Test — A Steadier Free Typing Speed Test</h2>${byline('2026-12-02', 'December 2, 2026')}
<p>Looking for a free typing test of 3 minutes, in English and online? The timer here starts on your first key and runs 180 seconds. It suits adults and students alike. You get net WPM, accuracy, a speed graph and a consistency score, so you see how your pace held across the whole run.</p>
<p>Below: how to read your three minutes as three blocks, why the score is steadier than a 1 minute test, and how to pace and compare runs.</p>
`,
  bodyHtml: `
<h2 id="how-the-3-minute-test-works">How the 3 minute typing test is timed and scored</h2>
<p>The 180 seconds start on your first keystroke, and net WPM is correct characters divided by five, divided by three. Accuracy and the Backspace rule match every other length and are written out in the <a href="/">typing speed test guide</a>.</p>

<h2 id="three-one-minute-blocks">Read your 3 minutes as three one-minute blocks</h2>
<p>This is the useful trick. Net WPM over three minutes is the average of the speeds of its three minutes, so you can split any result into blocks and see where it came from. The numbers below are an invented example, not measured data.</p>
${bars('Three blocks', 'Minutes at 58, 61 and 55 WPM give a 3 minute score of 58.', [58, 61, 55], ['Min 1', 'Min 2', 'Min 3'])}
<p>(58 + 61 + 55) ÷ 3 = 58. Here the third minute is the weak one, so the next step is not "type faster" but "find out what happened in minute three". The speed graph under your result shows it, and the red dots show whether mistakes bunched there.</p>

<h2 id="why-three-minutes">Why a 3 minute test is steadier than 1 minute</h2>
<p>Averaging damps one bad stretch. Suppose the same typist has one poor minute at 45 and two normal ones at 60. A 1 minute test could have landed on the poor minute and said 45. The 3 minute test says (45 + 60 + 60) ÷ 3 = 55, much closer to the typist's usual 60. This is arithmetic, not a measured result, but it is the main reason to prefer the longer run when you want a number to track.</p>

<h2 id="pacing-in-thirty-second-blocks">Pacing the run in 30-second blocks</h2>
<p>Three minutes is six blocks of 30 seconds. At a steady speed every block needs the same correct characters: the speed times five times half a minute. The table is arithmetic from the scoring rule, not user data; its last column is the six blocks added up.</p>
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
<p>Our suggestion: pick the row just above your last result and think in blocks instead of chasing every second. Afterwards split the speed line into six stretches and see which dipped first.</p>

<h2 id="reading-the-graph">Reading the graph and the consistency score</h2>
<ul>
<li><strong>A level speed line</strong> means you held your pace.</li>
<li><strong>A falling line</strong> means you slowed. Tiredness, tension or rushing into mistakes can all do it; the red dots show whether mistakes bunched in the same stretch.</li>
<li><strong>A high consistency score</strong> means steady typing. Use it only to compare your own runs.</li>
</ul>
<p>If the line sinks, the test cannot say why. Dots clustered late point to mistakes; a steady fall with few dots points to pace or fatigue. These are readings, not findings. Our post on <a href="/blog/improve-typing-accuracy">improving typing accuracy</a> goes through what the research says about errors, and <a href="/typing-practice">typing practice</a> builds drills around the keys your run flagged.</p>

<h2 id="choose-a-text-level-for-3-minutes">Choosing text and level for a 3 minute run</h2>
<p>For sentences and words the difficulty menu has five levels, from 1 (Beginner) to 5 (Expert); level 3 (Standard) is the default. Higher levels bring longer words, more punctuation, digits and quotation marks, so the same typist scores lower on a harder level. For a series of runs pick one level and stay on it, because level 4 cannot be compared with level 2. Code uses the level too (levels 1 and 2 give short statements, 3 and 4 add functions and loops, 5 adds more symbols); the number row test has its own text.</p>

<h2 id="challenge-a-friend-over-three-minutes">Send a 3 minute result as a challenge</h2>
<p>After a finished run on any text type, Challenge a friend makes a link holding a short code that rebuilds the same text, text type, length and level, plus your net WPM and accuracy. Your friend types the same text for the same three minutes and sees your score as the target. Nothing you typed is uploaded and they need no account. The number row test and the daily challenge cannot be shared this way.</p>

<h2 id="what-the-study-numbers-mean-here">What the study numbers mean for 3 minutes</h2>
<p>The figures people quote come from Dhakal and colleagues (CHI 2018), where volunteers copied short sentences, not a three-minute passage. Use them as a loose reference, not a target. They are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a> and in <a href="/blog/good-typing-speed">what a good typing speed is</a>.</p>

<h2 id="limits-of-the-3-minute-test">Limits of this test</h2>
<ul>
<li>Three minutes is steadier than one by the arithmetic above, but it is still one run: repeat it on another day before you trust the number.</li>
<li>The home guide lists the <a href="/#limits-of-this-test">limits that hold for every length</a>.</li>
</ul>

<h2 id="3-minute-typing-test-faq">3 minute typing test FAQ</h2>
FAQ_HTML
${sourcesHtml('')}
`,
};

const fiveMinute: DurationPage = {
  name: '5 Minute',
  slug: '5-minute-typing-test',
  seconds: 300,
  meta: {
    title: 'Typing Test 5 Minutes — Free 5 Minute WPM Test With Graph',
    description:
      'Free typing test for 5 minutes: 300 seconds, your WPM and accuracy, and a graph that shows whether your speed holds. No signup.',
  },
  howToName: 'How to Take a 5 Minute Typing Test',
  faqs: [
    {
      question: 'Is there a free typing test for 5 minutes online?',
      answer:
        'Yes. This page opens a free typing test set to 5 minutes. The 300 seconds start on your first keystroke, and you get net WPM, accuracy, a speed graph and a consistency score. No signup, nothing to install.',
    },
    {
      question: 'How do I take a 5 minute typing speed test?',
      answer:
        'Click the text, then type it as shown. Fix a mistake with Backspace or keep going. When the five minutes end the result card appears with your numbers and the graph of your speed. Use the same text type and level each time if you want to compare runs.',
    },
    {
      question: 'How many words should I type in 5 minutes?',
      answer:
        'There is no fixed target; your net WPM times five is the number of words. At 40 WPM that is about 200 words (1,000 correct characters), at 60 about 300 (1,500), at 80 about 400 (2,000). The test builds more text than you can finish.',
    },
    {
      question: 'Is the 5 minute typing test in English?',
      answer:
        'The standard text, words, sentences, quotes and facts are everyday English, and the code option uses code snippets. There is no other language yet.',
    },
    {
      question: 'Can I compare my 5 minute score with a 1 minute score?',
      answer:
        'Not directly. A longer run averages out a fast start and includes any fade, so the two numbers measure slightly different things. Compare 5 minute runs with 5 minute runs.',
    },
    {
      question: 'Does the 5 minute typing test give a certificate?',
      answer:
        'After a run of at least 30 seconds with at least 90% accuracy you can save a certificate picture. It is a keepsake and not an official qualification, because the test runs in your browser and nobody verifies it. For a job, ask the employer which test they accept.',
    },
  ],
  howToSteps: [
    {
      name: 'Settle in',
      text: 'Sit with your wrists in a neutral position. This page opens with 5 minutes already selected.',
    },
    {
      name: 'Start typing',
      text: 'The 300 seconds begin on your first keystroke. Choose a pace you can hold.',
    },
    {
      name: 'Read the five blocks',
      text: 'Look at the graph minute by minute: where did the line hold and where did it slip?',
    },
    {
      name: 'Rest and repeat later',
      text: 'Rest your hands before another long run, and compare only with other 5 minute runs.',
    },
  ],
  previewHtml: `
<h2>5 Minute Typing Test — Free Online Typing Test for 5 Minutes</h2>${byline('2026-12-23', 'December 23, 2026')}
<p>Need a typing test for 5 minutes? This free online typing speed test, in English, times 300 seconds from your first key and gives you net WPM, accuracy, a speed graph and a consistency score. Five minutes is long enough to show whether your pace holds or slips.</p>
<p>Below: how to read your run as five one-minute blocks, a checkpoint table, who uses a test this long, and how to share or rank a 5 minute result.</p>
`,
  bodyHtml: `
<h2 id="how-the-5-minute-test-works">Typing test 5 minutes: free, online and in English</h2>
<p>This page is a plain typing speed test that happens to start on 5 minutes. The 300 seconds begin on your first keystroke; net WPM is correct characters divided by five, divided by five minutes. The text is a running paragraph of everyday English (sentences, words, quotes or facts) or code if you switch the type, and you need no account. If you want digits instead of letters, the <a href="/number-row-typing-test">number row typing test</a> times them separately; it is not a 10-key test. Accuracy and the Backspace rule are the same on every length and are written out in the <a href="/">typing speed test guide</a>.</p>

<h2 id="five-one-minute-blocks">Read the 5 minute typing test as five blocks</h2>
<p>Over five minutes your net WPM is the average of its five one-minute speeds, so you can take a result apart. The numbers below are an invented example, not measured data.</p>
${bars('Five blocks', 'Five minutes at 62, 64, 63, 60 and 57 WPM give a 5 minute score of 61.', [62, 64, 63, 60, 57], ['1', '2', '3', '4', '5'])}
<p>(62 + 64 + 63 + 60 + 57) ÷ 5 = 61.2, shown as 61. The best block is 64 and the last is 57: a drop of 7 across the run. That drop, not the 61, is the finding. It says the pace was fine for three minutes and then faded, which is the thing a five minute test is good at showing and a one minute test cannot.</p>

<h2 id="minute-by-minute-checkpoints">Checkpoints after each minute</h2>
<p>At a steady speed, correct characters grow by the same step each minute: the speed times five. The table is arithmetic from that rule, not user data, and its last column is the finish.</p>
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
<p>Use it after the run, not during it. Find the minute where your speed line first dropped below the row for your speed; that is the minute to investigate. Mistakes also eat time, which is one reason the same typist can score differently on a short and a long test.</p>

<h2 id="who-takes-a-5-minute-typing-test">Who takes a 5 minute typing test, and why</h2>
<p>People use five minutes to see how their speed holds up over a longer run, to practise for sitting a longer typing test, or because a course or class asks for it. Employers and exams that test typing set their own length, text and scoring, so a result here will not match theirs exactly. Our post on <a href="/blog/data-entry-typing-test">data entry typing tests</a> explains how such tests are usually scored and how to prepare, and this page is practice, not a qualification.</p>

<h2 id="pacing-a-five-minute-run">Pacing and preparing</h2>
<p>These are our suggestions, not a tested method.</p>
<ul>
<li><strong>Pick a pace you could hold for the whole time.</strong> If minute one feels like a sprint, minute five will probably be slower.</li>
<li><strong>Do not stop to re-read.</strong> Look slightly ahead of the character you are typing; the text scrolls with you.</li>
<li><strong>Keep corrections short.</strong> A long chain of Backspaces costs more time than one early fix.</li>
<li><strong>Sit well.</strong> A neutral wrist position matters more over five minutes; see <a href="/blog/fix-typing-posture-and-avoid-wrist-pain">posture and wrist pain</a>, and rest afterwards.</li>
</ul>

<h2 id="share-and-rank-a-5-minute-result">Share or rank a 5 minute result</h2>
<p>Five minutes is the longest length that can be sent to a friend: after a finished run on any text type, Challenge a friend makes a link that rebuilds the same text and length with your score as the target. If you are logged in, a run of one minute or longer with at least 95% accuracy is ranked on the <a href="/leaderboard">leaderboard</a>. The number row test and the daily challenge cannot be shared as challenge links.</p>

<h2 id="keeping-5-minute-results-comparable">Keeping 5 minute results comparable</h2>
<p>The list under the keyboard shows your latest speed-test runs, and each result compares with your earlier ones. Those comparisons only mean something when the runs are alike: same length, same text type (standard, words, sentences, quotes, facts, code or mixed) and the same level. A one-off long run also reflects how focused or tired you were that day, so repeat it before you trust the number.</p>

<h2 id="typical-scores-over-five-minutes">Typical scores over five minutes</h2>
<p>The study people quote, Dhakal and colleagues (CHI 2018), used short copied sentences, not five-minute passages, so use it only as a rough reference. The numbers are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a>, and <a href="/blog/good-typing-speed">what a good typing speed is</a> covers how to read them.</p>

<h2 id="limits-of-the-5-minute-test">Limits of this test</h2>
<ul>
<li>The <a href="/#limits-of-this-test">home guide</a> lists the limits that apply to every length.</li>
<li>Employer and exam rules decide what counts for a job; this page does not.</li>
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
  name: '2 Minute',
  slug: '2-minute-typing-test',
  seconds: 120,
  meta: {
    title: '2 Minute Typing Test — Free WPM Check, Two Halves Compared',
    description:
      'Free 2 minute typing test online: net WPM, accuracy and a speed graph that compares your two halves. A typing test of 2 minutes, no signup.',
  },
  howToName: 'How to Take a 2 Minute Typing Test',
  faqs: [
    {
      question: 'How do I take a free typing test for 2 minutes online?',
      answer:
        'Stay on this page, click the English text and start typing. The 120 seconds begin on your first keystroke, the text is a running paragraph that scrolls with you, and the result card shows net WPM, accuracy and the graph. No signup and nothing to install.',
    },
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
        'The test cannot tell you why, but the usual suspects are starting faster than you can hold, a run of mistakes that you then slowed down to fix, or attention drifting. Look at where the speed line bends and whether red mistake dots sit just before the dip. If they do, accuracy is the problem to work on, not stamina.',
    },
    {
      question: 'Do I have to reach the end of the text?',
      answer:
        'No. The test builds more text than anyone can type in two minutes (enough for 300 words a minute), so you will not run out. The timer ends the run, and only what you typed counts.',
    },
    {
      question: 'Can I share a 2 minute result?',
      answer:
        'After a finished run on any text type, Challenge a friend gives a link that rebuilds the same text and the 2 minute length with your score as the target. After at least 30 seconds with 90% accuracy you can also save a certificate picture; it is a keepsake, because the test runs in your browser and nobody verifies it.',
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
<p>Run this free 2 minute typing test online and the clock starts on your first key. Afterwards you get net WPM and accuracy like on every length, plus a speed graph you can cut in half to see how your first minute compares with your second.</p>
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
  name: '10 Minute',
  slug: '10-minute-typing-test',
  seconds: 600,
  meta: {
    title: '10 Minute Typing Test — Free Endurance Check with Speed Graph',
    description:
      'Free 10 minute typing test for endurance: see if you hold your WPM or fade, with a speed graph and a plan for your first long run. No signup.',
  },
  howToName: 'How to Take a 10 Minute Typing Test',
  faqs: [
    {
      question: 'Why does my speed drop in a long typing test?',
      answer:
        'The test cannot tell you which reason applies, but the common ones are starting too fast, tension building in the hands and shoulders, mistakes that pile up and cost time to fix, and attention wandering. Look at the graph: a slow, steady slide points to fatigue or focus, a sudden dip after red mistake dots points to accuracy.',
    },
    {
      question: 'Is 200 or 300 words enough in a 10 minute typing test?',
      answer:
        'Words in ten minutes are your net WPM times ten, so 200 words is 20 WPM, 300 words is 30 WPM, 500 words is 50 WPM and 800 words is 80 WPM. The test builds more text than most people finish, so there is no fixed length to reach: you simply type for the ten minutes.',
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
<p>This free 10 minute typing test (a typing test for 10 minutes, online and in English) times 600 seconds from your first key. A short test shows how fast you can go; this one shows how much of that speed you can keep. You get net WPM, accuracy and a speed graph to read the shape of your run.</p>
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
<p>At a steady speed, correct characters grow by the same step every two minutes. The table is arithmetic from the net WPM rule, not user data; read it after the run, against the speed line at each two-minute mark.</p>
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

<h2 id="a-ten-minute-timer-and-the-text">The timer and the text</h2>
<p>The ten minute timer starts on your first keystroke, not when the page loads, so you can read the opening words first. The text is a running English paragraph that scrolls with you and is built longer than you can finish. If you would rather practise digits, the <a href="/number-row-typing-test">number row test</a> is separate from this one and is not a 10-key test.</p>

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

const fifteenSecond: DurationPage = {
  name: '15 Second',
  slug: '15-second-typing-test',
  seconds: 15,
  meta: {
    title: '15 Second Typing Test — Free Quick WPM Sprint',
    description:
      'Free 15 second typing test: a quick WPM sprint timed from your first key, with net WPM, accuracy and a speed graph. See what each character is worth. No signup.',
  },
  howToName: 'How to Take a 15 Second Typing Test',
  faqs: [
    {
      question: 'How is WPM worked out in a 15 second typing test?',
      answer:
        'The same way as on every length: correct characters divided by five, divided by the minutes. Fifteen seconds is a quarter of a minute, so net WPM is your correct characters times 0.8. Fifty correct characters give 40 WPM, seventy-five give 60.',
    },
    {
      question: 'Why is my 15 second score higher than my 1 minute score?',
      answer:
        'Often it is, and the test cannot prove why. A sprint gives tiredness and a lost place in the text little time to show, and you can hold a fast pace for a few seconds that you could not hold for a minute. Use the 15 second number as your top speed, not your everyday speed.',
    },
    {
      question: 'Is 15 seconds enough to measure my typing speed?',
      answer:
        'Not on its own. In 15 seconds each correct character moves the score by 0.8 WPM, so a single hesitation or one wrong word shifts it a lot. For a number you can quote, use the 1 minute test or longer. Fifteen seconds is good for warm-ups and for practising a burst of speed.',
    },
    {
      question: 'Do 15 second runs count for the leaderboard or a certificate?',
      answer:
        'No to both. Only runs of one minute or longer, with at least 95% accuracy, are sent to the leaderboard, and a certificate needs a speed test of at least 30 seconds with 90% accuracy. A 15 second run is still saved in your list of runs on this device, and you can send it as a challenge link.',
    },
    {
      question: 'Does the graph work on such a short run?',
      answer:
        'Yes. Any run of 5 seconds or more gets a speed graph, and runs under 20 seconds are smoothed over shorter windows (3 seconds instead of 5) so the line still shows its shape. With so few seconds, read the shape loosely.',
    },
  ],
  howToSteps: [
    { name: 'Read the first line', text: 'The page opens with 15 seconds selected. The timer waits for your first key, so read the opening words first.' },
    { name: 'Type one clean burst', text: 'Type as fast as you can while staying accurate. A wrong word costs more in 15 seconds than in a minute.' },
    { name: 'Check your accuracy first', text: 'Look at accuracy before WPM. A fast run full of mistakes is not a sprint to build on.' },
    { name: 'Repeat a few times', text: 'Take three or four runs and look at the middle result; one 15 second score moves too much to trust alone.' },
  ],
  previewHtml: `
<h2>15 Second Typing Test — A Quick Sprint, and What Each Key Is Worth</h2>${byline('2026-12-09', 'December 9, 2026')}
<p>This free 15 second typing test starts on your first key and stops a quarter of a minute later. You get net WPM, accuracy and a speed graph, the same scoring as every length on FreeTyper. It is the shortest test on the site: good for a warm-up or a top-speed burst, too short to be your real typing speed.</p>
<p>Below: what one character is worth in 15 seconds, why sprint scores come out high, how to use short runs as drills, and what a 15 second run does not unlock.</p>
`,
  bodyHtml: `
<h2 id="what-one-character-is-worth">What one character is worth in 15 seconds</h2>
<p>Net WPM is correct characters divided by five, divided by the minutes. Fifteen seconds is 0.25 of a minute, so the rule comes down to <strong>net WPM = correct characters × 0.8</strong>. Every correct character adds 0.8 WPM. The table is that arithmetic, not user data.</p>
<table>
<thead><tr><th>Correct characters in 15 s</th><th>Net WPM</th><th>Same speed over 1 minute</th></tr></thead>
<tbody>
<tr><td>25</td><td>20</td><td>100 characters</td></tr>
<tr><td>50</td><td>40</td><td>200 characters</td></tr>
<tr><td>75</td><td>60</td><td>300 characters</td></tr>
<tr><td>100</td><td>80</td><td>400 characters</td></tr>
<tr><td>125</td><td>100</td><td>500 characters</td></tr>
</tbody>
</table>
<p>So at 60 WPM a whole 15 second run is about 75 characters: roughly one line of text. Pause for one second and you lose a fifteenth of the run.</p>

<h2 id="why-sprint-scores-run-high">Why a sprint score usually comes out higher</h2>
<p>A sprint is not a smaller version of a long test. In 15 seconds there is little time for your pace to fade, for your eyes to lose their place, or for a long, awkward word to turn up. Many people can hold a pace for a few seconds that they could not hold for a minute. We have no study that measures the gap, so treat your 15 second score as your <em>top</em> speed and your 1 minute or longer score as your everyday speed.</p>

<h2 id="accuracy-in-a-short-run">Accuracy weighs more in a short run</h2>
<p>Accuracy is correct characters out of everything typed. In a short run there are few characters, so each mistake moves the percentage further. At 60 WPM you type about 75 characters in 15 seconds; one wrong character left in costs about 1.3 points of accuracy. Over a minute at the same speed it would cost about a third of a point. Backspace takes a character back out of the tally, so fixing a mistake costs time rather than accuracy. The full rule is in the <a href="/">typing speed test guide</a>.</p>

<h2 id="reading-the-graph-of-a-sprint">Reading the graph of a sprint</h2>
<p>Every run of 5 seconds or more gets a speed graph. Runs under 20 seconds are smoothed over shorter windows (a 3 second speed window instead of 5), so a 15 second line keeps its shape instead of flattening into one number. Look for two things: a slow first second or two (normal while your hands find the keys) and a dip with red mistake dots next to it (a mistake that broke your rhythm). With so few seconds, read it loosely.</p>

<h2 id="fifteen-second-drills">Using 15 second runs as drills</h2>
<p>These are our suggestions, not a researched method:</p>
<ul>
<li><strong>Warm-up:</strong> two or three sprints before a longer test, so the long test does not pay for a cold start.</li>
<li><strong>Speed without mess:</strong> aim for a sprint at your top speed with 95% accuracy or better. If accuracy falls below that, slow down a little and try again.</li>
<li><strong>One text type at a time:</strong> switch the text above the passage between words, sentences, quotes, facts, code and a mix, and sprint on the one you find hardest.</li>
<li><strong>Then go long:</strong> follow sprints with a <a href="/1-minute-typing-test">1 minute test</a> to see how much of the speed you keep.</li>
</ul>
<p>For drills built around your own weak keys, use <a href="/typing-practice">typing practice</a>.</p>

<h2 id="what-a-short-run-does-not-unlock">What a 15 second run does not unlock</h2>
<ul>
<li><strong>Leaderboard:</strong> only runs of one minute or longer with at least 95% accuracy are sent to the <a href="/leaderboard">leaderboard</a>, so a sprint is never ranked.</li>
<li><strong>Certificate:</strong> the certificate picture needs a speed test of at least 30 seconds with 90% accuracy. The <a href="/30-second-typing-test">30 second test</a> is the shortest length that gives one.</li>
<li><strong>Challenge links do work:</strong> after a finished run, Challenge a friend makes a link that rebuilds the same text and the 15 second length, with your score as the target. It is a game between friends; the score is not verified.</li>
</ul>

<h2 id="typical-scores">Where a score sits among typists</h2>
<p>The study most typing sites quote, Dhakal and colleagues (CHI 2018), timed people copying short sentences, not 15 second sprints, so it is only a loose reference here. Its figures are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a>, and <a href="/blog/good-typing-speed">what a good typing speed is</a> explains them.</p>

<h2 id="limits-of-the-15-second-test">Limits of this test</h2>
<ul>
<li>One 15 second run moves too much to quote as your speed. Repeat it, or use a longer test.</li>
<li>It shows a burst, not stamina. The <a href="/5-minute-typing-test">5 minute test</a> and the <a href="/10-minute-typing-test">10 minute test</a> show whether a pace holds. Limits for every length are in the <a href="/#limits-of-this-test">home guide</a>.</li>
</ul>

<h2 id="15-second-typing-test-faq">15 second typing test FAQ</h2>
FAQ_HTML
${sourcesHtml('')}
`,
};

const thirtySecond: DurationPage = {
  name: '30 Second',
  slug: '30-second-typing-test',
  seconds: 30,
  meta: {
    title: '30 Second Typing Test — Free Quick Typing Speed Test',
    description:
      'Free 30 second typing test: net WPM, accuracy and a speed graph in half a minute, timed from your first key. The shortest test that earns a certificate. No signup.',
  },
  howToName: 'How to Take a 30 Second Typing Test',
  faqs: [
    {
      question: 'How is WPM worked out in a 30 second typing test?',
      answer:
        'Correct characters divided by five, divided by the minutes, the same rule as every length. Thirty seconds is half a minute, so net WPM is your correct characters times 0.4. A hundred correct characters give 40 WPM, a hundred and fifty give 60.',
    },
    {
      question: 'Is a 30 second typing test accurate?',
      answer:
        'It is steadier than 15 seconds, because each correct character moves the score by 0.4 WPM instead of 0.8, but it is still a short run. A slow start or one stumble shows clearly. For a number to quote, take it a few times or use the 1 minute test.',
    },
    {
      question: 'Can I get a certificate from a 30 second test?',
      answer:
        'Yes. A speed test of at least 30 seconds with 90% accuracy or more can save a certificate picture, and 30 seconds is the shortest length that qualifies. It is a keepsake, not a qualification: the test runs in your browser and nobody verifies it. Number row runs never get one.',
    },
    {
      question: 'Does a 30 second run count for the leaderboard?',
      answer:
        'No. Only runs of one minute or longer, with at least 95% accuracy, are sent to the leaderboard. A 30 second run is still saved in your list of runs on this device, and you can send it as a challenge link.',
    },
    {
      question: 'What should I do between 30 second runs?',
      answer:
        'Our suggestion: look at accuracy first, then at where the speed line dips. If a dip sits next to mistake dots, run the same length again a little slower. If the line is flat and accuracy is high, push the pace on the next run.',
    },
  ],
  howToSteps: [
    { name: 'Get ready', text: 'The page opens with 30 seconds selected. The timer starts on your first key, not when the page loads.' },
    { name: 'Type at a pace you can hold', text: 'Half a minute is short enough to push, long enough that a flat-out start can fade before the end.' },
    { name: 'Read both halves', text: 'On the graph, compare the first 15 seconds with the last 15. A late dip often follows a mistake.' },
    { name: 'Save a clean run', text: 'With 90% accuracy or more you can save a certificate picture or send a challenge link.' },
  ],
  previewHtml: `
<h2>30 Second Typing Test — Half a Minute, Two Halves to Compare</h2>${byline('2026-12-09', 'December 9, 2026')}
<p>Take this free 30 second typing test and the clock starts on your first key. You get net WPM, accuracy and a speed graph, the same scoring as every length on FreeTyper. It is a quick check that is less jumpy than a 15 second sprint, and it is the shortest test that can earn a certificate.</p>
<p>Below: your score worked out by hand, how to read the two halves of the run, how mistakes weigh at this length, and when to move to a longer test.</p>
`,
  bodyHtml: `
<h2 id="your-30-second-score-by-hand">Your 30 second score, worked out by hand</h2>
<p>Net WPM is correct characters divided by five, divided by the minutes. Thirty seconds is 0.5 of a minute, so <strong>net WPM = correct characters × 0.4</strong>. Say you typed 140 correct characters: 140 × 0.4 = <strong>56 WPM</strong>. The table is the same arithmetic for other speeds, not user data.</p>
<table>
<thead><tr><th>Net WPM</th><th>Correct characters in 30 s</th><th>Words (5 characters each)</th></tr></thead>
<tbody>
<tr><td>30</td><td>75</td><td>15</td></tr>
<tr><td>40</td><td>100</td><td>20</td></tr>
<tr><td>50</td><td>125</td><td>25</td></tr>
<tr><td>60</td><td>150</td><td>30</td></tr>
<tr><td>80</td><td>200</td><td>40</td></tr>
</tbody>
</table>

<h2 id="fifteen-thirty-or-sixty">15, 30 or 60 seconds: how much one character moves the score</h2>
<p>The shorter the test, the more each character is worth. That is why short scores jump around from run to run.</p>
<table>
<thead><tr><th>Length</th><th>One correct character adds</th><th>A 1 second pause at 60 WPM costs</th></tr></thead>
<tbody>
<tr><td><a href="/15-second-typing-test">15 seconds</a></td><td>0.8 WPM</td><td>4 WPM</td></tr>
<tr><td>30 seconds</td><td>0.4 WPM</td><td>2 WPM</td></tr>
<tr><td><a href="/1-minute-typing-test">1 minute</a></td><td>0.2 WPM</td><td>1 WPM</td></tr>
</tbody>
</table>
<p>At 60 WPM you type 5 characters a second. Losing one second loses those 5 characters, worth 5 × 0.4 = 2 WPM in a 30 second test. The arithmetic is exact; how often a pause happens depends on you.</p>

<h2 id="read-the-two-halves">Read the two halves of the run</h2>
<p>Every run of 5 seconds or more gets a speed graph, smoothed over 5 second windows at this length. Put the first 15 seconds next to the last 15:</p>
<ul>
<li><strong>Level:</strong> you picked a pace you could hold. Try a little faster next time.</li>
<li><strong>Rising:</strong> a slow start. Read the first line before your first key; the timer waits for you.</li>
<li><strong>Falling, with red dots before the drop:</strong> a mistake broke the rhythm. Slow down slightly and aim for fewer errors.</li>
</ul>
<p>These readings are our suggestions; the graph shows what happened, not why.</p>

<h2 id="mistakes-at-thirty-seconds">How much a mistake weighs at 30 seconds</h2>
<p>Accuracy is correct characters out of everything typed. At 60 WPM you type about 150 characters in 30 seconds, so one wrong character left in costs about two thirds of a point of accuracy: twice as much as in a 1 minute test, half as much as in 15 seconds. Backspace removes the character you step back over, so fixing a mistake costs time, not accuracy. The <a href="/">typing speed test guide</a> has the full rule.</p>

<h2 id="certificate-and-challenge">Certificate and challenge links</h2>
<p>After a speed test of at least 30 seconds with 90% accuracy or more, you can save a certificate picture. Thirty seconds is the shortest length that qualifies. It is a keepsake, not a qualification: the test runs in your browser and nobody checks the result. After any finished run, Challenge a friend makes a link that rebuilds the same text and the 30 second length, with your score as the target. Runs shorter than one minute are not sent to the <a href="/leaderboard">leaderboard</a>.</p>

<h2 id="when-to-move-to-longer">When to move to a longer test</h2>
<p>Thirty seconds is fine for a daily check or a quick round between other work. If you want a number to quote, to compare with friends or to put on a form, use the <a href="/1-minute-typing-test">1 minute test</a> or the <a href="/3-minute-typing-test">3 minute test</a>: more characters, so each one moves the score less. To train the keys that slow you down, use <a href="/typing-practice">typing practice</a>.</p>

<h2 id="typical-scores">Where a score sits among typists</h2>
<p>The study most typing sites quote, Dhakal and colleagues (CHI 2018), timed people copying short sentences, so it is only a loose reference for a 30 second run. Its figures are on the <a href="/1-minute-typing-test#typical-scores">1 minute test page</a>, and <a href="/blog/good-typing-speed">what a good typing speed is</a> explains them.</p>

<h2 id="limits-of-the-30-second-test">Limits of this test</h2>
<ul>
<li>Thirty seconds is still short: repeat it before you trust the number.</li>
<li>It shows a short effort, not stamina. Limits for every length are in the <a href="/#limits-of-this-test">home guide</a>.</li>
</ul>

<h2 id="30-second-typing-test-faq">30 second typing test FAQ</h2>
FAQ_HTML
${sourcesHtml('')}
`,
};

const withFaq = (page: DurationPage): DurationPage => ({
  ...page,
  bodyHtml: page.bodyHtml.replace(
    'FAQ_HTML',
    page.faqs.map((f) => `<h3>${f.question}</h3>\n<p>${f.answer}</p>`).join('\n'),
  ),
});

export const durationPages: DurationPage[] = [fifteenSecond, thirtySecond, oneMinute, twoMinute, threeMinute, fiveMinute, tenMinute].map(withFaq);

export type DurationSeconds = 15 | 30 | 60 | 120 | 180 | 300 | 600;

export function getDurationPage(seconds: DurationSeconds): DurationPage {
  return durationPages.find((p) => p.seconds === seconds) as DurationPage;
}
