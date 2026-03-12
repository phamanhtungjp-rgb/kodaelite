const fs = require('fs');
const file = '/opt/kodabot/src/app/api/bot/route.ts';
let data = fs.readFileSync(file, 'utf8');

const targetStr = 'welcomeMsg: b.welcomeMsg, channels: JSON.parse(b.channels),';
const newStr = 'welcomeMsg: b.welcomeMsg, channels: JSON.parse(b.channels),\n    telegramToken: b.telegramToken,';

data = data.replace(targetStr, newStr);
fs.writeFileSync(file, data);
console.log("Fixed via fix_api.js");
