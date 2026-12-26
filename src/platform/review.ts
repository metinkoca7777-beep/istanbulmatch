import { Capacitor, registerPlugin } from '@capacitor/core';
import { freshReviewState, noteAsk, noteWin, reviewDue, type ReviewState } from './reviewPolicy';

// Google Play In-App Review. The native side is InAppReviewPlugin.java (Play Core review library).
// Google's rules: no "do you like the game?" question before it, and no reward for rating.

interface InAppReviewPlugin { requestReview(): Promise<void> }
const InAppReview = registerPlugin<InAppReviewPlugin>('InAppReview');
const native = Capacitor.isNativePlatform();
const KEY = 'istanbul-match-review';

let state: ReviewState = freshReviewState();
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

/**
 * Call when a level is won; returns whether this win is a good moment to ask for a rating.
 * `levelsCleared` counts stops already cleared, so players from older versions are not made to wait.
 */
export function noteLevelWon(stars: number, levelsCleared: number){
  noteWin(state); state.wins = Math.max(state.wins, levelsCleared); persist();
  return native && Capacitor.isPluginAvailable('InAppReview') && reviewDue(state, stars, Date.now());
}

/** Shows Google Play's rating sheet (Play decides whether it really appears). Never throws. */
export async function askForReview(){
  noteAsk(state, Date.now()); persist();
  try { await InAppReview.requestReview(); } catch (e) {}
}
