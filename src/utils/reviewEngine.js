const GROQ_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

const MODELS_TO_TRY = [
  "openai/gpt-oss-120b",
  "gemma2-9b-it",
  "llama-3.1-8b-instant",
];

export async function reviewCode(code, language) {
  const prompt = `You are an expert code review detective. Analyze the following ${language} code snippet and identify ALL potential bugs, issues, and problems.

Respond ONLY with a valid JSON array (no markdown, no explanation outside JSON) in this exact format:
[
  {
    "id": "finding_1",
    "line": 5,
    "severity": "critical",
    "title": "Short title of the issue",
    "explanation": "Clear explanation of why this is a problem",
    "suggestion": "Exact fix or debugging question to resolve it",
    "patch": "the corrected line of code if possible, or empty string",
    "category": "bug"
  }
]

severity must be one of: "critical", "warning", "info"
category must be one of: "bug", "security", "performance", "style", "logic"

Check for:
- Null/undefined access
- Off-by-one errors
- Memory leaks
- Unused variables
- Infinite loops
- Security vulnerabilities (SQL injection, XSS, etc.)
- Type mismatches
- Missing error handling
- Logic errors
- Bad practices for the language

Code to review (${language}):
\`\`\`${language}
${code}
\`\`\`

Return ONLY the JSON array. No other text. No markdown fences.`;

  let lastError = null;

  for (const model of MODELS_TO_TRY) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: model,
          max_tokens: 4000,
          temperature: 0.1,
          messages: [
            {
              role: "system",
              content: "You are a code review expert. Always respond with valid JSON arrays only. Never include markdown, explanations, or any text outside the JSON array."
            },
            {
              role: "user",
              content: prompt
            }
          ],
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        lastError = `Groq API error: ${response.status} - ${err}`;
        continue;
      }

      const data = await response.json();
      const text = data.choices[0].message.content.trim();
      const cleaned = text.replace(/```json|```/g, "").trim();

      let findings;
      try {
        findings = JSON.parse(cleaned);
      } catch (e) {
        lastError = "AI returned invalid response.";
        continue;
      }

      if (!Array.isArray(findings)) {
        lastError = "Unexpected response format.";
        continue;
      }

      return findings;

    } catch (err) {
      lastError = err.message;
      continue;
    }
  }

  throw new Error(lastError || "All models failed. Please try again.");
}