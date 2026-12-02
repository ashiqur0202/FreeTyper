/**
 * Guide content for /typing-lessons.
 *
 * Describes the course as coded in `courseData.ts` (stages, lessons, pass
 * marks), `lessonText.ts` (how each attempt's text is built),
 * `courseProgress.ts` (unlocking and migration) and `TypingLessons.tsx`.
 * If the lesson list, pass marks or unlock rule change, update this file in
 * the same commit.
 *
 * The FAQ list is the single source for the visible FAQ and the FAQPage JSON-LD.
 *
 * Also describes Smart lessons as coded in `smartEngine.ts` and `SmartLessons.tsx` (the page shows both modes through `LessonsHub.tsx`).
 * If a number in the Smart lessons section changes in `smartEngine.ts`, change it here in the same commit.
 *
 * Last real edit: 2026-12-02 (SEO pass: new section and FAQs using the search phrases people type, shorter description, main keywords kept; earlier edit 2026-11-27) (optional account: wording about where progress is stored; earlier edit 2026-11-24) (Smart lessons added beside the course)
 */

export const meta = {
  title: 'Free Typing Lessons for Beginners & Adults — Learn to Type Free',
  description:
    'Free online typing lessons for beginners and adults: learn to type with 34 lessons from the home row to symbols, a live keyboard and a 95% pass mark. No signup.',
};

export const faqs: { question: string; answer: string }[] = [
  {
    question: 'How do I learn touch typing?',
    answer:
      'Rest your fingers on the home row, keep your eyes on the text instead of the keys, and let each finger reach only for its own keys. Start with lesson 1 and move on only when you pass a lesson with at least 95 percent accuracy. Short daily sessions work better than rare long ones.',
  },
  {
    question: 'Are these typing lessons really free?',
    answer:
      'Yes. All 34 lessons are free to use with no account and no email address. Your progress is stored in your own browser; if you choose to log in with Google, it is also saved to your account so it follows you to other devices.',
  },
  {
    question: 'How long does it take to learn touch typing?',
    answer:
      'It depends mostly on how often you practice, so no honest page can promise a number of days. A better measure than the calendar is accuracy: when you can pass a lesson at 95 percent or higher without looking at the keys, you are ready for the next one.',
  },
  {
    question: 'Where should my fingers go on the keyboard?',
    answer:
      'On the home row: A, S, D and F on the left, J, K, L and the semicolon on the right, with both thumbs on the space bar. The raised bumps on F and J help you find it by touch. Lesson 1 starts there, and the keyboard guide shows the finger for every key.',
  },
  {
    question: 'Do I have to do the lessons in order?',
    answer:
      'Yes. Only lesson 1 is open at the start. Passing a lesson, or choosing to move on after three misses, opens the next one. Any lesson you have already opened can be repeated whenever you like.',
  },
  {
    question: 'What accuracy do I need to pass a lesson?',
    answer:
      'You need 95 percent accuracy to pass a lesson, and 98 percent in the accuracy challenge (lesson 32). If you miss, the same lesson starts again with new text. After three misses a button lets you move on anyway, so you are never stuck.',
  },
  {
    question: 'Why is the text different every time?',
    answer:
      'Each attempt is built from real words, sentences or short drills that use only the keys you have unlocked so far. A retry therefore shows new text, and you cannot pass by memorising a passage.',
  },
  {
    question: 'What happened to my progress from the old seven lessons?',
    answer:
      'If you finished lessons in the earlier seven-lesson version, those finished lessons are carried over to the matching part of the new course. For example, finishing the old home row lesson marks lessons 1 to 5 as done. Nothing you passed is lost.',
  },
  {
    question: 'Do typing lessons make you faster?',
    answer:
      'They help most with accuracy and habits. In a study of 168,000 online typists, those who reported formal training were on average about 5 WPM faster than those who did not, and left slightly fewer errors uncorrected. The gap was modest, so treat lessons as the foundation and add regular practice on top.',
  },
  {
    question: 'Can I use the typing lessons on my phone?',
    answer:
      'The lessons are designed for a physical keyboard. Touch-screen typing is a different skill, so the lessons will not teach it.',
  },
  {
    question: 'Is my lesson progress saved?',
    answer:
      'Yes, in your browser on this device. Which lessons you have passed or skipped, and your latest five lesson results, are kept in local storage. Clearing your site data erases them, and a different browser or device starts from the first lesson.',
  },
  {
    question: 'Where can I learn typing free online?',
    answer:
      'Right here. The course of 34 free typing lessons and the adaptive Smart lessons run in your browser with no account and no download, so you can learn typing free from the first key. Start with lesson 1 or the Smart lessons tab.',
  },
  {
    question: 'Is there a free typing tutor for beginners?',
    answer:
      'These lessons work as one. A live keyboard shows which key comes next, each lesson uses only keys you have already met, and you move on with 95% accuracy. It is a program, not a person, so there is no teacher to ask.',
  },
  {
    question: 'Are there free typing lessons for adults?',
    answer:
      'Yes. These typing lessons for adults, and for anyone starting from scratch, follow one path: the home row first, then the other rows, Shift and punctuation, then numbers and symbols. The 95% pass mark is there to build accuracy before speed; that is our design choice, not a measured result.',
  },
  {
    question: 'Is this a typing class or a typing tutorial?',
    answer:
      'A tutorial: self-paced lessons you open when you like, with no teacher, timetable or sign-up. If you need a live typing class with a teacher, this is not a replacement; if you want to learn at your own pace for free, it is built for that.',
  },
];

