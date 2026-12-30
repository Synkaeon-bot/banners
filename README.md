# Synkaeon banners

https://synkaeon-bot.github.io/banners/

Makes release banners for the Synkaeon ROM in the browser. Pick a device, a style, a colour and a size, then save the picture. Nothing is uploaded.

Devices, versions, phone pictures and highlights come live from [Synkaeon/OTA](https://github.com/Synkaeon/OTA):

- `builds/<codename>.json`: name, version, date, maintainer
- `changelogs/<codename>.txt`: the lines under `Highlights:`. The part before a colon or a comma becomes the title. `Notes:` are not used
- `images/<codename>.webp`: the phone

New devices are discovered from the OTA file list. The browser reuses that list for up to two minutes and tries jsDelivr if the GitHub tree is unavailable. A missing changelog keeps the build usable. Only bullets inside Highlights are imported.

## Devices without a build

- `assets/data/planned.json` lists the planned devices with name, chip, screen (inches), refresh rate, battery (mAh) and year. They appear under **Planned**, with "Coming soon" and these details in place of highlights. To add one, add a line. As soon as `Synkaeon/OTA` has a build for the codename, that data is used instead.
- **Another device** searches `assets/data/catalog.json`: more than 700 devices, made from the LineageOS wiki, crDroid and Evolution X. Format: name, chip, screen, refresh rate, battery, year, picture in the LineageOS wiki, other projects with a picture (`e` Evolution X, `c` crDroid), and the codename there if it is written differently.
- Pictures are looked for in this order: `assets/images/devices`, `Synkaeon/OTA`, Evolution X, crDroid, LineageOS. `assets/data/photos.json` lists the files in `assets/images/devices` and their colours (`<codename>-<colour>.webp`).
- **Use my own picture** takes any picture. A plain background is cut away in the browser; nothing is uploaded.

The phone pictures are product pictures of the makers and belong to them.

## Choosing a design

The picker and Shuffle offer 39 selected designs. All 90 renderer names remain available for existing links and saved projects. Penumbra opens with a matching device on the lunar landscape. Use **Show the phone** to hide it. Use **Browse** beside Background to pick one of 24 scenes. Select a chrome or monochrome logo finish. Each style has a look of its own in `presets.js`: colour and font. Launch banners use the model name as the headline. Scene and highlight layouts keep the version in one editable line, including suffixes such as "Beta 3". The graphic layouts retain display digits on some narrow canvases. Picking a style restores it and clears earlier changes to that style; one Undo brings them back, and **Reset** returns to it at any time. The monochrome paths in `mono.js` come from the Synkaeon Android drawable assets. **Phone** shows all layouts with a phone, **No phone** the others. Camera-ready images are matched by codename. Changing the device name manually or selecting an entry without a matching photo leaves the scene clear or uses the Synkaeon mark.

Sapphire replaces the vinyl artwork and keeps the original `style=record` link. The twelve landscape posters are composed in `scenery.js`. The space and metal backgrounds are WebP files in `assets/images/backgrounds`. The wordmark, version, tag and device remain independent SVG elements. Select the arrow beside Save PNG for SVG or for a long-press PNG preview.

The five featured Highlights designs accept up to 12 entries. Devices includes All devices, Showroom and Device atlas. Each uses the published OTA lineup. All titles on a banner have one size, and so have all descriptions. When many long entries do not fit, the descriptions go first, then titles are shortened. Check the preview before publishing.

## Signature and publishing

The Gallery lets you compare two designs and revisit recent picks and favourites stored on this device. The workspace follows the system theme until you choose light or dark. The banner theme is independent. On small screens, collapse the settings panel to enlarge the preview.

The eight Signature layouts in collection.js use the [official website](https://github.com/Synkaeon/Synkaeon.github.io/tree/d46b911) as their reference. Silk uses its folded wallpaper. Control shows illustrative interface concepts from the site, separate from actual product photos. Lexend is bundled with its OFL licence.

Use Export to save a static image, an editable project, an animated banner or a release kit. Animated SVG respects reduced motion in compatible viewers. WebM records in real time on supported browsers with a 1920 px maximum edge. Keep the tab visible during recording. The release kit packages selected sizes and an editable caption. Check the device link before printing a QR poster. QR codes use Kazuhiko Arase's MIT-licensed generator in qr.js.

## Editing on the banner

- Click an element to select it: logo, text, version, phone, highlight, shape, shade, background. Drag it, pull a corner to resize it, use the round grip above it to turn it. It catches on the middle of the banner; hold Alt to move freely.
- The panel on the right changes text, colour, size, angle and opacity, and duplicates, hides, removes or moves to the front or back. **Layers** lists everything, also what is hidden.
- **Add** offers text, own pictures, all logos, shapes, symbols, the phone and labels.
- Keys: arrows move (Shift for larger steps), Delete removes, Ctrl+D duplicates, Ctrl+Z undoes, Esc ends the selection.
- Text that comes from the release details is changed there, so it fits itself and holds for all styles. All other changes belong to the style and size in which they were made.
- **Save project** in the menu beside Save PNG writes a file with everything, **Open project** brings it back. A link carries no manual changes.

The editor and release banners share 31 [Google Material Symbols Rounded](https://github.com/google/material-design-icons/tree/master/symbols/web) from the 24px set. The original paths are embedded in `assets/js/data.js` under the existing editor keys and scaled from Google's 960-unit view box. See the [Apache 2.0 licence](assets/Material-Symbols-LICENSE.txt). No icon requests are made when rendering or exporting.

How it works: `kit.js` and its relatives mark logos, texts, phones and highlights with `data-edit`. `edit.js` finds the rest in the finished drawing, wraps each element into `<g data-key>` and applies the changes, in the preview and in the saved file alike. A new style is editable without extra work.

## Fonts

The picker offers the fonts of the ROM that may be shared: Google Sans Flex, Google Sans, Roboto and the open ones from its font list and clocks. Each folder in `assets/fonts` holds the font and its licence. Only the chosen font is loaded, and it is put into the saved picture.

The ROM also has fonts whose licence does not allow sharing them here, for example those of Apple, Samsung, Microsoft, Nokia, Sony and OnePlus. Use **Use my own file** for those: the file stays in the browser and is not part of the link. An SVG saved with it contains the font, a PNG does not.

To add a font: put the `.woff2` and its licence into `assets/fonts/<name>` and add a line to `assets/js/fonts.js`. The font needs a licence that allows sharing.

## Running and testing

Serve this folder with any web server, for example `python -m http.server`, and open it. There is no build step and no key. Opening `index.html` straight from the disk does not work, because saving reads the pictures and fonts.

After a change to a script or the style sheet, raise `?v=` in `index.html` and the number in `sw.js` together. `sw.js` keeps a copy for offline use: the page itself, and every background and font that was used once.

- `tests/check.html` draws every style in all nine sizes, dark and light, with ordinary and difficult data. It also makes sure that `index.html` and `sw.js` name the same version and scripts, that nothing lies over or under a phone and that logo, version and texts do not touch. Expected: 13,284 pictures and an empty `errors` list.
- `tests/check.html?fonts` draws every style in every font. Expected: no errors.

Both check positions and text edges. They cannot judge looks: export the changed styles in 4K and look at each one large, also in light mode and the tall sizes. `main` is the live site, so try changes on a branch.

## Links

A link restores the device and style using the current OTA data. Without `color` and `font` the style's own look is used. Hand-edited text and highlight selections stay local and are included in exported images only:

`?device=marble&style=highlight-cards&color=ocean&mode=light&size=1080x1350`

| Name | Values |
| --- | --- |
| `scene` | Custom background key from BACKDROPS in signature.js, e.g. `polar` |
| `finish` | Custom logo finish, `mono` or `chrome` |
| `font` | folder name in `assets/fonts`, such as `nunito`; also `recursive-casual`, `recursive-linear` |
| `device` | codename: from OTA, planned, or any in the catalogue |
| `photo` | colour of the phone, see `photos.json`, such as `white` |
| `style` | name of the style, with `-` for spaces |
| `color` | name of a colour, or six hex digits such as `ff8800` |
| `mode` | `dark`, `light` |
| `logo` | `original` keeps the violet logo |
| `size` | `1600x800`, `1920x1080`, `1080x1080`, `1080x1350`, `1080x1920`, `1500x500`, `1280x640`, `2560x1440`, `3840x2160` |
| `post` | `security-update`, `new-device`, `coming-soon`, `testers-wanted` |

## Files

```
index.html            the page
sw.js                 offline copy; has to lie here to cover the page
assets/css            style sheet
assets/js             app.js        the page's behaviour
                      kit.js        draws the styles as one SVG
                      hero.js       the large compositions and which style uses which
                      signature.js  backgrounds and the older full-size layouts
                      release.js    which scene the highlight and device styles use
                      sheets.js     draws the highlight and device styles
                      edit.js       editing on the banner, layers, library
                      presets.js    colour and font of each style
                      export.js     puts pictures and fonts into a saved banner
                      ota.js        reads Synkaeon/OTA
                      data.js       colours, logo, symbols, list of backgrounds
                      fonts.js      list of fonts
                      mono.js       one-colour logo
                      snapshot.js   device data for when GitHub cannot be reached
assets/fonts          one folder per font, with its licence
assets/data           planned devices, catalogue, colours of the phone pictures
assets/images         backgrounds, devices, icons, preview.png
assets/licenses       licence of the one-colour logo
tests                 checks to open in a browser
```
