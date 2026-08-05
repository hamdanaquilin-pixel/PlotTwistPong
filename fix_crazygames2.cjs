const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/setMatchResult\(null\);\n              setView\('menu'\);/, `setMatchResult(null);
              setView('menu');
              if ((window as any).CrazyGames && (window as any).CrazyGames.SDK) {
                  (window as any).CrazyGames.SDK.game.gameplayStop();
              }`);

code = code.replace(/setMatchResult\(\{/, `
    if ((window as any).CrazyGames && (window as any).CrazyGames.SDK) {
        (window as any).CrazyGames.SDK.game.gameplayStop();
    }
    setMatchResult({`);
    
fs.writeFileSync('src/App.tsx', code);
