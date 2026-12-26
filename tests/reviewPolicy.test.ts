import { describe, expect, it } from 'vitest';
import { REVIEW_RULES, freshReviewState, noteAsk, noteWin, reviewDue } from '../src/platform/reviewPolicy';

const T0 = Date.UTC(2026, 11, 26, 10, 0, 0);
const days = (n: number) => n*86_400_000;
const winner = (wins: number) => { const s = freshReviewState(); for (let i = 0; i < wins; i++) noteWin(s); return s; };

describe('rating request', () => {
  it('waits for a few wins first', () => {
    expect(reviewDue(winner(REVIEW_RULES.minWins - 1), 3, T0)).toBe(false);
    expect(reviewDue(winner(REVIEW_RULES.minWins), 3, T0)).toBe(true);
  });
  it('only follows a good win', () => {
    const s = winner(REVIEW_RULES.minWins);
    expect(reviewDue(s, REVIEW_RULES.minStars - 1, T0)).toBe(false);
    expect(reviewDue(s, REVIEW_RULES.minStars, T0)).toBe(true);
  });
  it('asks a few times days apart, then rarely', () => {
    const s = winner(REVIEW_RULES.minWins);
    let now = T0;
    for (let i = 0; i < REVIEW_RULES.earlyAsks; i++){
      expect(reviewDue(s, 3, now)).toBe(true);
      noteAsk(s, now);
      expect(reviewDue(s, 3, now + days(REVIEW_RULES.earlyGapDays) - 1)).toBe(false);
      now += days(REVIEW_RULES.earlyGapDays);
    }
    expect(reviewDue(s, 3, now)).toBe(false);
    expect(reviewDue(s, 3, now - days(REVIEW_RULES.earlyGapDays) + days(REVIEW_RULES.laterGapDays))).toBe(true);
  });
});
