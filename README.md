# mija-a.github.io

Personal academic website of Mija Aleksandraviciute.

## Files
- `index.html`: page content (bio, research, contact links)
- `assets/style.css`: colors, fonts, and layout
- `assets/script.js`: email popup, citation buttons, and the dotted name
- `photo.jpg`: profile photo (replace with a file of the same name to update)
- `CV-Mija Aleksandraviciute.pdf`: CV (replace with a file of the same name to update)

## Common edits
- **Add a paper link:** in `index.html`, find the paper's `<div class="bl">` and add `<a href="LINK" target="_blank" rel="noopener">Label</a>`.
- **Resurrecting Theology SSRN link:** search `data-soon` in `index.html`, replace the `#` before it with the link, and delete `data-soon`.

## Publishing
Settings → General → Change visibility → Public, then Settings → Pages → Deploy from a branch → `main` / `(root)`.
Live at https://mija-a.github.io
