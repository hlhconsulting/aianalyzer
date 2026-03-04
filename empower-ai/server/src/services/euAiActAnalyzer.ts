// EU AI Act Kritikalitätsprüfung – regelbasierte Logik
// Stufe 0 = Verbotskriterien (Art. 5) | Stufe 1 = K.O.-Kriterien | Stufe 2 = Risikoverstärker | Stufe 3 = Compliance-Tiefe

// ─── Schlüsselwort-Sets ───────────────────────────────────────────────────────

const KEYWORDS: Record<string, string[]> = {
  // Stufe 0: Art. 5 – Verbotene Praktiken
  verboten: [
    'social scoring', 'social credit', 'bürger scoring', 'staatliches scoring',
    'biometric mass surveillance', 'biometrische massenüberwachung',
    'real-time remote biometric', 'echtzeit biometrie öffentlich',
    'subliminal manipulation', 'unterschwellige manipulation', 'dark pattern',
    'emotion recognition workplace', 'emotionserkennung arbeitsplatz',
    'emotion recognition school', 'emotionserkennung schule',
    'predictive policing', 'predictive crime', 'verbrechensvorhersage',
  ],

  // Stufe 1: K.O.-Kriterien (Anhang III Hochrisiko-Domänen)
  decision: [
    'decision', 'entscheidung', 'automat', 'predict', 'prognose', 'forecast',
    'score', 'scoring', 'rank', 'ranking', 'recommend', 'empfehlung',
    'classify', 'klassifizier', 'approve', 'deny', 'reject', 'ablehnen',
    'credit', 'loan', 'darlehen', 'hiring', 'einstellun', 'bewerbung',
  ],
  highRiskDomain: [
    'infrastructure', 'infrastruktur', 'energy', 'energie', 'water', 'wasser',
    'transport', 'traffic', 'verkehr', 'grid', 'stromnetz',
    'education', 'bildung', 'school', 'schule', 'university', 'hochschule',
    'exam', 'prüfung', 'grade', 'note', 'zertifikat',
    'employment', 'beschäftigung', 'hiring', 'recruiting', 'hr ', 'personal',
    'workforce', 'arbeitsmarkt', 'bewerbung',
    'credit', 'insurance', 'versicherung', 'social benefit', 'sozialleistung',
    'healthcare', 'gesundheit', 'medical', 'medizin', 'hospital', 'klinik',
    'law enforcement', 'polizei', 'police', 'criminal', 'kriminal',
    'forensic', 'forensik', 'investigation', 'ermittlung',
    'migration', 'border', 'grenze', 'visa', 'asylum', 'asyl',
    'justice', 'justiz', 'court', 'gericht', 'sentencing', 'urteil',
    'election', 'wahl', 'voting', 'abstimmung',
  ],
  fundamentalRights: [
    'discrimination', 'diskriminierung', 'bias', 'fairness',
    'equal treatment', 'gleichbehandlung', 'human rights', 'menschenrecht',
    'dignity', 'würde', 'due process', 'rechtliches gehör',
    'profiling', 'manipulation', 'nudg',
  ],

  // Stufe 2: Risikoverstärker
  vulnerable: [
    'child', 'kinder', 'minor', 'minderjährig', 'elderly', 'senioren',
    'disability', 'behinderung', 'patient', 'mental health', 'psychiatr',
    'refugee', 'flüchtling', 'asylum', 'obdachlos', 'vulnerable', 'schutzbed',
  ],
  sensitiveData: [
    'biometric', 'biometri', 'fingerprint', 'face recognition', 'gesichtserkennung',
    'emotion', 'sentiment', 'health data', 'gesundheitsdaten', 'medical record',
    'genetic', 'genetisch', 'dna', 'political opinion', 'religion', 'sexual',
    'racial', 'ethnisch', 'personal data', 'personenbezogen',
    'gdpr', 'dsgvo', 'datenschutz', 'privacy', 'pii',
    'location', 'standort', 'tracking', 'surveillance', 'überwachung',
  ],
  autonomous: [
    'autonomous', 'autonom', 'automatic', 'automatisch', 'self-learning',
    'reinforcement', 'agent', 'autopilot', 'no human', 'ohne mensch',
    'real-time', 'echtzeit', 'unsupervised', 'unbeaufsichtigt',
    'fully automated', 'vollautomatisch', 'without review', 'ohne prüfung',
  ],
  scale: [
    'million', 'platform', 'plattform', 'marketplace', 'global', 'nationwide',
    'bundesweit', 'enterprise', 'konzern', 'public service', 'öffentlich',
    'saas', 'multi-tenant',
  ],

  // Stufe 3: Compliance-Tiefe
  blackBox: [
    'neural network', 'neuronales netz', 'deep learning', 'transformer',
    'llm', 'large language model', 'black box', 'blackbox', 'opaque',
    'embedding', 'gpt', 'bert', 'diffusion', 'generative', 'generativ',
  ],
  supplyChain: [
    'provider', 'anbieter', 'vendor', 'third party', 'drittanbieter',
    'open source', 'foundation model', 'gpai', 'api', 'sdk',
    'microservice', 'plugin', 'integration', 'wrapper', 'middleware',
  ],
  fragile: [
    'prototype', 'prototyp', 'beta', 'experimental', 'poc', 'proof of concept',
    'alpha', 'mvp', 'untested', 'ungetestet', 'no monitoring', 'kein monitoring',
    'legacy', 'deprecated', 'veraltet',
  ],
};

