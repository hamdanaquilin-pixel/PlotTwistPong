function getRewards(activeStreak, isAvailable) {
  let run = Math.floor(activeStreak / 21);
  let localStreak = activeStreak % 21;
  
  // if you just claimed day 21, activeStreak is 21. run is 1. localStreak is 0. 
  // if you open it today, isAvailable is false. It should probably show the 21-day grid completed?
  // User says "when they reach that goal, it will extend... then reset".
  
  // To handle the "just claimed" state properly, let's adjust based on isAvailable.
  let effectiveStreak = activeStreak;
  if (!isAvailable && activeStreak > 0) {
     effectiveStreak = activeStreak - 1; // if you just claimed, use the state of the claim
  }
  
  let currentRun = Math.floor(effectiveStreak / 21);
  let currentLocal = effectiveStreak % 21;
  
  let displayLength = 7;
  if (currentLocal >= 14) displayLength = 21;
  else if (currentLocal >= 7) displayLength = 14;
  
  console.log(`active: ${activeStreak}, avail: ${isAvailable} -> run: ${currentRun}, local: ${currentLocal}, length: ${displayLength}`);
}

getRewards(6, true);  // 6 claimed, 7th ready
getRewards(7, false); // 7 just claimed
getRewards(7, true);  // 7 claimed, 8th ready
getRewards(14, false);
getRewards(14, true);
getRewards(21, false);
getRewards(21, true);

