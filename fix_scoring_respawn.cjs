const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

const scoringCode = `
        // Score Detection
        if (ball.x < -20) {
          if (ball.isSpecial) {
             spawnSparks(0, ball.y, ball.color);
             soundManager.playBounce(0.8);
          } else {
             // P2 Scores!
             p2.score += 1;
             updateGameStats({ goalsScored: 1 });
             soundManager.playScore(false);
             spawnExplosion(0, ball.y, '#fb7185');

             rallyCountRef.current = 0;
             if ((p1.score === 0 && p2.score === 9) || (p1.score === 9 && p2.score === 0)) {
               announcerManager.speak('down_9', 'A miracle is required.', announcerEnabled);
             } else if (p1.score === 9 && p2.score === 9) {
               announcerManager.speak('comeback_9', 'Hold on... this is getting interesting.', announcerEnabled);
             } else if (Math.abs(ball.vx) < 5.5) {
               announcerManager.speak('easy_miss', 'That was... unfortunate.', announcerEnabled);
             } else {
               announcerManager.speak('goal', undefined, announcerEnabled);
             }

             if (ballsRef.current.length > 1 && onMultiballScore) {
               onMultiballScore();
             }
             onScore('player2');
             survivingBalls.length = 0; // force round reset
          }
        } else if (ball.x > CANVAS_WIDTH + 20) {
          if (ball.isSpecial) {
             spawnSparks(CANVAS_WIDTH, ball.y, ball.color);
             soundManager.playBounce(0.8);
          } else {
             // P1 Scores!
             p1.score += 1;
             updateGameStats({ goalsScored: 1 });
             soundManager.playScore(true);
             spawnExplosion(CANVAS_WIDTH, ball.y, '#38bdf8');

             rallyCountRef.current = 0;
             if ((p1.score === 0 && p2.score === 9) || (p1.score === 9 && p2.score === 0)) {
               announcerManager.speak('down_9', 'A miracle is required.', announcerEnabled);
             } else if (p1.score === 9 && p2.score === 9) {
               announcerManager.speak('comeback_9', 'Hold on... this is getting interesting.', announcerEnabled);
             } else if (Math.abs(ball.vx) < 5.5) {
               announcerManager.speak('easy_miss', 'That was... unfortunate.', announcerEnabled);
             } else {
               announcerManager.speak('goal', undefined, announcerEnabled);
             }

             if (ballsRef.current.length > 1 && onMultiballScore) {
               onMultiballScore();
             }
             onScore('player1');
             survivingBalls.length = 0; // force round reset
          }
        } else {
          // If we haven't forced a round reset, keep it
          if (survivingBalls.length > 0 || currentBalls.every(b => (b.x > -20 && b.x < CANVAS_WIDTH + 20) || b.isSpecial)) {
             survivingBalls.push(ball);
          }
        }
`;

const regex = /\/\/ Score Detection[\s\S]*?survivingBalls\.push\(ball\);\n        \}/;
code = code.replace(regex, scoringCode);
fs.writeFileSync('src/components/PongCanvas.tsx', code);