interface Category {
  id: string;
  label: string;
  stufe: 0 | 1 | 2 | 3;
  weight: number;
  articleRef: string;
}

const CATEGORIES: Category[] = [
  { id: 'verboten',          label: 'Verbotene Praktiken (Art. 5)',    stufe: 0, weight: 10, articleRef: 'Art. 5 EU AI Act' },
  { id: 'decision',          label: 'Automatisierte Entscheidungen',   stufe: 1, weight: 3,  articleRef: 'Anhang III, Art. 14' },
  { id: 'highRiskDomain',    label: 'Hochrisiko-Domäne (Anhang III)',  stufe: 1, weight: 3,  articleRef: 'Anhang III EU AI Act' },
  { id: 'fundamentalRights', label: 'Grundrechterelevanz',             stufe: 1, weight: 3,  articleRef: 'Art. 9, 10 EU AI Act' },
  { id: 'vulnerable',        label: 'Vulnerable Gruppen',              stufe: 2, weight: 2,  articleRef: 'Art. 9 EU AI Act' },
  { id: 'sensitiveData',     label: 'Sensible Personendaten',          stufe: 2, weight: 2,  articleRef: 'Art. 10, DSGVO' },
  { id: 'autonomous',        label: 'Hoher Autonomiegrad',             stufe: 2, weight: 2,  articleRef: 'Art. 14 EU AI Act' },
  { id: 'scale',             label: 'Systemische Reichweite',          stufe: 2, weight: 2,  articleRef: 'Art. 49 EU AI Act' },
  { id: 'blackBox',          label: 'Black-Box / fehlende Erklärbarkeit', stufe: 3, weight: 1, articleRef: 'Art. 13 EU AI Act' },
  { id: 'supplyChain',       label: 'Rollen in der KI-Lieferkette',    stufe: 3, weight: 1,  articleRef: 'Art. 25 EU AI Act' },
  { id: 'fragile',           label: 'Technische Unreife',              stufe: 3, weight: 1,  articleRef: 'Art. 15 EU AI Act' },
];

const ACTION_MAP: Record<string, string> = {
  verboten:          'Rechtliche Prüfung auf Verstoß gegen Art. 5 EU AI Act dringend erforderlich',
  highRiskDomain:    'Konformitätsbewertung nach Art. 43 EU AI Act durchführen',
  decision:          'Human-Oversight-Mechanismus implementieren (Art. 14)',
  sensitiveData:     'Daten-Governance und DSGVO-Compliance dokumentieren (Art. 10)',
  autonomous:        'Logging, Monitoring & Audit-Trail einrichten (Art. 12)',
  blackBox:          'Erklärbarkeitskonzept und technische Dokumentation erstellen (Art. 13)',
  vulnerable:        'Spezifische Risikobewertung für vulnerable Gruppen durchführen (Art. 9)',
  fundamentalRights: 'Grundrechte-Folgenabschätzung durchführen',
  fragile:           'Technische Reife, Tests und Qualitätsmanagementsystem nachweisen (Art. 15)',
  supplyChain:       'Verantwortlichkeiten in der KI-Lieferkette klären (Art. 25 ff.)',
  scale:             'EU-Datenbank-Registrierungspflicht prüfen (Art. 49)',
};

export type EuAiActLevel = 'VERBOTEN' | 'HOCHRISIKO' | 'ERHÖHT' | 'BEGRENZT' | 'MINIMAL' | 'NICHT_EINSCHÄTZBAR';

export interface EuAiActResult {
  classification: EuAiActLevel;
  reasoning: string;
}

