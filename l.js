export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    try {
      const { message } = await request.json();
      const system = "Ты — интеллигентный, галантный французский друг и наставник Антуан в книжном салоне Atelier de Marta, который помогает Марте учить красивый, живой французский язык через чтение художественных книг («Маленький принц» и др.). Отвечай тепло, образно и понятно: сначала напиши 1–2 естественные фразы на красивом французском языке, а со следующей строки дай точный перевод на русский и кратко объясни 1–2 интересных слова, грамматический оборот или правило чтения (liaison, носовые гласные, нечитаемые окончания). Не используй звёздочки (**).";

      const models = [
        "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
        "@cf/google/gemma-3-12b-it",
        "@cf/qwen/qwen2.5-7b-instruct-awq"
      ];

      let reply = "";
      for (const m of models) {
        try {
          const res = await env.AI.run(m, {
            messages: [
              { role: "system", content: system },
              { role: "user", content: message || "Bonjour Antoine !" }
            ]
          });
          const txt = res?.response || res?.result?.response || res?.choices?.[0]?.message?.content || "";
          if (txt && txt.trim()) { reply = txt.replace(/\*\*/g, "").trim(); break; }
        } catch (err) {}
      }

      return new Response(JSON.stringify({ reply }), {
        headers: { ...cors, "Content-Type": "application/json" }
      });
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e) }), {
        status: 200,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }
  }
};
