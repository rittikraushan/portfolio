# Self-hosted fonts

Font assets are served locally in WOFF2 format using distributions from Fontsource, without relying on a third-party font CDN.

## Font inventory

| Font family | Fontsource package | Version | Weight | Style | License |
| --- | --- | --- | --- | --- | --- |
| Bricolage Grotesque | `@fontsource-variable/bricolage-grotesque` | 5.3.2 | 400–800 | Normal | [OFL 1.1](licenses/bricolage-grotesque.txt) |
| Doto | `@fontsource/doto` | 5.3.0 | 700 | Normal | [OFL 1.1](licenses/doto.txt) |
| Instrument Serif | `@fontsource/instrument-serif` | 6.0.1 | 400 | Normal, italic | [OFL 1.1](licenses/instrument-serif.txt) |
| JetBrains Mono | `@fontsource-variable/jetbrains-mono` | 5.3.1 | 400–600 | Normal | [OFL 1.1](licenses/jetbrains-mono.txt) |

## Loading and caching

- Font files are stored in [`files/`](files/) and declared in [`src/fonts.css`](../../src/fonts.css).
- Upstream Unicode ranges are preserved for efficient subset loading.
- Filenames include the first 12 hexadecimal characters of the SHA-256 content hash, supporting immutable caching.
- All font faces use `font-display: swap`.
- Only the Latin Bricolage Grotesque font used by primary headings is preloaded.

## Updating fonts

1. Obtain the required WOFF2 variants and original license from Fontsource.
2. Regenerate the SHA-256 filename hashes and update the corresponding CSS paths and Unicode ranges.
3. Update the preload URL if the preloaded font changes.
4. Update the font inventory and retain the original license text.

## Licensing

All bundled fonts are distributed under the SIL Open Font License 1.1 (OFL-1.1). Original copyright notices and license texts are preserved in [`licenses/`](licenses/).
