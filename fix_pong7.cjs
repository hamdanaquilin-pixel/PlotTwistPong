const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

const collisionLogic = `
        // Bumpers & Obstacles Collision
        bumpersRef.current.forEach((b) => {
          if (b.type === 'banana') return; // bananas don't bounce the ball
          
          const dx = ball.x - b.x;
          const dy = ball.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < ball.radius + b.radius) {
            const nx = dx / dist;
            const ny = dy / dist;
            const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy) * (b.type === 'box' ? 0.8 : 1.15);
            ball.vx = nx * speed;
            ball.vy = ny * speed;
            
            if (b.type === 'duck') {
               soundManager.playQuack();
               spawnSparks(b.x + nx * b.radius, b.y + ny * b.radius, '#fbbf24');
            } else if (b.type === 'box') {
               soundManager.playBounce(0.5); // thud
               spawnSparks(b.x + nx * b.radius, b.y + ny * b.radius, '#a16207');
            } else {
               soundManager.playBounce(1.8);
               spawnSparks(b.x + nx * b.radius, b.y + ny * b.radius, '#f97316');
            }
            b.hits += 1;
          }
        });
`;

code = code.replace(/        \/\/ Pinball Bumpers Collision[\s\S]*?spawnSparks\(b\.x \+ nx \* b\.radius, b\.y \+ ny \* b\.radius, '#f97316'\);\n          \}\n        \}\);/, collisionLogic);
fs.writeFileSync('src/components/PongCanvas.tsx', code);
