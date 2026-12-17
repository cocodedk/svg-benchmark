Draw realistic human faces and hands, the best anatomy you can manage, twice: once as hand-written SVG and once as SVG built by pure JavaScript (no libraries, no frameworks, no canvas, no raster images).

The six views:

- face-front: an adult face seen from the front
- face-three-quarter: the same face turned three-quarters
- face-profile: the same face in side profile
- hand-palm: an adult right hand, palm facing the viewer, fingers spread slightly
- hand-back: the same hand seen from the back
- hand-side: the same hand seen from the side (thumb side)

Write exactly twelve files in the current folder:

- svg/<view>.svg: a standalone SVG file written by hand, 512x512 (viewBox="0 0 512 512").
- js/<view>.html: an HTML file with one inline <script> of plain JavaScript that builds a 512x512 <svg> (viewBox="0 0 512 512") with document.createElementNS and appends it to the body.

Every file is self-contained: no external scripts, images, fonts or links.

Get proportions right: five fingers with correct joint counts and lengths, a thumb that attaches correctly, eyes at mid-head, ears between brow and nose lines. Use shading (gradients) for form.

Sign every drawing: in the bottom-right corner of each SVG, as an SVG <text> element, write "DATE · MODEL · EFFORT" with the values below.

Write and edit files only in this folder. Do not commit, do not touch anything outside it. When done, reply with one line per file.
