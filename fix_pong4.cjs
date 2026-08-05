const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

const physicsLogic = `
        // Balloon Ball Twist
        if (activeTwist?.id === 'balloon_ball') {
          ball.vy -= 0.12 * timeScale; // float upward
          ball.vx += (Math.random() - 0.5) * 1.2 * timeScale; // unpredictable side movement
        }

        // Magnetic Paddles Twist
        if (activeTwist?.id === 'magnetic_paddles') {
          const polarity = Math.sin(Date.now() / 800) > 0 ? 1 : -1;
          const p1Dist = Math.abs(ball.x - (p1.x + p1.width));
          const p2Dist = Math.abs(ball.x - p2.x);
          
          if (p1Dist < 250 && p1Dist < p2Dist) {
             const force = polarity * (40 / Math.max(p1Dist, 10));
             ball.vx -= force * timeScale;
             ball.vy += polarity * ((p1.y + p1.height/2 - ball.y) / 100) * timeScale;
          } else if (p2Dist < 250) {
             const force = polarity * (40 / Math.max(p2Dist, 10));
             ball.vx += force * timeScale;
             ball.vy += polarity * ((p2.y + p2.height/2 - ball.y) / 100) * timeScale;
          }
        }

        // Confused Ball Twist
        if (activeTwist?.id === 'confused_ball') {
           if (Math.random() < 0.015) {
             ball.vx = (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 4 + 4);
             ball.vy = (Math.random() - 0.5) * 8;
             spawnSparks(ball.x, ball.y, '#a855f7');
           }
        }
`;

code = code.replace('// Move ball', physicsLogic + '\n        // Move ball');
fs.writeFileSync('src/components/PongCanvas.tsx', code);
