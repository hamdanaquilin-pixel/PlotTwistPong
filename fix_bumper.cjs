const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');
code = code.replace(/export interface Bumper \{/, `export interface Bumper {\n  type?: 'pinball' | 'duck' | 'banana' | 'box';\n  vx?: number;\n  vy?: number;`);
fs.writeFileSync('src/types.ts', code);
