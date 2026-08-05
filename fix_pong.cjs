const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

const bumperLogic = `
      // Bumper Movement
      for (let i = bumpersRef.current.length - 1; i >= 0; i--) {
        const b = bumpersRef.current[i];
        if (b.type === 'duck') {
          b.x += b.vx || 0;
          b.y += b.vy || 0;
        } else if (b.type === 'box') {
          b.y += (b.vy || 0);
        } else if (b.type === 'banana') {
          b.y += (b.vy || 0);
        }
        
        // Despawn out of bounds
        if (b.x < -100 || b.x > CANVAS_WIDTH + 100 || b.y > CANVAS_HEIGHT + 100) {
          bumpersRef.current.splice(i, 1);
        }
      }
      
      // Spawn new twists elements
      if (activeTwist?.id === 'duck_invasion' && Math.random() < 0.015) {
        bumpersRef.current.push({
          x: Math.random() < 0.5 ? -20 : CANVAS_WIDTH + 20,
          y: Math.random() * CANVAS_HEIGHT,
          radius: 18,
          hits: 0,
          type: 'duck',
          vx: Math.random() < 0.5 ? 2 : -2,
          vy: (Math.random() - 0.5) * 1,
        });
      }
      if (activeTwist?.id === 'amazon_delivery' && Math.random() < 0.02) {
        bumpersRef.current.push({
          x: CANVAS_WIDTH / 2 + (Math.random() - 0.5) * 200,
          y: -20,
          radius: 20,
          hits: 0,
          type: 'box',
          vx: 0,
          vy: 2.5,
        });
      }
      if (activeTwist?.id === 'banana_peel' && Math.random() < 0.005) {
        bumpersRef.current.push({
          x: 100 + Math.random() * (CANVAS_WIDTH - 200),
          y: -20,
          radius: 15,
          hits: 0,
          type: 'banana',
          vx: 0,
          vy: 1.5,
        });
      }
`;

code = code.replace('// 5. Update Balls Physics', bumperLogic + '\n      // 5. Update Balls Physics');
fs.writeFileSync('src/components/PongCanvas.tsx', code);
