const fs = require('fs');
const file = '/opt/kodabot/src/app/api/telegram/webhook/route.ts';
let code = fs.readFileSync(file, 'utf8');

const newLogic = `
      // 1. Try Alibaba (Qwen) FIRST
      let aiRes;
      const alibabaKey = process.env.ALIBABA_API_KEY || process.env.DASHSCOPE_API_KEY || "YOUR_API_KEY"; // Common fallback if not found
      if (alibabaKey) {
        aiRes = await fetch("https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: \`Bearer \${alibabaKey}\` },
          body: JSON.stringify({ model: "qwen-plus", messages, max_tokens: 1024 }),
        });
      }

      // 2. Try OpenAI (gpt-4o-mini) SECOND
      if (!aiRes || !aiRes.ok) {
        console.log("Alibaba failed or key missing. Trying OpenAI (gpt-4o-mini)...");
        const openaiKey = process.env.OPENAI_API_KEY || "YOUR_OPENAI_API_KEY";
        if (openaiKey) {
          aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST", headers: { "Content-Type": "application/json", Authorization: \`Bearer \${openaiKey}\` },
            body: JSON.stringify({ model: "gpt-4o-mini", messages, max_tokens: 1024 }),
          });
        }
      }

      // 3. Try Gemini as final fallback
      if (!aiRes || !aiRes.ok) {
        console.log("OpenAI failed. Trying Gemini 2.0-flash...");
        aiRes = await fetch(GEMINI_URL, {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: \`Bearer \${GEMINI_KEY}\` },
          body: JSON.stringify({ model: "gemini-2.0-flash", messages, max_tokens: 1024 }),
        });
        
        if (!aiRes.ok && aiRes.status === 429) {
          console.log("Gemini 2.0 429 Rate Limit. Trying gemini-1.5-flash fallback...");
          aiRes = await fetch(GEMINI_URL, {
            method: "POST", headers: { "Content-Type": "application/json", Authorization: \`Bearer \${GEMINI_KEY}\` },
            body: JSON.stringify({ model: "gemini-1.5-flash", messages, max_tokens: 1024 }),
          });
        }
      }

      if (aiRes && aiRes.ok) {
`;

// Look for the block we injected previously and replace it
const oldLogic = `
      // 1. Try OpenAI (gpt-4o-mini)
      let aiRes;
      const openaiKey = process.env.OPENAI_API_KEY || "YOUR_OPENAI_API_KEY";
      if (openaiKey) {
        aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: \`Bearer \${openaiKey}\` },
          body: JSON.stringify({ model: "gpt-4o-mini", messages, max_tokens: 1024 }),
        });
      }

      // 2. Try Alibaba (Qwen) if OpenAI fails
      if (!aiRes || !aiRes.ok) {
        console.log("OpenAI failed or key missing. Trying Alibaba (Qwen)...");
        const alibabaKey = process.env.ALIBABA_API_KEY || process.env.DASHSCOPE_API_KEY;
        if (alibabaKey) {
          aiRes = await fetch("https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", {
            method: "POST", headers: { "Content-Type": "application/json", Authorization: \`Bearer \${alibabaKey}\` },
            body: JSON.stringify({ model: "qwen-plus", messages, max_tokens: 1024 }),
          });
        }
      }

      // 3. Try Gemini as final fallback
      if (!aiRes || !aiRes.ok) {
        console.log("Alibaba failed. Trying Gemini 2.0-flash...");
        aiRes = await fetch(GEMINI_URL, {
          method: "POST", headers: { "Content-Type": "application/json", Authorization: \`Bearer \${GEMINI_KEY}\` },
          body: JSON.stringify({ model: "gemini-2.0-flash", messages, max_tokens: 1024 }),
        });
        
        if (!aiRes.ok && aiRes.status === 429) {
          console.log("Gemini 2.0 429 Rate Limit. Trying gemini-1.5-flash fallback...");
          aiRes = await fetch(GEMINI_URL, {
            method: "POST", headers: { "Content-Type": "application/json", Authorization: \`Bearer \${GEMINI_KEY}\` },
            body: JSON.stringify({ model: "gemini-1.5-flash", messages, max_tokens: 1024 }),
          });
        }
      }

      if (aiRes && aiRes.ok) {
`;

code = code.replace(oldLogic.trim(), newLogic.trim());
fs.writeFileSync(file, code);
console.log("=== API sequence updated (Alibaba -> OpenAI -> Gemini) ===");
