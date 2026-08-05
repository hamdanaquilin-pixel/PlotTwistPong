const fs = require('fs');

let content = fs.readFileSync('src/components/DailyRewardsModal.tsx', 'utf-8');

const regex = /export const DAILY_REWARDS[^;]+;/;
// We'll replace this entirely, or rather replace it with a function.
