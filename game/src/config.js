// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends
// on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 600 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Mara, the lighthouse keeper: walks the floor, reads by silhouette in her red coat. */
export const MARA = {
  width: 44,
  height: 118,
  walkSpeed: 260,
  startX: 180,
};

/** The lamp's puzzle states, in the order the story solves them. */
export const LAMP = {
  /** Seconds the match-strike glow lasts before the lamp catches and the win shows. */
  lightDelay: 1.4,
};

/** Colours: a storm night outside, warm brass and lamplight inside. */
export const PALETTE = {
  nightSky: '#101827',
  seaDark: '#0c1a2b',
  wallLampRoom: '#3a2f28',
  wallLampRoomDark: '#2b2320',
  wallCottage: '#4a3626',
  wallCottageDark: '#38281c',
  floorWood: '#5d4128',
  floorWoodDark: '#4a331f',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  glassGlow: '#ffd977',
  lensGlass: '#bcd6e8',
  maraCoat: '#b3322c',
  maraCoatDark: '#7e211d',
  maraHair: '#2e1c12',
  maraSkin: '#e8b98a',
  tomCoat: '#3f5a44',
  tomSkin: '#d9a878',
  tomHair: '#cfc8bd',
  dialogueBg: 'rgba(12, 14, 20, 0.88)',
  dialogueBorder: '#c9a227',
  textWarm: '#f2e6c9',
  textDim: '#b8ab8d',
  inventoryBg: 'rgba(12, 14, 20, 0.82)',
  inventoryBorder: '#8a6d1f',
  hotspotHint: '#ffd977',
};
