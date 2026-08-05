const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

const paddleCode = `
    const drawPaddle = (p: Paddle, isUserPaddle: boolean) => {
      ctx.save();
      const isBaby = activeTwist?.id === 'baby_mode';
      let paddleColor = isUserPaddle ? skin.primaryColor : '#f43f5e';
      let paddleSecondary = isUserPaddle ? skin.secondaryColor : '#9f1239';
      
      if (isBaby) {
        paddleColor = isUserPaddle ? '#f472b6' : '#2dd4bf';
        paddleSecondary = isUserPaddle ? '#fbcfe8' : '#99f6e4';
      } else if (p.frozenMs && p.frozenMs > 0) {
        paddleColor = '#38bdf8';
        paddleSecondary = '#e0f2fe';
      }

      ctx.fillStyle = paddleColor;
      ctx.shadowColor = paddleSecondary;
      ctx.shadowBlur = 10;
      
      if (isBaby) {
         ctx.beginPath();
         if (ctx.roundRect) {
           ctx.roundRect(p.x, p.y, p.width, p.height, 10);
         } else {
           ctx.rect(p.x, p.y, p.width, p.height);
         }
         ctx.fill();
         
         ctx.fillStyle = '#fff';
         ctx.beginPath();
         ctx.arc(p.x + p.width/2 - 3, p.y + p.height/2 - 5, 2, 0, Math.PI*2);
         ctx.arc(p.x + p.width/2 + 3, p.y + p.height/2 - 5, 2, 0, Math.PI*2);
         ctx.fill();
         ctx.beginPath();
         ctx.arc(p.x + p.width/2, p.y + p.height/2 + 3, 3, 0, Math.PI);
         ctx.stroke();
      } else if (p.isSplit && p.subPaddles) {
        p.subPaddles.forEach((sub) => {
          ctx.fillRect(p.x, p.y + sub.y, p.width, sub.height);
        });
      } else {
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
`;

code = code.replace(/    const drawPaddle = \(p: Paddle, isUserPaddle: boolean\) => \{[\s\S]*?ctx\.fillRect\(p\.x, p\.y, p\.width, p\.height\);\n      \}/, paddleCode);
fs.writeFileSync('src/components/PongCanvas.tsx', code);
