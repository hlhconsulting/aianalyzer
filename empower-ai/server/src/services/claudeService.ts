import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface ToolAnalysis {
  productDescription: string;
  summary: string;
  riskLevel: 'gering' | 'mittel' | 'hoch';
  mitigations: string[];
}

export interface ScaleValues {
  scale1: number | null;
  scale2: number | null;
  scale3: number | null;
  scale4: number | null;
  scale5: number | null;
}

function extractTextFromContent(content: Anthropic.ContentBlock[]): string {
  return content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('');
}

function parseJson(text: string): ToolAnalysis | null {
  const candidates = [
    text.trim(),
    text.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim(),
    (() => { const m = text.match(/\{[\s\S]*\}/); return m ? m[0] : null; })(),
  ];
  for (const c of candidates) {
    if (!c) continue;
    try {
      const p = JSON.parse(c) as ToolAnalysis;
      if (p.summary && p.riskLevel) return p;
    } catch { /* try next */ }
  }
  return null;
}

function buildResult(parsed: any, weightedAvg: number): ToolAnalysis {
  return {
    productDescription: parsed.productDescription || '',
    summary: parsed.summary,
    riskLevel: (['gering', 'mittel', 'hoch'].includes(parsed.riskLevel)
      ? parsed.riskLevel
      : weightedAvg <= 2.0 ? 'gering' : weightedAvg <= 3.5 ? 'mittel' : 'hoch') as 'gering' | 'mittel' | 'hoch',
    mitigations: Array.isArray(parsed.mitigations) ? parsed.mitigations.slice(0, 4) : [],
  };
}

export async function analyzeToolWithClaude(
  toolName: string,
  toolUrl: string,
  weightedAvg: number,
  scales: ScaleValues
): Promise<ToolAnalysis> {
  const scaleLines = [
    `S1 (Entscheidungen über Menschen): ${scales.scale1 ?? '–'}/5`,
    `S2 (Nachvollziehbarkeit/Erklärbarkeit): ${scales.scale2 ?? '–'}/5`,
    `S3 (Sicherheitsrisiken): ${scales.scale3 ?? '–'}/5`,
    `S4 (Verarbeitung sensibler Daten): ${scales.scale4 ?? '–'}/5`,
    `S5 (Rechtliche/Compliance-Risiken): ${scales.scale5 ?? '–'}/5`,
  ].join('\n');

  const prompt = `Du analysierst das IT-Tool "${toolName}"${toolUrl ? ` (${toolUrl})` : ''} auf KI-Risiken für den Unternehmenseinsatz.

Führe zunächst eine Web-Recherche durch:
- Welche KI-Funktionen nutzt das Tool (z. B. LLMs, Predictive Analytics, Computer Vision)?
- Welche bekannten Datenschutz- oder Sicherheitsrisiken gibt es?
- Gibt es eine Einstufung nach dem EU AI Act oder anderen Regulierungen?

Interne Risikobewertung der Fachabteilungen (Skala 1–5, 1 = trifft überhaupt nicht zu, 3 = Unklar, 5 = trifft stark zu):
${scaleLines}
Gewichteter Durchschnittsscore: ${weightedAvg.toFixed(2)}

Kombiniere deine Rechercheergebnisse mit den internen Scores zu einer Risikoeinschätzung.
Antworte NUR mit folgendem JSON-Objekt, ohne Markdown und ohne zusätzlichen Text:
{
  "productDescription": "2–3 Sätze auf Deutsch: Was macht das Tool? Welche konkreten KI-Funktionen (z.B. LLM, Bildgenerierung, Predictive Analytics) nutzt es? Klar und sachlich.",
  "summary": "3–5 Sätze auf Deutsch zur KI-Kritikalität des Tools, basierend auf Recherche und internen Scores",
  "riskLevel": "gering",
  "mitigations": [
    "Konkrete Maßnahme 1 auf Deutsch",
    "Konkrete Maßnahme 2 auf Deutsch",
    "Konkrete Maßnahme 3 auf Deutsch",
    "Konkrete Maßnahme 4 auf Deutsch"
  ]
}
Für riskLevel wähle: gering (Score ≤ 2,0), mittel (Score ≤ 3,5), hoch (Score > 3,5) — aber beachte auch die Recherche.`;

  const messages: Anthropic.MessageParam[] = [
    { role: 'user', content: prompt },
  ];

  const maxRetries = 3;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 4096,
        messages,
      });

      const finalText = extractTextFromContent(response.content);
      const parsed = parseJson(finalText);
      if (!parsed) throw new Error(`JSON konnte nicht extrahiert werden. Response: ${finalText.slice(0, 200)}`);

      return buildResult(parsed, weightedAvg);

    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[Claude API] Versuch ${attempt}/${maxRetries} für "${toolName}" fehlgeschlagen: ${errMsg}`);
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, attempt * 3000)); // 3s, dann 6s
      } else {
        // Alle Versuche fehlgeschlagen — Fallback zurückgeben
        console.error(`[Claude API] Endgültig fehlgeschlagen für "${toolName}":`, errMsg);
        const level: 'gering' | 'mittel' | 'hoch' =
          weightedAvg <= 2.0 ? 'gering' : weightedAvg <= 3.5 ? 'mittel' : 'hoch';
        return {
          productDescription: '',
          summary: `Analyse-Fehler nach ${maxRetries} Versuchen: ${errMsg.slice(0, 200)}`,
          riskLevel: level,
          mitigations: [
            'Regelmäßige Überprüfung der KI-generierten Ausgaben durch Fachpersonal',
            'Schulung der Mitarbeiter im verantwortungsvollen Umgang mit KI-Tools',
            'Dokumentation aller KI-gestützten Entscheidungsprozesse',
            'Etablierung klarer Eskalationspfade bei fehlerhaften KI-Ausgaben',
          ].slice(0, level === 'gering' ? 2 : level === 'mittel' ? 3 : 4),
        };
      }
    }
  }

  // TypeScript-Pflicht: wird nie erreicht
  throw new Error('Unreachable');
}
