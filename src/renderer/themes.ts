// Themes apply by overwriting CSS variables on document.documentElement.
// The base palette lives in styles.css; everything here just overrides those
// vars when a non-default theme is active. Panels are kept semi-translucent
// for themes that include a background effect (digital-rain), so the canvas
// shows through the cards subtly.

export type ThemeId = 'default' | 'digital-rain' | 'constellation' | 'icy-camo' | 'for-the-girls' | 'city-view' | 'geocities';

export type Theme = {
  id: ThemeId;
  name: string;
  // Maps directly to CSS variables under :root. Any keys you set here override
  // styles.css; anything you omit falls through to the original value.
  vars: Record<string, string>;
  // Which full-window canvas App.tsx mounts behind everything, if any.
  backdrop?: 'rain' | 'stars' | 'camo' | 'sunset' | 'city' | 'geocities';
  // The header's CT logo as a 1990s AIM buddy icon (assets/logoCT-buddy.png)
  // instead of the plain mark.
  buddyLogo?: boolean;
};

// Constellations leads: it's the default for fresh installs, the fallback for
// unknown ids, and first in the Settings picker. The id 'default' is kept on
// CT Gold for compatibility — configs that saved it long ago still resolve.
export const THEMES: Theme[] = [
  {
    id: 'constellation',
    name: 'Constellations',
    backdrop: 'stars',
    vars: {
      '--bg': '#0a1020',   // matches the starfield gradient's horizon end
      '--panel': 'rgba(10, 16, 30, 0.72)',
      '--panel-2': 'rgba(14, 22, 40, 0.78)',
      '--border': 'rgba(140, 170, 255, 0.20)',
      '--text': '#ffffff',
      '--text-subtle': 'rgba(255, 255, 255, 0.62)',
      // No --ct-gold override: the accent stays the true CT brand gold from
      // styles.css. (A paler "starlight" gold was tried and read as washed out.)
    },
  },
  {
    id: 'default',
    name: 'CT Gold',
    // Dark black base (John's call — the sky-navy fallback read as blue);
    // everything else stays on styles.css defaults.
    vars: { '--bg': '#000000' },
  },
  {
    id: 'digital-rain',
    name: 'Digital Rain',
    backdrop: 'rain',
    vars: {
      '--bg': '#000000',
      '--panel': 'rgba(0, 16, 4, 0.72)',
      '--panel-2': 'rgba(0, 26, 8, 0.78)',
      '--border': 'rgba(0, 255, 70, 0.22)',
      '--text': '#ffffff',
      '--text-subtle': 'rgba(255, 255, 255, 0.6)',
      // Wherever the CT Gold theme uses gold (tab pill, accents), digital
      // rain swaps in THE rain's own phosphor green — the same rgb(0,255,70)
      // MatrixRain paints, so the UI accent and the falling code match.
      '--ct-gold': '#00ff46',
    },
  },
  {
    id: 'icy-camo',
    name: 'Icy Blue Camo',
    backdrop: 'camo',
    vars: {
      '--bg': '#0e141c',
      '--panel': 'rgba(18, 26, 38, 0.84)',
      '--panel-2': 'rgba(26, 36, 50, 0.86)',
      '--border': 'rgba(164, 184, 205, 0.26)',
      '--text': '#eef2f7',
      '--text-subtle': 'rgba(198, 211, 226, 0.66)',
      // Accent role (the CT Gold slot): the swatch's icy highlight blue.
      '--ct-gold': '#a9c9ec',
    },
  },
  {
    id: 'for-the-girls',
    name: 'For the Girls',
    backdrop: 'sunset',
    vars: {
      // The wash's sand bottom under the plum veil — NOT a plum. iOS paints
      // the home-indicator strip with this color over the backdrop, so it
      // must equal the canvas's bottom edge (see backdrop-blend.ts).
      '--bg': '#7f625d',
      '--panel': 'rgba(46, 28, 50, 0.82)',
      '--panel-2': 'rgba(58, 36, 62, 0.84)',
      '--border': 'rgba(244, 190, 216, 0.32)',
      '--text': '#fdf3f8',
      '--text-subtle': 'rgba(250, 224, 238, 0.68)',
      // Accent role (the CT Gold slot): the sunset's cloud pink.
      '--ct-gold': '#f7a8cd',
    },
  },
  {
    id: 'city-view',
    name: 'City View',
    backdrop: 'city',
    vars: {
      // The starfield's horizon, because the starfield stands in whenever
      // there's no photo to show; the photo's bottom fades into it too (see
      // CityBackdrop.tsx), so iOS's home-indicator strip matches either way.
      '--bg': '#0a1020',
      // Lighter than the other themes' panels so more of the photo shows.
      '--panel': 'rgba(10, 16, 30, 0.62)',
      '--panel-2': 'rgba(14, 22, 40, 0.70)',
      '--border': 'rgba(255, 255, 255, 0.16)',
      '--text': '#ffffff',
      '--text-subtle': 'rgba(255, 255, 255, 0.66)',
    },
  },
  {
    // somersaudio.com's own look, a 1998 GeoCities page: a black,
    // purple-tinted starfield tile, white Times, teal underlined links, and
    // square panels edged in teal with the stars dimmed under them. The
    // starfield and the type are in styles.css (search "GeoCities").
    id: 'geocities',
    name: 'GeoCities',
    backdrop: 'geocities',
    buddyLogo: true,
    vars: {
      '--bg': '#000000',   // the star tile's own black
      '--panel': 'rgba(0, 0, 0, 0.6)',
      '--panel-2': 'rgba(0, 0, 0, 0.78)',
      '--border': '#008b8b',
      '--text': '#ffffff',
      '--text-subtle': '#c8c8dc',
      // The site's teal (#008080), a hair lighter so it reads on black.
      '--ct-gold': '#008b8b',
      '--radius': '0px',
    },
  },
];

// City View looks its photos up through the web API, so only the web app
// offers it.
export function themeAvailable(t: Theme): boolean {
  return t.backdrop !== 'city' || !!window.api.cityPhoto;
}

export function findTheme(id: string): Theme {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

// Apply (or clear) a theme's CSS-var overrides on :root.
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  // Wipe any previously-applied overrides so themes don't leak into each other.
  const prevList = root.getAttribute('data-theme-vars');
  if (prevList) {
    for (const key of prevList.split(',')) root.style.removeProperty(key);
  }
  const keys = Object.keys(theme.vars);
  for (const key of keys) root.style.setProperty(key, theme.vars[key]);
  root.setAttribute('data-theme', theme.id);
  root.setAttribute('data-theme-vars', keys.join(','));
  // The page's BASE layer — what shows past the backdrop during overscroll
  // and in any strip iOS composes beyond the document — must be the theme's
  // own color: pure black under the digital rain, the sky's horizon under
  // the stars. (index.html pre-paints a static color; this corrects it the
  // moment the theme applies.)
  const base = theme.vars['--bg'] || '#0a1020';
  root.style.backgroundColor = base;
  document.body.style.backgroundColor = base;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', base);
}
