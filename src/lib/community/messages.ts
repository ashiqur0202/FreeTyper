/** What the page says for each error code the community routes can send (see statusFor in http.ts). Plain sentences, no jargon. */

export const FALLBACK_MESSAGE = 'Something went wrong. Try again.';

const MESSAGES: Record<string, string> = {
  bad_input: 'That did not look right. Check it and try again.',
  bad_json: 'That did not look right. Check it and try again.',
  empty: 'Write at least two characters.',
  too_long: 'That is too long. Posts are up to 500 characters, replies up to 300.',
  too_large: 'That is too long to send.',
  bad_topic: 'Pick a topic for your post.',
  link_not_allowed: 'Links are not allowed until your account is 7 days old.',
  signed_out: 'Log in with Google to do that.',
  bad_origin: 'Please reload the page and try again.',
  not_your_score: 'You can only attach your own run.',
  own_post: 'You cannot report your own post.',
  not_eligible_to_report: 'Reporting needs an account at least 24 hours old with one finished speed test.',
  not_found: 'That post is no longer there.',
  duplicate: 'You already posted this. Say something new.',
  already_reported: 'You already reported this.',
  rate_limited: 'You are doing that too fast. Try again in a minute.',
  posting_paused: 'Posting is paused for a while because several of your posts were hidden by reports.',
  accounts_unavailable: 'The community is not available right now.',
  community_unavailable: 'The community is not available right now.',
};

export const messageFor = (code: string): string => MESSAGES[code] ?? FALLBACK_MESSAGE;
