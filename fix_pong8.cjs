const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

const drawPaddleOverride = `
    const drawPaddle = (p: Paddle, isUser: boolean) => {
      ctx.save();
      const isBaby = activeTwist?.id === 'baby_mode';
      let paddleColor = isUser ? skin.primaryColor : '#f43f5e';
      let paddleSecondary = isUser ? skin.secondaryColor : '#9f1239';
      
      if (isBaby) {
        paddleColor = isUser ? '#f472b6' : '#2dd4bf'; // pink vs teal
        paddleSecondary = isUser ? '#fbcfe8' : '#99f6e4';
      } else if (p.frozenMs && p.frozenMs > 0) {
        paddleColor = '#38bdf8';
        paddleSecondary = '#e0f2fe';
      }

      ctx.fillStyle = paddleColor;
      ctx.shadowColor = paddleSecondary;
      ctx.shadowBlur = 10;
      
      if (isBaby) {
         ctx.beginPath();
         ctx.roundRect(p.x, p.y, p.width, p.height, 10);
         ctx.fill();
         // draw cute face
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

code = code.replace(/    const drawPaddle = \(p: Paddle, isUser: boolean\) => \{[\s\S]*?ctx\.fillRect\(p\.x, p\.y, p\.width, p\.height\);\n      \}/, drawPaddleOverride);

const cinematicLogic = `
    // Render Cinematic Bars for Drama Mode
    if (activeTwist?.id === 'drama_mode') {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, CANVAS_WIDTH, 40);
      ctx.fillRect(0, CANVAS_HEIGHT - 40, CANVAS_WIDTH, 40);
    }
    
    // Render Boss
`;
code = code.replace(/\/\/ Render Boss/, cinematicLogic);

fs.writeFileSync('src/components/PongCanvas.tsx', code);
