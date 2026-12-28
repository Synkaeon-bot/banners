# Synkaeon banners

https://synkaeon-bot.github.io/banners/

Makes release banners for the Synkaeon ROM in the browser. Pick a device, a style, a colour and a size, then save the picture. Nothing is uploaded.

Devices, versions, phone pictures and highlights come live from [Synkaeon/OTA](https://github.com/Synkaeon/OTA):

- `builds/<codename>.json`: name, version, date, maintainer
- `changelogs/<codename>.txt`: the lines under `Highlights:`. The part before a colon or a comma becomes the title. `Notes:` are not used
- `images/<codename>.webp`: the phone

New devices are discovered from the OTA file list. The browser reuses that list for up to two minutes and tries jsDelivr if the GitHub tree is unavailable. A missing changelog keeps the build usable. Only bullets inside Highlights are imported.

## Choosing a design

The editor offers 87 designs. Penumbra is the default. **Signature** contains 24 presets including 10 phone compositions. Use **Browse** beside Background to pick one of 19 scenes. Select a chrome or monochrome logo finish. Changing styles restores the defaults for that composition. The monochrome paths in mono.js come from the Synkaeon Android drawable assets. **Phone** shows 19 layouts including All devices. **No phone** shows the other 68. Camera-ready images are matched by codename. Changing the device name manually or selecting an entry without a matching photo substitutes the Synkaeon mark.

The Cinema and Metal groups use luminous scenes and reflective type. Material uses flat geometric artwork. Original space and metal plates live in `scenes.js` as embedded WebP files. The wordmark, version, tag and device remain independent SVG elements. Select the arrow beside Save PNG for SVG or for a long-press PNG preview.

The eight Highlights designs accept up to 12 entries. Devices includes All devices, Showroom, Device atlas and Device index. Each uses the published OTA lineup. The responsive compositions live in `release.js`. On dense banners the renderer prioritizes titles, shortens long text and can omit secondary lines. Check the preview before publishing.

## Running and testing

Open `index.html` locally or serve this directory as static files. No build step or API key is required. On HTTPS, `sw.js` keeps a fallback copy of the editor after installation. Bump the cache version and asset URLs together when changing cached files. The snapshot includes the matching marble and myron images from the same OTA repository.

Open `check.html` in a browser. It renders every registered style at all nine sizes in both modes with ordinary and stress fixtures. Expected result is 3,132 successful renders and an empty errors array. It checks coordinates, text bounds and handset collisions. Inspect artwork, contrast, image crops and actual downloads separately. Avoid deploying test changes directly to the live branch.

## Links

A link restores the device and style preset using the current OTA data. Hand-edited text and highlight selections stay local and are included in exported images only:

`?device=marble&style=highlight-cards&color=ocean&mode=light&size=1080x1350`

| Name | Values |
| --- | --- |
| `scene` | Custom background key from BACKDROPS in signature.js, e.g. `polar` |
| `finish` | Custom logo finish, `mono` or `chrome` |
| `device` | codename |
| `style` | name of the style, with `-` for spaces |
| `color` | name of a colour, or six hex digits such as `ff8800` |
| `mode` | `dark`, `light` |
| `logo` | `original` keeps the violet logo |
| `size` | `1600x800`, `1920x1080`, `1080x1080`, `1080x1350`, `1080x1920`, `1500x500`, `1280x640`, `2560x1440`, `3840x2160` |
| `post` | `security-update`, `new-device`, `coming-soon`, `testers-wanted` |

## Files

`kit.js` draws every style as one SVG, `data.js` holds the font, colours, logo and symbols, `ota.js` reads the device data, `app.js` is the page. There is no build step. `snapshot.js` is a copy of the data for when GitHub cannot be reached.

Font: Google Sans Flex, SIL Open Font License (`OFL.txt`).