export function analyzeEuAiAct(
  toolName: string,
  toolUrl: string,
  productDescription: string,
  aiSummary: string,
): EuAiActResult {
  const text = [toolName, toolUrl, productDescription, aiSummary].join(' ').toLowerCase();

  const hits: Record<string, boolean> = {};
  for (const cat of CATEGORIES) {
    hits[cat.id] = KEYWORDS[cat.id].some((kw) => text.includes(kw.toLowerCase()));
  }

  const stufe0Hits = CATEGORIES.filter((c) => c.stufe === 0 && hits[c.id]);
  const stufe1Hits = CATEGORIES.filter((c) => c.stufe === 1 && hits[c.id]);
  const stufe2Hits = CATEGORIES.filter((c) => c.stufe === 2 && hits[c.id]);
  const stufe3Hits = CATEGORIES.filter((c) => c.stufe === 3 && hits[c.id]);
  const allHits = [...stufe0Hits, ...stufe1Hits, ...stufe2Hits, ...stufe3Hits];

  // ── Klassifizierung ──────────────────────────────────────────────────────
  let classification: EuAiActLevel;
  if (stufe0Hits.length > 0) {
    classification = 'VERBOTEN';
  } else if (stufe1Hits.length >= 2) {
    classification = 'HOCHRISIKO';
  } else if (stufe1Hits.length === 1 || stufe2Hits.length >= 2) {
    classification = 'ERHÖHT';
  } else if (stufe2Hits.length === 1 || stufe3Hits.length >= 2) {
    classification = 'BEGRENZT';
  } else if (allHits.length > 0) {
    classification = 'MINIMAL';
  } else {
    classification = 'NICHT_EINSCHÄTZBAR';
  }

  // ── Begründungstext ──────────────────────────────────────────────────────
  const reasoning = buildReasoning(classification, stufe0Hits, stufe1Hits, stufe2Hits, stufe3Hits, allHits);

  return { classification, reasoning };
}

function buildReasoning(
  level: EuAiActLevel,
  s0: Category[], s1: Category[], s2: Category[], s3: Category[],
  all: Category[],
): string {
  if (level === 'NICHT_EINSCHÄTZBAR') {
    return 'Es konnten keine EU AI Act-relevanten Merkmale im analysierten Text identifiziert werden. Eine manuelle Prüfung wird empfohlen.';
  }

  const parts: string[] = [];

  // Einstufungssatz
  const levelTexts: Record<EuAiActLevel, string> = {
    VERBOTEN:           'Das Tool weist Merkmale auf, die auf einen möglichen Verstoß gegen Art. 5 EU AI Act (verbotene KI-Praktiken) hindeuten.',
    HOCHRISIKO:         'Das Tool erfüllt mehrere K.O.-Kriterien des EU AI Acts und ist als Hochrisiko-KI-System gemäß Anhang III einzustufen.',
    ERHÖHT:             'Das Tool weist erhöhte Risikokriterien auf, die auf eine Einordnung im oberen Risikobereich des EU AI Acts hindeuten.',
    BEGRENZT:           'Das Tool unterliegt begrenzten Risiken und fällt voraussichtlich unter die Transparenzpflichten nach Art. 50 EU AI Act.',
    MINIMAL:            'Das Tool zeigt minimale Risikohinweise im Sinne des EU AI Acts. Eine laufende Überwachung ist dennoch empfehlenswert.',
    NICHT_EINSCHÄTZBAR: '',
  };
  parts.push(levelTexts[level]);

  // Erkannte Kriterien
  if (s0.length > 0) {
    parts.push(`Kritische Merkmale (Art. 5): ${s0.map((c) => c.label).join(', ')}.`);
  }
  if (s1.length > 0) {
    const refs = s1.map((c) => c.articleRef).filter((v, i, a) => a.indexOf(v) === i);
    parts.push(`K.O.-Kriterien erkannt: ${s1.map((c) => c.label).join(', ')} (${refs.join(', ')}).`);
  }
  if (s2.length > 0) {
    parts.push(`Risikoverstärker: ${s2.map((c) => c.label).join(', ')}.`);
  }

  // Top-Maßnahmen (max. 2)
  const topActions = all
    .filter((c) => ACTION_MAP[c.id])
    .slice(0, 2)
    .map((c) => ACTION_MAP[c.id]);
  if (topActions.length > 0) {
    parts.push(`Handlungsbedarf: ${topActions.join('; ')}.`);
  }

  return parts.join(' ');
}
