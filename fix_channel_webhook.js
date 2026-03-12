const fs = require('fs');
const file = '/opt/kodabot/src/app/api/channel/route.ts';
let data = fs.readFileSync(file, 'utf8');

// Fix 1: Change webhook URL from /api/webhook to /api/telegram/webhook
data = data.replace(
  "/api/webhook",
  "/api/telegram/webhook"
);

// Fix 2: Add actual setWebhook call after the upsert for telegram
// Find the return statement for telegram success
const target = `return NextResponse.json({
        ok: true, verified: true, channel,
        botUsername: data.result.username,
        botName: data.result.first_name,`;

const replacement = `// Actually register webhook with Telegram
      await fetch(\`https://api.telegram.org/bot\${token}/setWebhook\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: webhookUrl }),
      });

      return NextResponse.json({
        ok: true, verified: true, channel,
        botUsername: data.result.username,
        botName: data.result.first_name,`;

if (data.includes(target)) {
  data = data.replace(target, replacement);
  console.log("Added setWebhook call");
} else {
  console.log("Target not found, trying alternative...");
  // Try simpler match
  const alt = 'botUsername: data.result.username,';
  if (data.includes(alt)) {
    data = data.replace(
      'botUsername: data.result.username,',
      `botUsername: data.result.username, // webhook registered`
    );
    // Insert setWebhook before the return
    data = data.replace(
      '      return NextResponse.json({\n        ok: true, verified: true, channel,',
      `      // Register webhook with Telegram
      await fetch(\`https://api.telegram.org/bot\${token}/setWebhook\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: webhookUrl }),
      });

      return NextResponse.json({
        ok: true, verified: true, channel,`
    );
  }
}

fs.writeFileSync(file, data);
console.log("=== Channel route fixed ===");
