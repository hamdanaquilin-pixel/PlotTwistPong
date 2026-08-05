const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');

const renderLogic = `
    // Render Bumpers & Twists Obstacles
    bumpersRef.current.forEach((b) => {
      ctx.save();
      if (b.type === 'duck') {
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🦆', b.x, b.y);
      } else if (b.type === 'box') {
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('📦', b.x, b.y);
      } else if (b.type === 'banana') {
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🍌', b.x, b.y);
      } else {
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ea580c';
        ctx.strokeStyle = '#fed7aa';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
`;

code = code.replace(/    \/\/ Render Pinball Bumpers[\s\S]*?ctx\.restore\(\);\n    \}\);/, renderLogic);
fs.writeFileSync('src/components/PongCanvas.tsx', code);
