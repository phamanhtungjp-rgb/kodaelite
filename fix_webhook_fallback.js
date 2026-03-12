const fs = require('fs');
const file = '/opt/kodabot/src/app/api/telegram/webhook/route.ts';
let code = fs.readFileSync(file, 'utf8');

const newLogic = `
      let aiRes = await fetch(GEMINI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: \`Bearer \${GEMINI_KEY}\` },
        body: JSON.stringify({ model: "gemini-2.0-flash", messages, max_tokens: 1024 }),
      });

      if (!aiRes.ok && aiRes.status === 429) {
        console.log("Gemini 2.0 429 Rate Limit. Trying gemini-1.5-flash fallback...");
        aiRes = await fetch(GEMINI_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: \`Bearer \${GEMINI_KEY}\` },
          body: JSON.stringify({ model: "gemini-1.5-flash", messages, max_tokens: 1024 }),
        });
      }

      if (aiRes.ok) {
`;

code = code.replace(
  `      const aiRes = await fetch(GEMINI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: \`Bearer \${GEMINI_KEY}\` },
        body: JSON.stringify({ model: "gemini-2.0-flash", messages, max_tokens: 1024 }),
      });

      if (aiRes.ok) {`,
  newLogic
);

const errorLogic = `      } else {
        const errText = await aiRes.text();
        console.error("Gemini API error:", aiRes.status, errText);
        
        // Notify user about overload
        if (botToken) {
          const fallbackMsg = "Hệ thống AI đang quá tải (vượt giới hạn truy cập miễn phí của Google). Vui lòng thử lại sau ít phút ạ 🙇‍♂️";
          await fetch(\`https://api.telegram.org/bot\${botToken}/sendMessage\`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text: fallbackMsg }),
          });
        }
      }`;

code = code.replace(
  `      } else {
        const errText = await aiRes.text();
        console.error("Gemini API error:", aiRes.status, errText);
      }`,
  errorLogic
);

fs.writeFileSync(file, code);
console.log("=== Webhook Fallback Logic Applied ===");
