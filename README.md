# Synkaeon banners

https://synkaeon-bot.github.io/banners/

Makes release banners for the Synkaeon ROM in the browser. Pick a device, a style, a colour and a size, then save the picture. Nothing is uploaded.

Devices, versions, phone pictures and highlights come live from [Synkaeon/OTA](https://github.com/Synkaeon/OTA):

- `builds/<codename>.json`: name, version, date, maintainer
- `changelogs/<codename>.txt`: the lines under `Highlights:`. The part before a colon or a comma becomes the title. `Notes:` are not used
- `images/<codename>.webp`: the phone

A new device appears here as soon as its files are in that repository.

## Links

Every choice is in the address, so a link opens a finished banner:

`?device=marble&style=highlight-cards&color=ocean&mode=light&size=1080x1350`

| Name | Values |
| --- | --- |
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
