// The day/night cycle: a day runs DAY_LENGTH seconds, then the night
// resolves (economy.resolveNight), the report shows, and NEXT DAY starts a
// new dawn (farms pay, trees and bushes regrow). Survive 5 nights to win.
import { DAY_LENGTH, DAYS_TO_WIN } from './config.js';
import { applyDawn, hasLost, hasWon, resolveNight, scoreOf } from './economy.js';

export { DAY_LENGTH, DAYS_TO_WIN, scoreOf };

/** Advance the clock by `dt` seconds; returns 'night' when the day ends. */
export function stepDay(state, dt) {
  if (state.phase !== 'play') return null;
  state.dayTime += dt;
  if (state.dayTime >= DAY_LENGTH) {
    startNight(state);
    return 'night';
  }
  return null;
}

/** Close the day: run the night economy and open the report screen. */
export function startNight(state) {
  state.phase = 'night';
  state.nightReport = resolveNight(state);
  state.score = scoreOf(state);
  if (hasLost(state)) {
    state.phase = 'over';
    state.over = { win: false, reason: 'Every colonist has left the settlement.' };
  } else if (hasWon(state)) {
    state.phase = 'over';
    state.over = { win: true, reason: `The colony survived all ${DAYS_TO_WIN} days!` };
  }
}

/** NEXT DAY: dawn breaks, farms pay, the settlement gets a fresh day. */
export function nextDay(state) {
  if (state.phase !== 'night') return;
  const farmFood = applyDawn(state);
  state.day += 1;
  state.dayTime = 0;
  state.phase = 'play';
  state.nightReport = null;
  state.message = farmFood > 0
    ? `Dawn of day ${state.day}. Farms grew +${farmFood} food.`
    : `Dawn of day ${state.day}. Assign jobs before dark!`;
}
