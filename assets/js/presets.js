// The look that belongs to each style: colour and font. Picking a style restores it.
// Each layout chooses compact text or display digits for the version.
const PRESETS = Object.fromEntries(
  `
Penumbra | Violet | lexend
Phone | Violet | google-sans-flex
Cold forge | Graphite | barlow
Moonrise | Violet | lexend
Spotlight | Ink | lexend
Singularity | Ember | exo-2
Optical glass | Magenta | play
Equinox | Violet | google-sans-flex
Obsidian | Red | rubik
Polar night | Mint | lexend
Lightbox | Magenta | exo-2
After dark | Rose | lexend
Phone orbit | Sunset | exo-2
Carbon | Graphite | ibm-plex-sans
Monolith | Violet | google-sans-flex
Event horizon | Purple | exo-2
Signal | Red | exo-2
Stardust | Rose | exo-2
Echo | Indigo | play
Meridian | Coral | poppins
Reflection | Violet | space-grotesk
Silverline | Violet | play
Zenith | Sunset | exo-2
Northstar | Mint | poppins
List | Violet | google-sans-flex
Highlight cards | Violet | google-sans-flex
Highlight pills | Violet | google-sans-flex
Phone and highlights | Violet | lexend
Terminal | Ember | recursive-linear
Tiles | Violet | lexend
Launch log | Sky | lexend
Transmission | Aqua | lexend
All devices | Violet | lexend
Showroom | Violet | lexend
Device atlas | Violet | lexend
Device index | Violet | google-sans-flex
Orbit | Sky | play
Halo | Purple | comfortaa
Horizon | Sunset | lexend
Eclipse | Coral | exo-2
Comet | Aqua | exo-2
Black hole | Ember | play
Retro sun | Sunset | poppins
Aurora | Mint | exo-2
Planets | Sky | nunito
Rocket | Ember | rubik
Poster | Ember | oswald
Split | Azure | rubik
First light | Sunset | lexend
Spiral galaxy | Rose | exo-2
Liquid alloy | Violet | play
Supernova | Ember | exo-2
Starlanes | Aqua | play
Deep field | Ocean | ibm-plex-sans
Titanium | Graphite | space-grotesk
Silver disc | Ink | google-sans
Platinum | Ink | google-sans
Spectrum | Magenta | exo-2
Ripple | Purple | nunito
Studio glow | Mint | poppins
Stage lights | Red | barlow
Record | Sky | space-grotesk
Blueprint | Azure | ibm-plex-sans
Comet core | Aqua | exo-2
Prism core | Violet | poppins
Disc core | Ink | google-sans
Moon core | Indigo | exo-2
Ring core | Sky | play
Galaxy slash | Rose | poppins
Lava slash | Red | exo-2
Polar slash | Mint | google-sans
Nebula slash | Ember | exo-2
Gravity slash | Ember | play
Alloy slash | Violet | exo-2
Summit slash | Indigo | google-sans
Polar mark | Mint | exo-2
Galaxy mark | Rose | exo-2
Lava mark | Red | rubik
Nebula phone | Ember | poppins
Comet phone | Aqua | exo-2
Saturn phone | Sky | lexend
Alloy phone | Violet | exo-2
`
    .trim()
    .split('\n')
    .map((line) => {
      const [style, color, font] = line.split(' | ');
      return [style, { color, font }];
    }),
);
