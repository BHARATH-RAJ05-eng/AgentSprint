/**
 * anthropicClient.js
 * Thin wrapper around the Anthropic Messages API.
 * All calls go to /api/v1/messages — proxied by Vite to https://api.anthropic.com
 */

export async function callClaude({ systemPrompt, userPrompt, modelId, maxTokens = 1500 }) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'sk-ant-your-key-here') {
    throw new Error('VITE_ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key.');
  }

  const response = await fetch('/api/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: modelId,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Anthropic API error ${response.status}: ${errBody}`);
  }

  const data = await response.json();
  return data.content?.[0]?.text ?? '';
}
