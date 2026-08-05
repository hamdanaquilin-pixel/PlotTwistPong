const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');
code = code.replace(/ctx\.roundRect\(p\.x, p\.y, p\.width, p\.height, 10\);/g, `
         if (ctx.roundRect) {
           ctx.roundRect(p.x, p.y, p.width, p.height, 10);
         } else {
           ctx.rect(p.x, p.y, p.width, p.height);
         }
`);
fs.writeFileSync('src/components/PongCanvas.tsx', code);
