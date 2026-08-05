const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

code = code.replace(/if \(p1\.frozenMs && p1\.frozenMs > 0\) \{/, `if (p1.slipMs && p1.slipMs > 0) {
        p1.slipMs -= 16;
        p1Speed = 0;
        p1.y += 2; // sliding down
      }
      if (p1.frozenMs && p1.frozenMs > 0) {`);
      
code = code.replace(/if \(p2\.frozenMs && p2\.frozenMs > 0\) \{/, `if (p2.slipMs && p2.slipMs > 0) {
        p2.slipMs -= 16;
        p2Speed = 0;
        p2.y += 2; // sliding down
      }
      if (p2.frozenMs && p2.frozenMs > 0) {`);

fs.writeFileSync('src/components/PongCanvas.tsx', code);
