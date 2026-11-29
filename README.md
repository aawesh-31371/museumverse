# MuseumVerse

1. `npm install`
2. Copy `.env.example` to `.env.local`; set `MONGODB_URI` if MongoDB is not using the local default.
3. Put your hero photo at `public/hero.jpeg`
4. Add exhibit photos to `public/artifacts/`, list them in `scripts/seed.mjs`, then run `node --env-file=.env.local scripts/seed.mjs`
5. `npm run dev`

## Camera image tracking (AR)

On mobile, visitors can open `/ar` to scan a supported exhibit image or upload
a photo from their device. On desktop, the camera scanner is hidden and visitors
use photo upload. Both paths return the matching saved exhibit record; neither
is general-purpose recognition for arbitrary artwork.

The dedicated `/collections` page lists all saved exhibits with name/period
search and a period filter. Selecting a card opens that exhibit's
`/artifacts/[id]` history page.

1. Add the exhibit photos to `public/artifacts/`.
2. For the included Dancing Girl exhibit, open `/ar/compile` and choose
   **Compile and save target**. It processes the photo in the browser and writes
   `public/targets/exhibits.mind` on the local development server. For additional
   exhibits, compile all target images together with the
   [MindAR compiler](https://hiukim.github.io/mind-ar-js-doc/quick-start/compile/).
3. In `scripts/seed.mjs`, set each artifact's `arTargetIndex` to its zero-based
   position in the compiler's image list. The Dancing Girl example is index
   `0`, with its image at `public/artifacts/dancing-girl-mohenjo-daro.jpg`.
4. Add exhibit history and optional `audioUrl`, `videoUrl`, or `modelUrl` fields
   to its record, then seed it with `node --env-file=.env.local scripts/seed.mjs`.
5. Open `/ar` on a phone over HTTPS, allow camera access, and point at a
   registered exhibit image. Uploading works on desktop and mobile for images
   that match a registered exhibit reference.

The browser uses the camera locally for tracking. The compiled `.mind` target
file and MongoDB exhibit records must contain the same target order. For a new
target set, recompile all target images together and update their indices.
MindAR and Three.js are served from `public/vendor/`; image matching has no
per-scan service charge and does not send the camera feed to a recognition API.

For uploaded photos that do not match a saved exhibit, MuseumVerse uses a
Transformers.js image-captioning model in the browser and searches Wikipedia
with the generated caption. The model weights download from Hugging Face on
first use and are cached by the browser; this path does not need a paid vision
API key. Captions can be imperfect, so visitors can correct the search on the
results page.

