// The dialogue bar and every line the game speaks. Lines are data, never
// drawn anywhere else: the world asks for a line by name and this module
// hands it back, so the story stays in one place.

/** The objective, shown at the top of the screen in both scenes. */
export const OBJECTIVE = 'Relight the great lamp before the Kestrel reaches the rocks.';

export const INTRO_LINE =
  "Mara: The lamp is dark, and the Kestrel comes at midnight. Oil, a wick, a match — in that order, like my mother taught me.";

/** Every line the lamp room answers with, keyed by what the player did. */
export const LINES = {
  lampDry:
    'Mara: The great lamp stands dark. Its reservoir is dry, and the wick sits low in its cradle.',
  lampDryHint:
    'Mara: The reservoir is dry as bone. The oil can is on the shelf — pour it in first.',
  lampOiled:
    'Mara: The reservoir gurgles full. But the wick sits low — the crank wheel will raise it.',
  lampOiledWickUp:
    'Mara: Oil in, wick up. One match, and the light comes home.',
  lampLit:
    'Mara: There she is. There she is!',
  oilTaken:
    'Mara: The oil can — heavy, and sloshing. Taken.',
  oilAlready:
    'Mara: The shelf is bare now. The can is in my satchel.',
  oilOnCrank:
    'Mara: The crank is brass, not thirsty. It wants a hand, not oil.',
  oilOnWindow:
    'Mara: Oil on the glass would only blind us. The lamp drinks it, not the window.',
  matchesOnDryLamp:
    'Mara: No — the wick is dry as bone. It needs oil first, or the match is wasted.',
  matchesOnOiledLamp:
    'Mara: The wick is still low. Raise it with the crank, or the flame will drown.',
  matchesOnCrank:
    'Mara: A match will not turn brass. The crank wants a hand.',
  crankRaised:
    'Mara: The wheel turns, the wick rises — black and thirsty, ready for a flame.',
  crankAlready:
    'Mara: The wick is as high as it goes. It waits for the match.',
  crankBeforeOil:
    'Mara: I could raise the wick now, but a dry wick burns to nothing. Oil first.',
  windowNear:
    "Mara: Through the rain — the Kestrel's lights, closer than they were. Midnight is coming.",
  windowAfter:
    "Mara: The Kestrel turns away from the rocks, her horn rolling across the water. She saw us.",
  stairsDown:
    'Mara: Down the winding stair, two steps at a time. The cottage smells of peat smoke.',
  stairsUp:
    'Mara: Up the winding stair. The lamp room waits, cold and dark.',
  drawerFirst:
    'Mara: Inside the drawer — a tin of matches, dry as a bone. Taken.',
  drawerEmpty:
    'Mara: Empty now, but for a bent spoon and a button that was never mine.',
  fireplace:
    'Mara: The peat fire hums. Tom has kept it going since before I was born, I think.',
  rug:
    'Mara: The rug is older than the lighthouse. It has heard every storm since 1911.',
  useNothing:
    'Mara: Nothing in my satchel answers that.',
  walkOnly:
    'Mara: Just floorboards and draughts down here.',
};

/** Old Tom, the retired keeper by the fire. He remembers what you have done:
// the line he gives depends on the lamp's state, so talking to him twice
// is never the same conversation. */
export function tomLine(state) {
  if (state.lampLit) {
    return "Tom: She saw it. The Kestrel turned. You did it, girl — Gull Rock keeps its watch.";
  }
  if (state.wickRaised) {
    return "Tom: The wick's up. One match, Mara. One match and the light comes home.";
  }
  if (state.lampOiled) {
    return "Tom: Oil's in. Now raise the wick, or the flame will drown in its own supper.";
  }
  if (state.hasMatches) {
    return "Tom: Matches in hand, girl — and the oil too. Pour it slow, raise the wick, and strike it true the first time.";
  }
  if (state.hasOil) {
    return "Tom: You've got the oil. Mind you pour it slow — the reservoir's older than you are.";
  }
  if (state.tomTalks === 0) {
    return "Tom: Oil's up in the lamp room, girl — the can's on the shelf where you left it. And mind the wick. A drowned wick won't catch.";
  }
  return "Tom: The can's on the shelf, girl. Lamp room. Where you always leave it.";
}

/** The win panel, shown once the lamp catches. */
export const WIN_TITLE = 'THE LIGHT IS BACK';
export const WIN_LINE =
  'The beam sweeps out across the black water, and the Kestrel turns away from the rocks. Gull Rock keeps its watch — tonight, and every night after.';
export const WIN_HINT = 'Click anywhere to play again.';
