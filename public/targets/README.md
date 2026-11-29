# MuseumVerse image targets

Compile all supported exhibit photos together with the MindAR image-target
compiler and save its output here as `exhibits.mind`. The `/ar/compile` page
builds the included Dancing Girl target locally in the browser. The image order
in the compiler defines target indices starting at zero. Keep each database
record's `arTargetIndex` aligned with that order.

The scanner needs this file and a MongoDB record for each supported target.
The Dancing Girl seed entry uses index `0`; its source image is at
`public/artifacts/dancing-girl-mohenjo-daro.jpg`.
