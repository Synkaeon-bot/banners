// The look that belongs to each style: colour, font and, where the style can vary it, the lettering of the version.
// Picking a style restores it. number: glass, color, silver, thin, or speed (the digits in the shape of the logo).
const PRESETS = Object.fromEntries(
  `
Penumbra | Coral | exo-2 | color
Phone | Purple | google-sans-flex | color
Cold forge | Graphite | big-shoulders-text | speed
Moonrise | Indigo | comfortaa | thin
Spotlight | Ink | google-sans | silver
Singularity | Ember | exo-2 | silver
Optical glass | Magenta | play | speed
Equinox | Grape | reem-kufi | thin
Obsidian | Red | big-shoulders-text | speed
Polar night | Mint | google-sans | thin
Lightbox | Magenta | exo-2 | speed
After dark | Rose | poppins | silver
Phone orbit | Sunset | exo-2 | color
Carbon | Graphite | ibm-plex-sans | silver
Monolith | Red | rubik | color
Event horizon | Purple | exo-2 | color
Signal | Red | exo-2 | speed
Stardust | Rose | exo-2 | speed
Echo | Indigo | play | speed
Meridian | Coral | poppins | color
Reflection | Grape | poppins | thin
Silverline | Violet | play | speed
Zenith | Sunset | exo-2 | speed
Northstar | Mint | poppins | color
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
Orbit | Sky | play | silver
Shape galaxy | Rose | rubik
Halo | Purple | comfortaa
Solar system | Sky | rubik
Warp | Aqua | exo-2
Horizon | Sunset | reem-kufi | thin
Constellation | Ocean | google-sans
Eclipse | Coral | exo-2 | speed
Moon phases | Indigo | comfortaa
Comet | Aqua | exo-2 | speed
Black hole | Ember | play | thin
Shape grid | Magenta | poppins
Retro sun | Sunset | aclonica
Pulse | Magenta | comfortaa
Aurora | Mint | exo-2 | speed
Planets | Sky | nunito
Rocket | Ember | rubik
Blocks | Indigo | poppins
Poster | Ember | oswald | thin
Glitch | Magenta | play
Dots | Ink | google-sans
Big number | Red | google-sans-flex
Split | Azure | rubik
Type wall | Yellow | big-shoulders-text
Buttons | Violet | nunito
Ticket | Gold | zilla-slab
First light | Sunset | poppins | thin
Spiral galaxy | Rose | exo-2 | speed
Liquid alloy | Violet | play | speed
Supernova | Ember | exo-2 | silver
Binary suns | Purple | google-sans
Starlanes | Aqua | play | speed
Deep field | Ocean | ibm-plex-sans | speed
Titanium | Graphite | big-shoulders-text | silver
Silver disc | Ink | google-sans | silver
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
Studio glow | Mint | poppins | color
Stage lights | Grape | exo-2 | color
Record | Ink | play | silver
Blueprint | Azure | ibm-plex-sans | color
`
    .trim()
    .split('\n')
    .map((line) => {
      const [style, color, font, number = ''] = line.split(' | ');
      return [style, { color, font, number }];
    }),
);