const faqHtml = faqs
  .map((f) => `<h3>${f.question}</h3>\n<p>${f.answer}</p>`)
  .join('\n');

export const previewHtml = `
<h2>Free Typing Lessons — Learn Touch Typing Step by Step</h2>
<p class="article-byline">
  <span>By <a href="/about#author"><strong>Ashiqur Rahman</strong></a></span>
  <span>Last updated <time datetime="2026-12-02">December 2, 2026</time></span>
  <span>~7 min read</span>
</p>
<p>These free typing lessons are a course of 34 short lessons in six stages. You begin with two keys on the home row, add the rest of the home row, then the top and bottom rows, then Shift and punctuation, then numbers and symbols, and finish with speed and accuracy practice. A live keyboard above the text shows which key comes next, and your progress is saved in your browser without an account. If you are looking for typing for beginners, a free typing tutor or a typing tutorial you can start today, this is a self-paced course: you can learn to type free from lesson 1, with no teacher and no signup.</p>
<p>Below you will find what each stage covers, exactly how the lessons unlock and what the pass mark is, how to tell when you are ready to move on, and what the course does not do.</p>
`;

export const bodyHtml = `
<h2 id="what-the-course-covers">What the typing course covers</h2>
<table>
<thead><tr><th>Stage</th><th>Lessons</th><th>What you practise</th></tr></thead>
<tbody>
<tr><td>Home row</td><td>1–5</td><td>F J, D K, S L, A and the semicolon, then G H. Key-pair drills first, then real words.</td></tr>
<tr><td>Top row</td><td>6–10</td><td>E I, R U, T Y, O P, W Q, a pair at a time.</td></tr>
<tr><td>Bottom row</td><td>11–16</td><td>V M, C and the comma, X and the full stop, Z and the slash, B N, then every letter together.</td></tr>
<tr><td>Shift and punctuation</td><td>17–22</td><td>Capitals with each Shift key, capitals and full stops, the apostrophe, question and exclamation marks, then quotes, colon, semicolon and hyphen.</td></tr>
<tr><td>Numbers and symbols</td><td>23–28</td><td>The number row in two halves, mixed numbers (dates, times, prices, phone numbers), then ! @ # $ %, ^ &amp; * ( ) and brackets and operators.</td></tr>
<tr><td>Speed and accuracy</td><td>29–34</td><td>Common words, sentences, a short passage, an accuracy challenge, speed practice and a final passage.</td></tr>
</tbody>
</table>
<p>Every lesson shows the keys it introduces and a short note on which finger moves where. The order is our own design and follows the finger map in the <a href="/keyboard-guide">keyboard guide</a>. It is not a proven method.</p>

<h2 id="smart-lessons">Smart lessons: a path that adapts to you</h2>
<p>The lessons page has two modes, chosen with the two tabs at the top of the lessons box: <strong>Smart lessons</strong> and the <strong>Course</strong> of 34 fixed lessons described below. Your choice is remembered in this browser. A first-time visitor lands on Smart lessons; someone who has already passed course lessons lands on the Course.</p>
<ul>
<li><strong>No fixed list.</strong> You start with one key (F), and every key after it is earned. Every round is 12 words of new text (6 words for the first three keys) built from the keys that are open. While five or fewer keys are open, the next two keys in the order are previewed: they make up about a third of the letters so the text is not all one letter, they do not count toward unlocking, and they stop once six keys are open. With few keys open many of the words are made-up letter groups; as more keys open, more of them are real words from a word bank of about 1,200 common English words.</li>
<li><strong>Keys unlock by skill.</strong> The keys open from easy to hard, one at a time, in this order: F J D A S L (the home row), E, K G H (the rest of the home row), then I R U T N O C M W, and last the far and rare keys B Y P V X Q Z. Each key gets a score from 0 to 1, where accuracy counts most and speed less (speed is judged against your own median time per key, not a fixed number). The next key unlocks when each open key has been typed enough times (5 presses for the first keys, up to 8 for the last) and the average score of your open keys is high enough (about 0.67 early, up to 0.77 late), with no single key more than 0.10 below the bar (about 0.50 early, up to 0.60 late). Easy keys ask for less and the far keys for more. Locked keys show a padlock in the key row. The same open keys are used by the adaptive tab on the <a href="/typing-practice">practice page</a>, so a key you open in one place is open in the other.</li>
<li><strong>Weak keys come up more often.</strong> A new key gets the most weight until it has been typed 6 times, then keys with low scores come up more often than strong ones. The line above the text lists the keys it is practicing now, a new key is highlighted, and a short note says which finger types the key to work on and how to reach it.</li>
<li><strong>Difficulty goes up or down after every round.</strong> It runs from 1 to 10. It goes up one step after a round of 95% accuracy or better at a decent speed, goes down one step under 88%, and otherwise stays. Higher steps mean longer words, then capitals (from step 5), then commas and full stops (from step 6). Beginner texts stop at step 4 and Intermediate at step 7, so a typist who does well on a few keys gets longer words, not capitals and commas, until they reach the next level. A fast but sloppy round does not raise it.</li>
<li><strong>Levels.</strong> Beginner is 1 to 11 open keys, Intermediate is 12 to 19 and Advanced is 20 to 26 (the far and rare keys). Intermediate and Advanced show a padlock until you reach them. The names and cut-offs are our own labels, not a standard.</li>
<li><strong>Daily goal.</strong> The ring at the top of the Smart lessons box counts today's practice minutes (all modes, the same minutes as the right sidebar) toward a fixed goal of 30 minutes. A finished round counts as practice time and keeps your streak.</li>
</ul>
<p>The rules above are starting values we chose and have not tested on learners, so treat the path as a suggestion and use the Course if you prefer a fixed order. Smart lessons covers letters, capitals, commas and full stops only; digits and symbols are in Course stages 4 and 5. The per-key counts that drive the path are stored in this browser under one key and never uploaded.</p>

<h2 id="how-the-lessons-work">How the Course lessons work</h2>
<ul>
<li><strong>New text every attempt.</strong> The text is built when you start the lesson, from real words, sentences or short drills. It only ever uses keys you have unlocked, so you are never asked for a key you have not met. The words come from a built-in list of about 900 common English words.</li>
<li><strong>A pass mark.</strong> You pass a lesson with 95% accuracy or better. The accuracy challenge (lesson 32) needs 98%.</li>
<li><strong>If you miss it,</strong> the same lesson starts again with new text and a message tells you your score. After three misses a "move on anyway" button appears, so a hard lesson never blocks you.</li>
<li><strong>If you pass,</strong> the next lesson loads straight away so you can keep typing.</li>
<li><strong>Locked in order.</strong> Only lesson 1 is open at the start. Passing or skipping a lesson opens the next. Open lessons can be repeated at any time from the stage chips and the numbered steps in the lessons box, but not while a run is in progress.</li>
<li><strong>Signs on the numbered steps.</strong> A tick means passed, a skip icon means you moved on anyway, and a padlock means locked.</li>
<li><strong>A live keyboard.</strong> The next key pulses (you can switch that off in Settings), the key you press flashes green when right and red when wrong, and keys outside the current lesson are dimmed. When a capital or a shifted symbol is next, the key and the Shift key on the opposite hand are both highlighted.</li>
<li><strong>Same scoring as the speed test.</strong> WPM counts five characters as a word, accuracy is correct characters out of characters typed, and Backspace removes the character you step back over. The <a href="/">typing speed test guide</a> explains this in full.</li>
<li><strong>Your last five lesson runs</strong> are listed under the keyboard as rows, newest first, each marked passed or not yet. Click a row to open its result card with a short coach note; for runs of 5 seconds or longer it includes a graph of your speed, a consistency score and the keys or letter pairs that went wrong, as described in the <a href="/">typing speed test guide</a>. Every attempt also counts as a session in your <a href="/typing-progress">progress</a>.
</ul>

<h2 id="how-to-learn-touch-typing-with-these-lessons">How to learn touch typing with this course</h2>
<p>This is the routine we suggest. It is our recommended approach, not a guarantee.</p>
<ol>
<li><strong>Set your hands first.</strong> Fingers on the home row (A S D F and J K L ;), thumbs on the space bar. The <a href="/keyboard-guide">keyboard guide</a> shows the position with two drawn hands.</li>
<li><strong>Look at the text, not the keys.</strong> The live keyboard is there so you do not need to look down.</li>
<li><strong>Go slowly enough to pass.</strong> If you keep missing the pass mark, slow down until the lesson feels clean. Speed is the result of control, not the other way round.</li>
<li><strong>Do a little every day.</strong> Ten minutes daily is easier to keep up than an hour once a week.</li>
<li><strong>Use "move on anyway" sparingly.</strong> It is there so you do not get stuck, but a skipped lesson is one you have not mastered. Come back to it later.</li>
<li><strong>Finish with practice.</strong> After the course, switch to <a href="/typing-practice">typing practice</a> for more text and take a <a href="/">typing speed test</a> to see where you stand.</li>
</ol>

<h2 id="when-each-finger-gets-its-keys">When does each finger learn its keys?</h2>
<p>The course adds keys in pairs, one for each hand, so both hands learn together. This table shows the lesson in which each finger meets each key, taken from the lesson list in the course. What the home row is, why F and J have bumps and which finger owns every key are covered once, in the <a href="/keyboard-guide">keyboard guide</a>.</p>
<table>
<thead><tr><th>Finger</th><th>Home row</th><th>Top row</th><th>Bottom row</th><th>Number row</th></tr></thead>
<tbody>
<tr><td>Left little</td><td>A (lesson 4)</td><td>Q (10)</td><td>Z (14)</td><td>1 (23)</td></tr>
<tr><td>Left ring</td><td>S (3)</td><td>W (10)</td><td>X (13)</td><td>2 (23)</td></tr>
<tr><td>Left middle</td><td>D (2)</td><td>E (6)</td><td>C (12)</td><td>3 (23)</td></tr>
<tr><td>Left index</td><td>F (1), G (5)</td><td>R (7), T (8)</td><td>V (11), B (15)</td><td>4, 5 (23)</td></tr>
<tr><td>Right index</td><td>J (1), H (5)</td><td>U (7), Y (8)</td><td>M (11), N (15)</td><td>6, 7 (24)</td></tr>
<tr><td>Right middle</td><td>K (2)</td><td>I (6)</td><td>comma (12)</td><td>8 (24)</td></tr>
<tr><td>Right ring</td><td>L (3)</td><td>O (9)</td><td>full stop (13)</td><td>9 (24)</td></tr>
<tr><td>Right little</td><td>semicolon (4)</td><td>P (9)</td><td>slash (14)</td><td>0 (24)</td></tr>
</tbody>
</table>
<p>Both thumbs use the space bar. Capitals come in lessons 17 and 18, one for each Shift key: press the Shift key on the opposite side from the key you are typing. The <a href="/keyboard-guide">keyboard guide</a> has the complete finger map on a laptop keyboard, where you can tap a finger to see all of its keys.</p>

<h2 id="what-lessons-do-for-your-speed">What do typing lessons actually do for your speed?</h2>
<p>Less than most lesson pages claim, and it is worth knowing. In <a href="https://userinterfaces.aalto.fi/136Mkeystrokes/" rel="noopener" target="_blank">a study of 168,000 online typists</a> (Dhakal, Feit, Kristensson and Oulasvirta, CHI 2018), people who reported formal typing training were on average about 5 WPM faster than people who did not, and they left slightly fewer errors uncorrected. The effect was modest and the training was self-reported, so it does not prove that lessons cause speed.</p>
<p>The same study found that how long a key is held down differs by only about 20 ms between fast and slow typists, while the average gap between keystrokes is about 120 ms for fast typists and over 480 ms for slow ones. The authors point out that this implies most speed gains come from elsewhere, which fits what typists describe: fast typists are ahead of their fingers, reading the next word while typing the current one. Lessons support that by making finger positions automatic, so your attention is free to look ahead.</p>

<h2 id="typing-for-beginners">Typing for beginners: free typing lessons online you can start today</h2>
<p>If you searched for typing lessons free, free typing lessons online or a free typing tutor, this page is the course itself, not a list of links to other sites. You can learn typing free, starting from the first key: there is no account to create and nothing to download, and your place is saved in your browser so you can stop and come back.</p>
<p>Typing for beginners works best in short sessions. Each lesson is short, and the course asks for 95% accuracy before it moves you on, so you build the habit before the speed. Adults who never learned to touch type, and anyone coming back after years of two-finger typing, follow the same path as a first-time typist: the home row first, then the rows above and below, then Shift, punctuation and numbers.</p>
<h3>A typing tutorial, not a typing class</h3>
<p>This is a self-paced typing tutorial, not a live typing class: there is no teacher, no timetable and no sign-up. That is also why it works as free typing training, and as typing classes free of charge that you can fit around your day. If you want a person in the room, this is not that; if you want to learn touch typing free at your own pace, begin with lesson 1 or the Smart lessons tab.</p>
<h3>What to do after the lessons</h3>
<p>When the course feels easy, <a href="/typing-practice">free typing practice</a> keeps the habit going with quotes, facts and code, and the <a href="/1-minute-typing-test">1 minute typing test</a> shows where your speed stands.</p>

<h2 id="limits-of-the-course">Limits of the course</h2>
<ul>
<li>It teaches the QWERTY layout and English text only.</li>
<li>The order and the 95% pass mark are our own design, not a proven method.</li>
<li>Text is built from a fixed list of about 900 words and a small set of sentences and passages, so you will meet familiar words and sentences.</li>
<li>It assumes a standard keyboard with Shift keys on both sides. Other layouts may place symbols differently.</li>
<li>It is for a physical keyboard, not a phone.</li>
</ul>

<h2 id="your-progress-and-privacy">Your progress and privacy</h2>
<p>Your Smart lessons progress (how often and how accurately you typed each key) and, for the Course, which lessons you have passed or skipped and your latest five lesson results, are stored in your browser's local storage on this device. You do not need an account, and your typing is never uploaded. If you choose to log in with Google, your progress numbers (including Smart lessons and which course lessons you passed) are also saved to your account. Without an account, clearing your site data resets the course to lesson 1. Visits to the site are measured with Google Analytics, along with anonymous usage counts such as that a lesson was attempted and whether it was passed; the <a href="/privacy">privacy policy</a> has the details.</p>

<h2 id="typing-lessons-faq">Typing lessons FAQ</h2>
${faqHtml}

<h2 id="sources-and-method">Sources and method</h2>
<ul class="article-sources">
<li>Stages, lessons, pass marks, text generation and unlocking: how the course on this page works, as described above.</li>
<li>Training and speed figures: Dhakal, Feit, Kristensson and Oulasvirta, <a href="https://userinterfaces.aalto.fi/136Mkeystrokes/" rel="noopener" target="_blank">Observations on Typing from 136 Million Keystrokes</a>, CHI 2018.</li>
<li>Finger map and home row: the standard touch-typing layout. The 95% pass mark, the lesson order and the practice routine are FreeTyper's own design and suggestions.</li>
</ul>
<p class="article-note">Written and maintained by <a href="/about#author">Ashiqur Rahman</a>. If a lesson behaves differently from what is described here, <a href="/contact">tell me</a> and I will fix the page or the lesson.</p>
`;

export const howToSteps: { name: string; text: string }[] = [
  {
    name: 'Place your fingers on the home row',
    text: 'Rest your left fingers on A, S, D and F and your right fingers on J, K, L and the semicolon, with both thumbs on the space bar.',
  },
  {
    name: 'Start with lesson 1',
    text: 'Open the first lesson, F and J, and type the text while watching the text, not the keys. The live keyboard highlights the next key.',
  },
  {
    name: 'Pass each lesson with 95 percent accuracy',
    text: 'Read your accuracy after each attempt. If it is below the pass mark, the lesson restarts with new text; after three misses you can choose to move on anyway.',
  },
  {
    name: 'Work through the six stages in order',
    text: 'Passing a lesson opens the next. Move from the home row to the top row, bottom row, Shift and punctuation, numbers and symbols, and finally speed and accuracy.',
  },
  {
    name: 'Continue with practice',
    text: 'After the course, use typing practice for more text and take a typing speed test to measure your progress.',
  },
];
