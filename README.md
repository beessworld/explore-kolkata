# Explore Kolkata

A responsive visitor guide with six places, four local foods, three culture stories, two itineraries, and a personal day planner.

## Run locally

1. Extract the ZIP and open a terminal in the extracted folder, alongside `index.html` and `serve.mjs`.
2. With Node.js 18 or newer installed, run:

   ```sh
   node serve.mjs
   ```

3. Open [http://127.0.0.1:4173](http://127.0.0.1:4173). Press Ctrl+C in the terminal to stop the server. To use another port, run `node serve.mjs 8080` and open the displayed URL.

The server only serves local files. There is no build step, dependency installation, API key, or application backend. The place data and photographs are bundled. Google Maps requires internet access. The day plan is saved in this browser for the local site address, so use the same host and port when reopening it.

## Source files

- `index.html` contains the page structure and navigation.
- `styles.css` controls typography, layout, breakpoints, and motion.
- `app.js` contains the sample catalog and interactions.
- `assets/` contains the photographs.
- `serve.mjs` is the local preview server.
- `photo-credits.html` links to the original photographs and their licenses.



## Explore Your Own Kolkata

The campaign form accepts one JPG, PNG or WebP image up to 10 MB per entry, a place name and an optional story. `corners.js` previews images and stores gallery entries in IndexedDB on the current browser and site address. The gallery is personal to that browser. Clearing its site data clears the uploads.
