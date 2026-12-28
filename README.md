# Deetech website

Upload the `dist` folder to Netlify. To update the generated site, edit `build.py` and run `python build.py` (requires Python and Pillow), then upload `dist` again.

The shared responsive design and motion are maintained in `site.css` and `site.js`. The supplied brand mark is `deetech-mark.png`; keep it beside `build.py` so the generator can include it in the header, footer, and favicon.

Projects go in `projects.json`:

    [{"name":"","client_type":"","problem":"","did":"","result":"","image":"","link":""}]

Use small .webp images. Only add real projects you have permission to show.
