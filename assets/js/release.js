// Shared art direction for release sheets. Every export owns its gradients and scene.
const sheets = {
  List: ['perigee', 'ledger'],
  'Highlight cards': ['quasar', 'cards'],
  'Highlight pills': ['polar', 'pills'],
  'Phone and highlights': ['stage', 'handset'],
  Terminal: ['relay', 'console'],
  Tiles: ['prism', 'tiles'],
  'Launch log': ['saturn', 'index'],
  Transmission: ['drift', 'wave'],
  'All devices': ['perigee', 'lineup'],
  Showroom: ['equinox', 'showroom'],
  'Device atlas': ['quasar', 'atlas'],
  'Device index': ['fold', 'directory'],
};
const rosterNames = Object.keys(sheets).slice(-4);
GROUPS.Phone.push(...rosterNames.slice(1));
GROUPS.Highlights.push('Launch log', 'Transmission');
filters.Devices = rosterNames;
filters.Featured.splice(
  2,
  0,
  'List',
  'All devices',
  'Highlight cards',
  'Phone and highlights',
  'Device atlas',
  'Launch log',
);
for (const [name, [key, style]] of Object.entries(sheets)) {
  EDITIONS[name] = [key, 'stage'];
  LAYOUT[name] = (S) =>
    rosterNames.includes(name) ? deviceSheet(S, key, style) : highlightSheet(S, key, style);
}
// Preserve the individual vector motifs and type treatments. Match the surrounding
// light to a photographic plate and leave the original geometry fully scalable.
const plates = {
  'First light': 'perigee',
  'Spiral galaxy': 'quasar',
  'Liquid alloy': 'alloy',
  Supernova: 'plume',
  'Binary suns': 'limb',
  Starlanes: 'drift',
  'Deep field': 'relay',
  Titanium: 'fold',
  'Silver disc': 'foundry',
  'Chrome wave': 'alloy',
  Machined: 'fold',
  Platinum: 'vault',
  Spectrum: 'glass',
  Crossfade: 'glass',
  Ripple: 'stage',
  Kaleidoscope: 'prism',
  Wavelength: 'polar',
  Confetti: 'quasar',
  Switchboard: 'fold',
  Pinwheel: 'foundry',
  Terraces: 'alpine',
  'Studio glow': 'polar',
  'Stage lights': 'equinox',
  Record: 'foundry',
  Blueprint: 'relay',
  Orbit: 'saturn',
  'Shape galaxy': 'quasar',
  'Solar system': 'saturn',
  Horizon: 'perigee',
  Constellation: 'relay',
  Eclipse: 'limb',
  'Moon phases': 'perigee',
  Comet: 'drift',
  'Black hole': 'accretion',
  Planets: 'saturn',
  Rocket: 'relay',
  'Retro sun': 'alpine',
  Halo: 'stage',
  Warp: 'drift',
  Pulse: 'glass',
  Aurora: 'polar',
  Poster: 'plume',
  Split: 'glass',
  Blocks: 'fold',
  'Shape grid': 'prism',
  Ticket: 'alpine',
};
const fullBleed = {
  Orbit: 'trace',
  'Black hole': 'editorial',
  Comet: 'glass',
  Horizon: 'center',
  Eclipse: 'forge',
  'Studio glow': 'catalog',
  'Stage lights': 'stage',
  Record: 'editorial',
  Blueprint: 'prism',
  Supernova: 'editorial',
  Starlanes: 'prism',
  'Deep field': 'forge',
  'Silver disc': 'glass',
  Titanium: 'monument',
  Poster: 'center',
  Aurora: 'trace',
};
for (const [name, key] of Object.entries(plates)) {
  const draw = LAYOUT[name],
    layout = fullBleed[name];
  if (layout) {
    EDITIONS[name] = [key, layout];
    LAYOUT[name] = (S) => signature(S, key, layout, product.includes(name));
  } else if (!['First light', 'Spiral galaxy', 'Liquid alloy'].includes(name)) {
    LAYOUT[name] = (S) => {
      const { w, h, R, wide } = S;
      // a calm ground in the colours of the style: a photo behind flat shapes makes them look like clip art
      let defs = '';
      const spot = (x, y, r, c, o) => {
        const [def, ref] = gradient([[0, c, o], [0.5, c, o * 0.36], [1, c, 0]], true);
        defs += def;
        return circ(x, y, r, ref);
      };
      const big = Math.max(w, h),
        art =
          box(0, 0, w, h, 0, R.light ? R.p[95] : R.p[4]) +
          spot(w * (wide ? 0.78 : 0.5), h * 0.45, big * 0.52, R.light ? R.p[80] : R.p[30], 0.95) +
          spot(w * 0.98, h * 1.02, big * 0.42, R.light ? R.t[80] : R.t[30], 0.75) +
          spot(0, h * 0.02, big * 0.36, R.light ? R.p[87] : R.p[20], 0.9);
      return defs + art + draw({ ...S, plate: true });
    };
  }
}
