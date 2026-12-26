// When to ask for a Google Play rating. Pure logic (no DOM, no SDK) so it can be unit-tested.
// Principle: only right after a good win (2+ stars), never mid-level, never next to an interstitial,
// and rarely. Google Play also caps how often its dialog really appears, and never tells us whether it did.

export const REVIEW_RULES = {
  /** Levels won (lifetime) before the first ask. */
  minWins: 3,
  /** Only after a win with at least this many stars. */
  minStars: 2,
  /** The first asks come this many days apart… */
  earlyAsks: 3,
  earlyGapDays: 3,
  /** …then at most once every this many days. */
  laterGapDays: 30,
} as const;

export interface ReviewState {
  /** Levels won, lifetime (counted from this version on). */
  wins: number;
  asks: number;
  lastAskAt: number;
}

export const freshReviewState = (): ReviewState => ({ wins: 0, asks: 0, lastAskAt: 0 });

const DAY = 86_400_000;

/** Call on every win. */
export function noteWin(s: ReviewState){ s.wins++; }

/** Is this win a good moment to ask? (Does not change state.) */
export function reviewDue(s: ReviewState, stars: number, now: number){
  if (stars < REVIEW_RULES.minStars || s.wins < REVIEW_RULES.minWins) return false;
  const gap = (s.asks < REVIEW_RULES.earlyAsks ? REVIEW_RULES.earlyGapDays : REVIEW_RULES.laterGapDays) * DAY;
  return now - s.lastAskAt >= gap;
}

export function noteAsk(s: ReviewState, now: number){ s.asks++; s.lastAskAt = now; }
