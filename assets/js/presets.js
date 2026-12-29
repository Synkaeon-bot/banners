// The look that belongs to each style: colour and font. Picking a style restores it.
// The version always stands in the digits of the logo.
const PRESETS = Object.fromEntries(
  `
Penumbra | Coral | exo-2
Phone | Purple | google-sans-flex
Cold forge | Graphite | big-shoulders-text
Moonrise | Indigo | comfortaa
Spotlight | Ink | google-sans
Singularity | Ember | exo-2
Optical glass | Magenta | play
Equinox | Grape | reem-kufi
Obsidian | Red | big-shoulders-text
Polar night | Mint | google-sans
Lightbox | Magenta | exo-2
After dark | Rose | poppins
Phone orbit | Sunset | exo-2
Carbon | Graphite | ibm-plex-sans
Monolith | Red | rubik
Event horizon | Purple | exo-2
Signal | Red | exo-2
Stardust | Rose | exo-2
Echo | Indigo | play
Meridian | Coral | poppins
Reflection | Grape | poppins
Silverline | Violet | play
Zenith | Sunset | exo-2
Northstar | Mint | poppins
List | Sunset | google-sans-flex
Highlight cards | Rose | google-sans-flex
Highlight pills | Mint | nunito
Phone and highlights | Purple | google-sans-flex
Terminal | Ember | recursive-linear
Tiles | Magenta | rubik
Launch log | Sky | ibm-plex-sans
Transmission | Aqua | play
All devices | Sunset | google-sans-flex
Showroom | Grape | google-sans
Device atlas | Rose | exo-2
Device index | Indigo | ibm-plex-sans
Orbit | Sky | play
Shape galaxy | Rose | rubik
Halo | Purple | comfortaa
Solar system | Sky | rubik
Warp | Aqua | exo-2
Horizon | Sunset | reem-kufi
Constellation | Ocean | google-sans
Eclipse | Coral | exo-2
Moon phases | Indigo | comfortaa
Comet | Aqua | exo-2
Black hole | Ember | play
Shape grid | Magenta | poppins
Retro sun | Sunset | aclonica
Pulse | Magenta | comfortaa
Aurora | Mint | exo-2
Planets | Sky | nunito
Rocket | Ember | rubik
Blocks | Indigo | poppins
Poster | Ember | oswald
Split | Azure | rubik
Ticket | Gold | zilla-slab
First light | Sunset | poppins
Spiral galaxy | Rose | exo-2
Liquid alloy | Violet | play
Supernova | Ember | exo-2
Binary suns | Purple | google-sans
Starlanes | Aqua | play
Deep field | Ocean | ibm-plex-sans
Titanium | Graphite | big-shoulders-text
Silver disc | Ink | google-sans
Chrome wave | Violet | play
Machined | Graphite | ibm-plex-sans
Platinum | Ink | google-sans
Spectrum | Magenta | exo-2
Crossfade | Magenta | rubik
Ripple | Purple | nunito
Kaleidoscope | Violet | poppins
Wavelength | Mint | comfortaa
Confetti | Rose | nunito
Switchboard | Azure | rubik
Pinwheel | Sunset | poppins
Terraces | Indigo | comfortaa
Studio glow | Mint | poppins
Stage lights | Grape | exo-2
Record | Ink | play
Blueprint | Azure | ibm-plex-sans
`
    .trim()
    .split('\n')
    .map((line) => {
      const [style, color, font] = line.split(' | ');
      return [style, { color, font }];
    }),
);
