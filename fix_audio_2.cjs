const fs = require('fs');
let code = fs.readFileSync('src/utils/audio.ts', 'utf8');

code = code.replace(/this\.soundEnabled/g, 'this.isSoundEnabled()');
code = code.replace(/this\.masterGain/g, 'this.ctx.destination');

fs.writeFileSync('src/utils/audio.ts', code);
