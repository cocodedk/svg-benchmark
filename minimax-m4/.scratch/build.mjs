import fs from 'fs';
const core = fs.readFileSync('src/core.js', 'utf8');
const scenes = {
  'face-front': ['src/face.js', { yaw: 0, scale: 14.4, cx: 256, cy: 30 }, 'Face, front view'],
  'face-three-quarter': ['src/face.js', { yaw: 35, scale: 14.4, cx: 250, cy: 30 }, 'Face, three-quarter view'],
  'face-profile': ['src/face.js', { yaw: 90, scale: 14.4, cx: 268, cy: 30 }, 'Face, profile view'],
  'hand-palm': ['src/hand.js', { view: 'palm' }, 'Right hand, palm'],
  'hand-back': ['src/hand.js', { view: 'back' }, 'Right hand, back'],
  'hand-side': ['src/hand.js', { view: 'side' }, 'Right hand, thumb side'],
};
const only = process.argv[2];
for (const [name, [file, view, title]] of Object.entries(scenes)) {
  if (only && only !== name) continue;
  let body = fs.readFileSync(file, 'utf8').replace('__VIEW__', JSON.stringify(view));
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
</head>
<body>
<script>
(() => {
${core}
${body}
})();
</script>
</body>
</html>
`;
  fs.writeFileSync('out/' + name + '.html', html);
}
