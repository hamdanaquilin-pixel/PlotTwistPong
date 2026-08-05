const fs = require('fs');
let code = fs.readFileSync('src/components/PongCanvas.tsx', 'utf8');
code = code.replace(/ Entity/, ' Entity');
code = code.replace(/\/\/ Render Boss Entity/, '// Render Boss Entity'); // actually let's just fix it directly.
