const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

code = code.replace(/<\/title>/, `</title>\n    <script src="https://crazygames.com"></script>`);
    
fs.writeFileSync('index.html', code);
