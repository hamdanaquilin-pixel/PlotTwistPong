const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');
code = code.replace(/frozenMs\?\: number;/, `frozenMs?: number;\n  slipMs?: number;`);
fs.writeFileSync('src/types.ts', code);
