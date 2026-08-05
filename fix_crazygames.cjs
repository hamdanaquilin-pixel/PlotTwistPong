const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/setMatchResult\(null\);\n    setView\('match'\);/, `setMatchResult(null);
    setView('match');
    if ((window as any).CrazyGames && (window as any).CrazyGames.SDK) {
        (window as any).CrazyGames.SDK.game.gameplayStart();
    }`);

code = code.replace(/setMatchResult\(null\);\n              setP1Score\(0\);/, `setMatchResult(null);
              setP1Score(0);
              if ((window as any).CrazyGames && (window as any).CrazyGames.SDK) {
                  (window as any).CrazyGames.SDK.game.gameplayStart();
              }`);
              
fs.writeFileSync('src/App.tsx', code);
