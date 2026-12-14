// Cheap checks that catch the automated form spam seen since December 2026: submissions sent a moment after the
// page loads, with names and messages like "iQEEKjXGYlVMyDPIGs". They run on the server, before any email goes out.

// The fastest a person can fill in and send a form after the page loads. Bots that script the page are much faster.
export const MIN_FILL_MS = 2000;

/** True when the elapsed time stamped by the browser is missing, unreadable or too short to be a person. */
export function sentTooFast(elapsed: string | undefined): boolean {
  if (!elapsed) return true;
  const ms = Number(elapsed);
  return !Number.isFinite(ms) || ms < MIN_FILL_MS;
}

// A long run of letters with several capitals inside it, like "skJrUySlRQlNdyjXS". Real names such as "McDonald" or
// "DeShawn" have one or two inner capitals, and words in all capitals are left alone.
function isRandomWord(word: string): boolean {
  if (word.length < 10 || !/^[A-Za-z]+$/.test(word)) return false;
  const inner = word.slice(1);
  const upper = inner.replace(/[^A-Z]/g, '').length;
  const lower = inner.replace(/[^a-z]/g, '').length;
  return upper >= 3 && lower >= 3;
}

/** True when a name holds a randomly generated word. */
export function nameLooksRandom(name: string): boolean {
  return name.trim().split(/\s+/).some(isRandomWord);
}

/** True when a whole message is one randomly generated word. Longer messages are never judged this way. */
export function messageLooksRandom(message: string | undefined): boolean {
  if (!message) return false;
  const trimmed = message.trim();
  return !/\s/.test(trimmed) && isRandomWord(trimmed);
}
