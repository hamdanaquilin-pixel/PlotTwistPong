const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');
code = code.replace(/\| 'arena_quake';/, `| 'arena_quake'\n  | 'duck_invasion'\n  | 'balloon_ball'\n  | 'magnetic_paddles'\n  | 'banana_peel'\n  | 'baby_mode'\n  | 'confused_ball'\n  | 'amazon_delivery'\n  | 'drama_mode';`);
fs.writeFileSync('src/types.ts', code);
