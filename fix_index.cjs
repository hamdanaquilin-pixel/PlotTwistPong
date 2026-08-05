const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

code = code.replace(/<script src="https:\/\/crazygames\.com"><\/script>\n\s*/, '');
    
fs.writeFileSync('index.html', code);
