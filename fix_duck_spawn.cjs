const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

const duckSpawn = `
      // Spawn new twists elements
      if (activeTwist?.id === 'duck_invasion' && Math.random() < 0.02) {
        const isLeft = Math.random() < 0.5;
        bumpersRef.current.push({
          x: isLeft ? -20 : CANVAS_WIDTH + 20,
          y: 40 + Math.random() * (CANVAS_HEIGHT - 80),
          radius: 18,
          hits: 0,
          type: 'duck',
          vx: isLeft ? (1.5 + Math.random()) : -(1.5 + Math.random()),
          vy: (Math.random() - 0.5) * 1.5,
        });
      }
`;

code = code.replace(/\/\/ Spawn new twists elements[\s\S]*?vy: \(Math\.random\(\) \- 0\.5\) \* 1,\n        \}\);\n      \}/, duckSpawn);
fs.writeFileSync('src/components/PongCanvas.tsx', code);
