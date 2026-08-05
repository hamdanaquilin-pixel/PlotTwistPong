const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

code = code.replace(/soundManager\.playBounce\(1\.0\);/g, `
              if (activeTwist?.id === 'baby_mode') {
                 soundManager.playSqueak();
              } else {
                 soundManager.playBounce(1.0);
              }
`);

fs.writeFileSync('src/components/PongCanvas.tsx', code);
