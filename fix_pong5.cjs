const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');
code = code.replace(/const timeScale = activeTwist\?\.id === 'bullet_time' \? 0\.45 \: 1\.0;/, `const timeScale = (activeTwist?.id === 'bullet_time' || activeTwist?.id === 'drama_mode') ? 0.45 : 1.0;`);
fs.writeFileSync('src/components/PongCanvas.tsx', code);
