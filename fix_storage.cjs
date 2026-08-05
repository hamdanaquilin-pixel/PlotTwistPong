const fs = require('fs');
let code = fs.readFileSync('src/utils/storage.ts', 'utf8');
code = code.replace(/arena_quake: true,/, `arena_quake: true,\n    duck_invasion: true,\n    balloon_ball: true,\n    magnetic_paddles: true,\n    banana_peel: true,\n    baby_mode: true,\n    confused_ball: true,\n    amazon_delivery: true,\n    drama_mode: true,`);
fs.writeFileSync('src/utils/storage.ts', code);
