import Anthropic from '@anthropic-ai/sdk';
import { getAllCategories, getCategoryById, getRiskById, DicoCategory, DicoRisk } from '../data/dicoKnowledge';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export { getAllCategories, getCategoryById, getRiskById };
export type { DicoCategory, DicoRisk };

export interface AiResearchResult {
  summary: string;
  sources: string[];
  disclaimer: string;
}

export async function runAiResearch(topic: string, context: string): Promise<AiResearchResult> {
  const systemPrompt = `Du bist ein Compliance-Recherche-Assistent. Recherchiere zum angegebenen Thema und erstelle eine kompakte, praxisorientierte Zusammenfassung auf Deutsch.
Fokussiere dich auf:
- Aktuelle Best Practices vergleichbarer Unternehmen
- Konkrete Beispiele aus der Praxis
- Aktuelle Entwicklungen und Urteile

Antworte IMMER auf Deutsch. Halte die Antwort kompakt (max. 300 Wörter).`;

  const userMessage = `Recherchiere zum Compliance-Thema: "${topic}"
Kontext: ${context}

Finde aktuelle Best Practices, Praxisbeispiele und relevante Entwicklungen.`;

  const messages: Anthropic.MessageParam[] = [{ role: 'user', content: userMessage }];

  let researchText = '';
  const sources: string[] = [];

  for (let turn = 0; turn < 8; turn++) {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 3 } as any],
      messages,
    });

    const textBlocks = response.content.filter((b): b is Anthropic.TextBlock => b.type === 'text');
    if (textBlocks.length > 0) {
      researchText = textBlocks.map((b) => b.text).join('');
    }

    // Collect search result URLs if available
    for (const block of response.content) {
      if (block.type === 'tool_use' && block.name === 'web_search') {
        // web_search tool invocation — no URLs yet
      }
      if ((block as any).type === 'tool_result') {
        // Try to extract URLs from search results
        const content = (block as any).content;
        if (typeof content === 'string') {
          const urls = content.match(/https?:\/\/[^\s"'<>]+/g) || [];
          sources.push(...urls.slice(0, 2));
        }
      }
    }

    if (response.stop_reason === 'end_turn') break;

    if (response.stop_reason === 'tool_use') {
      const toolUseBlocks = response.content.filter((b): b is Anthropic.ToolUseBlock => b.type === 'tool_use');
      messages.push({ role: 'assistant', content: response.content });
      const toolResults: Anthropic.ToolResultBlockParam[] = toolUseBlocks.map((t) => ({
        type: 'tool_result',
        tool_use_id: t.id,
        content: 'Suchanfrage wird verarbeitet...',
      }));
      messages.push({ role: 'user', content: toolResults });
    } else {
      break;
    }
  }

  return {
    summary: researchText || 'Keine Recherche-Ergebnisse verfügbar.',
    sources: [...new Set(sources)].slice(0, 3),
    disclaimer: 'Diese Recherche wurde automatisch von einer KI erstellt und ist NICHT expertengeprüft. Die Inhalte dienen der Orientierung und ersetzen keine rechtliche Beratung.',
  };
}
