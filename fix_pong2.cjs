const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

const slipLogic = `
      // Banana peel paddle collision
      bumpersRef.current.forEach((b, idx) => {
        if (b.type === 'banana') {
          // Check P1
          if (b.x < p1.x + p1.width && b.x + b.radius > p1.x && b.y < p1.y + p1.height && b.y + b.radius > p1.y) {
            p1.slipMs = 3000;
            bumpersRef.current.splice(idx, 1);
            spawnSparks(b.x, b.y, '#eab308');
          }
          // Check P2
          else if (b.x < p2.x + p2.width && b.x + b.radius > p2.x && b.y < p2.y + p2.height && b.y + b.radius > p2.y) {
            p2.slipMs = 3000;
            bumpersRef.current.splice(idx, 1);
            spawnSparks(b.x, b.y, '#eab308');
          }
        }
      });
      
`;

code = code.replace('// 1. Player 1 Movement', slipLogic + '      // 1. Player 1 Movement');
fs.writeFileSync('src/components/PongCanvas.tsx', code);
