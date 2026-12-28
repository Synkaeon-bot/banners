// The look that belongs to each style: colour, font and, where the style can vary it, the lettering of the version.
// Picking a style restores it. number: glass, color, silver, thin, or speed (the digits in the shape of the logo).
const PRESETS = Object.fromEntries(
  `
Penumbra | Coral | exo-2 | glass
Phone | Purple | google-sans-flex | color
Cold forge | Graphite | big-shoulders-text | speed
Moonrise | Indigo | comfortaa | thin
Spotlight | Ink | space-grotesk | silver
Singularity | Ember | exo-2 | glass
Optical glass | Magenta | play | speed
Equinox | Grape | reem-kufi | thin
Obsidian | Red | big-shoulders-text | speed
Polar night | Mint | space-grotesk | thin
Lightbox | Magenta | exo-2 | speed
After dark | Rose | space-grotesk | thin
Phone orbit | Sunset | exo-2 | color
Carbon | Graphite | ibm-plex-sans | silver
Monolith | Red | space-grotesk | color
Event horizon | Purple | exo-2 | color
Signal | Red | exo-2 | speed
Stardust | Rose | exo-2 | speed
Echo | Indigo | play | speed
Meridian | Coral | reem-kufi | thin
Reflection | Grape | reem-kufi | thin
Silverline | Violet | play | speed
Zenith | Sunset | exo-2 | speed
Northstar | Mint | space-grotesk | color
List | Sunset | google-sans-flex
Highlight cards | Rose | google-sans-flex
Highlight pills | Mint | nunito
Phone and highlights | Purple | google-sans-flex
Terminal | Ember | recursive-linear
Tiles | Magenta | rubik
Launch log | Sky | ibm-plex-sans
Transmission | Aqua | play
All devices | Sunset | google-sans-flex
Showroom | Grape | space-grotesk
Device atlas | Rose | exo-2
Device index | Indigo | ibm-plex-sans
Orbit | Sky | exo-2 | speed
Shape galaxy | Rose | rubik
Halo | Purple | comfortaa
Solar system | Sky | rubik
Warp | Aqua | exo-2
Horizon | Sunset | reem-kufi | thin
Constellation | Ocean | space-grotesk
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
Dots | Ink | space-grotesk
Big number | Red | google-sans-flex
Split | Azure | rubik
Type wall | Yellow | big-shoulders-text
Buttons | Violet | nunito
Ticket | Gold | zilla-slab
First light | Sunset | comfortaa
Spiral galaxy | Rose | exo-2
Liquid alloy | Violet | play
Supernova | Ember | exo-2 | thin
Binary suns | Purple | space-grotesk
Starlanes | Aqua | play | speed
Deep field | Ocean | ibm-plex-sans | speed
Titanium | Graphite | big-shoulders-text | silver
Silver disc | Ink | space-grotesk | glass
Chrome wave | Violet | play
Machined | Graphite | ibm-plex-sans
Platinum | Ink | space-grotesk
Spectrum | Magenta | exo-2
Crossfade | Magenta | rubik
Ripple | Purple | nunito
Kaleidoscope | Violet | poppins
Wavelength | Mint | comfortaa
Confetti | Rose | nunito
Switchboard | Azure | rubik
Pinwheel | Sunset | poppins
Terraces | Indigo | comfortaa
Studio glow | Mint | space-grotesk | silver
Stage lights | Grape | exo-2 | color
Record | Ink | play | thin
Blueprint | Azure | ibm-plex-sans | speed
`
    .trim()
    .split('\n')
    .map((line) => {
      const [style, color, font, number = ''] = line.split(' | ');
      return [style, { color, font, number }];
    }),
);
