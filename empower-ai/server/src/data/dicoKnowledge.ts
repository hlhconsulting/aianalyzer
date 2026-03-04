export interface Mitigation {
  id: string;
  title: string;
  description: string;
  effort: 'gering' | 'mittel' | 'hoch';
}

export interface DicoRisk {
  id: string;
  title: string;
  description: string;
  regulations: string[];
  mitigations: Mitigation[];
}

export interface DicoCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  risks: DicoRisk[];
}

export const dicoKnowledge: DicoCategory[] = [
  {
    id: 'governance',
    title: 'KI-Governance & Verantwortlichkeit',
    description: 'Strukturen und Prozesse zur Steuerung und Verantwortung beim KI-Einsatz im Unternehmen.',
    icon: '🏛️',
    risks: [
      {
        id: 'governance-1',
        title: 'Fehlende KI-Verantwortlichkeiten',
        description: 'Ohne klar definierte Rollen und Verantwortlichkeiten für KI-Systeme besteht das Risiko, dass Entscheidungen nicht nachvollzogen werden können, Fehler unentdeckt bleiben und regulatorische Anforderungen nicht erfüllt werden.',
        regulations: ['EU AI Act Art. 16', 'EU AI Act Art. 26', 'ISO/IEC 42001'],
        mitigations: [
          {
            id: 'gov-1-m1',
            title: 'KI-Verantwortliche benennen',
            description: 'Ernennen Sie einen KI-Beauftragten (AI Officer) oder definieren Sie KI-Verantwortliche je Fachbereich. Dokumentieren Sie Zuständigkeiten schriftlich in einer RACI-Matrix.',
            effort: 'gering',
          },
          {
            id: 'gov-1-m2',
            title: 'KI-Governance-Richtlinie einführen',
            description: 'Erstellen Sie eine unternehmensweite KI-Richtlinie, die Einsatzbereiche, Genehmigungsprozesse, Eskalationswege und Sanktionen bei Verstößen regelt.',
            effort: 'mittel',
          },
          {
            id: 'gov-1-m3',
            title: 'KI-Komitee einrichten',
            description: 'Etablieren Sie ein interdisziplinäres KI-Komitee (Recht, IT, Fachbereich, Datenschutz), das KI-Projekte vor Einführung genehmigt und regelmäßig überprüft.',
            effort: 'hoch',
          },
        ],
      },
      {
        id: 'governance-2',
        title: 'Unzureichendes KI-Risikomanagement',
        description: 'Ohne systematische Risikobewertung vor und während des KI-Einsatzes können Schäden für Mitarbeitende, Kunden oder das Unternehmen entstehen, die hätten verhindert werden können.',
        regulations: ['EU AI Act Art. 9', 'DSGVO Art. 35 (DSFA)', 'ISO 31000'],
        mitigations: [
          {
            id: 'gov-2-m1',
            title: 'KI-Risikoregister aufbauen',
            description: 'Führen Sie ein Risikoregister, das alle eingesetzten KI-Systeme, ihre Risikoeinstufung (gering/mittel/hoch) und zugehörige Maßnahmen dokumentiert. Halbjährlich aktualisieren.',
            effort: 'mittel',
          },
          {
            id: 'gov-2-m2',
            title: 'Risikobewertung vor Einführung',
            description: 'Führen Sie vor jeder neuen KI-Einführung eine strukturierte Risikobewertung durch. Nutzen Sie Checklisten wie den DICO-Katalog oder EU AI Act Anhang III.',
            effort: 'gering',
          },
        ],
      },
    ],
  },
  {
    id: 'datenschutz',
    title: 'Datenschutz & DSGVO-Compliance',
    description: 'Schutz personenbezogener Daten beim Einsatz von KI-Systemen gemäß DSGVO und nationalem Datenschutzrecht.',
    icon: '🔐',
    risks: [
      {
        id: 'ds-1',
        title: 'Unzulässige Verarbeitung personenbezogener Daten',
        description: 'KI-Systeme verarbeiten häufig personenbezogene Daten ohne ausreichende Rechtsgrundlage oder ohne dass Betroffene ausreichend informiert wurden. Dies führt zu DSGVO-Verstößen mit Bußgeldern bis 4% des weltweiten Jahresumsatzes.',
        regulations: ['DSGVO Art. 5', 'DSGVO Art. 6', 'DSGVO Art. 13/14'],
        mitigations: [
          {
            id: 'ds-1-m1',
            title: 'Rechtsgrundlage prüfen und dokumentieren',
            description: 'Für jeden KI-Anwendungsfall: Rechtsgrundlage gemäß Art. 6 DSGVO bestimmen (Einwilligung, Vertrag, berechtigtes Interesse etc.) und im Verzeichnis der Verarbeitungstätigkeiten (VVT) dokumentieren.',
            effort: 'gering',
          },
          {
            id: 'ds-1-m2',
            title: 'Datenschutz-Folgenabschätzung durchführen',
            description: 'Bei Hochrisiko-Verarbeitungen (automatisierte Entscheidungen, Profiling, Verarbeitung besonderer Datenkategorien) eine DSFA gemäß Art. 35 DSGVO durchführen und dokumentieren.',
            effort: 'hoch',
          },
          {
            id: 'ds-1-m3',
            title: 'Privacy by Design implementieren',
            description: 'KI-Systeme von Beginn an datenschutzfreundlich gestalten: Datensparsamkeit, Pseudonymisierung, Zugriffskontrollen, automatische Löschfristen einbauen.',
            effort: 'mittel',
          },
        ],
      },
      {
        id: 'ds-2',
        title: 'Drittlandtransfers ohne Schutzmaßnahmen',
        description: 'Viele KI-Dienste (insb. US-Anbieter) übertragen Daten in Drittländer. Ohne geeignete Garantien (SCCs, Adequacy Decision) sind solche Transfers rechtswidrig.',
        regulations: ['DSGVO Art. 44-49', 'DSGVO Art. 28'],
        mitigations: [
          {
            id: 'ds-2-m1',
            title: 'Datenflussanalyse durchführen',
            description: 'Kartieren Sie alle Datentransfers zu KI-Anbietern: Welche Daten gehen wohin? In welche Länder? Prüfen Sie für jedes Drittland die rechtliche Basis des Transfers.',
            effort: 'mittel',
          },
          {
            id: 'ds-2-m2',
            title: 'Standardvertragsklauseln abschließen',
            description: 'Schließen Sie mit allen KI-Anbietern in Drittländern aktualisierte EU-Standardvertragsklauseln (SCCs, Stand 2021) ab und ergänzen Sie diese ggf. durch zusätzliche technische Maßnahmen.',
            effort: 'gering',
          },
        ],
      },
    ],
  },
  {
    id: 'transparenz',
    title: 'Transparenz & Erklärbarkeit',
    description: 'Nachvollziehbarkeit von KI-Entscheidungen für Betroffene, Mitarbeitende und Aufsichtsbehörden.',
    icon: '🔍',
    risks: [
      {
        id: 'trans-1',
        title: 'Intransparente KI-Entscheidungen (Black Box)',
        description: 'Wenn KI-Systeme Entscheidungen treffen, ohne dass diese erklärt werden können, verlieren Betroffene das Recht auf Erklärung (Art. 22 DSGVO), und das Unternehmen kann Fehlentscheidungen nicht begründen oder korrigieren.',
        regulations: ['DSGVO Art. 22', 'EU AI Act Art. 13', 'EU AI Act Art. 14'],
        mitigations: [
          {
            id: 'trans-1-m1',
            title: 'Erklärbarkeitstools einsetzen',
            description: 'Nutzen Sie Explainability-Methoden wie SHAP, LIME oder integrierte Modell-Erklärungen, um KI-Entscheidungen für Endnutzer und Auditoren verständlich zu machen.',
            effort: 'hoch',
          },
          {
            id: 'trans-1-m2',
            title: 'Benutzerinformation über KI-Einsatz',
            description: 'Informieren Sie Betroffene klar und verständlich darüber, dass eine KI-Unterstützung oder -Entscheidung stattfindet (z.B. in der Datenschutzerklärung, im Prozess selbst).',
            effort: 'gering',
          },
          {
            id: 'trans-1-m3',
            title: 'Menschliche Überprüfbarkeit sicherstellen',
            description: 'Etablieren Sie Prozesse, bei denen ein Mensch jede KI-gestützte Entscheidung mit wesentlicher Auswirkung überprüfen und ggf. überstimmen kann. Dokumentieren Sie diese Prozesse.',
            effort: 'mittel',
          },
        ],
      },
      {
        id: 'trans-2',
        title: 'Fehlende KI-Kennzeichnung',
        description: 'Wenn KI-generierte Inhalte (Texte, Bilder, Empfehlungen) nicht als solche gekennzeichnet sind, entstehen Risiken für Täuschung, Vertrauensverlust und regulatorische Verstöße.',
        regulations: ['EU AI Act Art. 50', 'UWG §5a (Irreführung)'],
        mitigations: [
          {
            id: 'trans-2-m1',
            title: 'Kennzeichnungspflicht einführen',
            description: 'Führen Sie eine verbindliche Unternehmensrichtlinie ein: Alle extern kommunizierten KI-generierten oder KI-unterstützten Inhalte müssen als solche kenntlich gemacht werden.',
            effort: 'gering',
          },
          {
            id: 'trans-2-m2',
            title: 'Wasserzeichen und technische Kennzeichnung',
            description: 'Prüfen Sie technische Kennzeichnungsmöglichkeiten (z.B. C2PA-Standard für Bilder, Metadaten-Tagging) für KI-generierte Inhalte.',
            effort: 'mittel',
          },
        ],
      },
    ],
  },
  {
    id: 'bias',
    title: 'Bias & Fairness',
    description: 'Vermeidung diskriminierender KI-Entscheidungen und Sicherstellung fairer Behandlung aller Gruppen.',
    icon: '⚖️',
    risks: [
      {
        id: 'bias-1',
        title: 'Diskriminierende KI-Algorithmen',
        description: 'KI-Modelle können systematische Verzerrungen (Bias) aus Trainingsdaten übernehmen und zu diskriminierenden Ergebnissen führen – z.B. bei Einstellungsprozessen, Kreditvergabe oder Leistungsbeurteilung.',
        regulations: ['AGG (Allgemeines Gleichbehandlungsgesetz)', 'EU AI Act Art. 10', 'DSGVO Art. 22 Abs. 3'],
        mitigations: [
          {
            id: 'bias-1-m1',
            title: 'Bias-Audits durchführen',
            description: 'Beauftragen Sie regelmäßige Bias-Audits des KI-Systems durch interne oder externe Experten. Analysieren Sie Entscheidungsverteilungen über verschiedene demographische Gruppen.',
            effort: 'hoch',
          },
          {
            id: 'bias-1-m2',
            title: 'Diverse Trainingsdaten sicherstellen',
            description: 'Überprüfen Sie beim Einsatz von KI-Systemen, ob der Anbieter diverse und repräsentative Trainingsdaten verwendet. Fordern Sie entsprechende Dokumentation (Model Cards) an.',
            effort: 'mittel',
          },
          {
            id: 'bias-1-m3',
            title: 'Beschwerdemechanismus einrichten',
            description: 'Richten Sie einen zugänglichen Beschwerdeweg ein, über den Betroffene mutmaßlich diskriminierende KI-Entscheidungen melden können. Verpflichten Sie sich zur Überprüfung innerhalb definierter Fristen.',
            effort: 'gering',
          },
        ],
      },
    ],
  },
  {
    id: 'itsicherheit',
    title: 'IT-Sicherheit & Cyberrisiken',
    description: 'Schutz von KI-Systemen vor Angriffen, Manipulation und Datenverlust.',
    icon: '🛡️',
    risks: [
      {
        id: 'its-1',
        title: 'Adversarial Attacks & Prompt Injection',
        description: 'KI-Systeme können durch manipulierte Eingaben (Adversarial Inputs, Prompt Injection bei LLMs) zu falschen oder schädlichen Ausgaben verleitet werden. Dies gefährdet die Integrität von Entscheidungen und kann zu Datenlecks führen.',
        regulations: ['EU AI Act Art. 15', 'BSI-Grundschutz OPS.1.1.5', 'ISO/IEC 27001'],
        mitigations: [
          {
            id: 'its-1-m1',
            title: 'Input-Validierung implementieren',
            description: 'Implementieren Sie serverseitige Validierung und Filterung aller Eingaben an KI-Systeme. Begrenzen Sie Eingabelängen, erlaubte Zeichen und Kontextquellen.',
            effort: 'mittel',
          },
          {
            id: 'its-1-m2',
            title: 'KI-spezifisches Penetrationstesting',
            description: 'Führen Sie mindestens jährlich KI-spezifische Sicherheitstests durch (Red Teaming, Adversarial Testing). Dokumentieren Sie Ergebnisse und verfolgen Sie Maßnahmen.',
            effort: 'hoch',
          },
          {
            id: 'its-1-m3',
            title: 'Monitoring und Anomalieerkennung',
            description: 'Implementieren Sie ein Monitoring-System, das ungewöhnliche Nutzungsmuster, auffällige Ausgaben oder Angriffssignaturen erkennt und Alarm schlägt.',
            effort: 'mittel',
          },
        ],
      },
      {
        id: 'its-2',
        title: 'Datenverlust durch KI-Nutzung',
        description: 'Mitarbeitende geben versehentlich vertrauliche Unternehmensdaten in öffentliche KI-Systeme (z.B. ChatGPT) ein. Diese Daten können für Modelltraining genutzt oder Dritten zugänglich werden.',
        regulations: ['DSGVO Art. 32', 'GeschGehG (Geschäftsgeheimnisgesetz)', 'ISO/IEC 27001'],
        mitigations: [
          {
            id: 'its-2-m1',
            title: 'KI-Nutzungsrichtlinie kommunizieren',
            description: 'Erstellen und kommunizieren Sie eine klare Richtlinie: Welche Daten dürfen in welche KI-Systeme eingegeben werden? Sensibilisieren Sie alle Mitarbeitenden durch Schulungen.',
            effort: 'gering',
          },
          {
            id: 'its-2-m2',
            title: 'Technische DLP-Maßnahmen',
            description: 'Prüfen Sie den Einsatz von Data Loss Prevention (DLP)-Tools, die das Einfügen klassifizierter Daten in externe KI-Dienste erkennen und blockieren.',
            effort: 'hoch',
          },
        ],
      },
    ],
  },
  {
    id: 'aufsicht',
    title: 'Menschliche Aufsicht & Kontrolle',
    description: 'Sicherstellung ausreichender menschlicher Kontrolle über KI-Entscheidungen und -Prozesse.',
    icon: '👁️',
    risks: [
      {
        id: 'auf-1',
        title: 'Vollautomatisierte Entscheidungen ohne Kontrollmöglichkeit',
        description: 'Wenn KI-Systeme Entscheidungen mit erheblichen Auswirkungen auf Personen vollautomatisch treffen, ohne dass ein Mensch eingreifen kann, verletzt dies sowohl DSGVO Art. 22 als auch das Prinzip der menschlichen Aufsicht im EU AI Act.',
        regulations: ['DSGVO Art. 22', 'EU AI Act Art. 14', 'EU AI Act Erwägungsgrund 48'],
        mitigations: [
          {
            id: 'auf-1-m1',
            title: 'Human-in-the-Loop einführen',
            description: 'Implementieren Sie bei allen KI-Entscheidungen mit erheblichen Auswirkungen auf Personen einen Bestätigungsschritt durch einen Menschen, bevor die Entscheidung wirksam wird.',
            effort: 'mittel',
          },
          {
            id: 'auf-1-m2',
            title: 'Widerspruchsrecht implementieren',
            description: 'Stellen Sie sicher, dass Betroffene das Recht haben, automatisierte Entscheidungen anzufechten und eine menschliche Überprüfung zu verlangen. Implementieren Sie hierfür einen klar beschriebenen Prozess.',
            effort: 'gering',
          },
        ],
      },
      {
        id: 'auf-2',
        title: 'Automation Bias bei Mitarbeitenden',
        description: 'Mitarbeitende neigen dazu, KI-Empfehlungen unkritisch zu folgen (Automation Bias), auch wenn diese falsch sind. Dies verringert die tatsächliche menschliche Kontrolle trotz formal vorhandener Überprüfungsschritte.',
        regulations: ['EU AI Act Art. 14 Abs. 4', 'ISO/IEC 42001 Kap. 6.1.2'],
        mitigations: [
          {
            id: 'auf-2-m1',
            title: 'Schulung zu kritischem KI-Umgang',
            description: 'Schulen Sie alle Mitarbeitenden, die mit KI-Empfehlungen arbeiten, im kritischen Umgang: Wann sollte man zweifeln? Wie überprüft man KI-Ausgaben? Welche Fehler machen KI-Systeme typischerweise?',
            effort: 'gering',
          },
          {
            id: 'auf-2-m2',
            title: 'Abweichungsquoten monitoren',
            description: 'Messen Sie, wie häufig Mitarbeitende KI-Empfehlungen überstimmen. Sehr niedrige Abweichungsquoten können auf Automation Bias hindeuten. Setzen Sie Mindestquoten für Überprüfungen.',
            effort: 'mittel',
          },
        ],
      },
    ],
  },
  {
    id: 'dokumentation',
    title: 'Dokumentation & Nachweispflichten',
    description: 'Vollständige Dokumentation des KI-Einsatzes für interne und externe Nachweiszwecke.',
    icon: '📋',
    risks: [
      {
        id: 'dok-1',
        title: 'Unvollständige technische Dokumentation',
        description: 'Der EU AI Act verlangt für Hochrisiko-KI-Systeme umfangreiche technische Dokumentation. Fehlt diese, drohen Bußgelder und der Vertrieb/Einsatz kann untersagt werden.',
        regulations: ['EU AI Act Art. 11', 'EU AI Act Anhang IV', 'EU AI Act Art. 16 lit. b)'],
        mitigations: [
          {
            id: 'dok-1-m1',
            title: 'Technische Dokumentation aufbauen',
            description: 'Erstellen Sie gemäß EU AI Act Anhang IV eine technische Dokumentation für jedes Hochrisiko-KI-System. Nutzen Sie Vorlagen von Standardisierungsgremien oder Anbieter-Dokumentation als Basis.',
            effort: 'hoch',
          },
          {
            id: 'dok-1-m2',
            title: 'KI-Systemverzeichnis führen',
            description: 'Führen Sie ein internes Register aller eingesetzten KI-Systeme mit Risikoklassifizierung, Anbieterinformationen, Einsatzzweck und Dokumentationsstatus. Quartalsweise aktualisieren.',
            effort: 'mittel',
          },
        ],
      },
      {
        id: 'dok-2',
        title: 'Fehlende Protokollierung von KI-Entscheidungen',
        description: 'Ohne Protokollierung können KI-Entscheidungen im Nachhinein nicht nachvollzogen, geprüft oder angefochten werden. Dies erschwert Audits und verhindert die Erfüllung von Auskunftspflichten.',
        regulations: ['EU AI Act Art. 12', 'DSGVO Art. 5 Abs. 2 (Rechenschaftspflicht)'],
        mitigations: [
          {
            id: 'dok-2-m1',
            title: 'Automatisches Audit-Log implementieren',
            description: 'Implementieren Sie automatisierte Protokollierung aller relevanten KI-Entscheidungen: Zeitstempel, Eingaben (pseudonymisiert), Ausgaben, entscheidende Faktoren, menschliche Übersteuerungen.',
            effort: 'mittel',
          },
          {
            id: 'dok-2-m2',
            title: 'Aufbewahrungsfristen definieren',
            description: 'Legen Sie Aufbewahrungsfristen für KI-Protokolle fest (mind. 5 Jahre für Hochrisiko-Systeme gemäß EU AI Act) und implementieren Sie automatische Löschung nach Ablauf.',
            effort: 'gering',
          },
        ],
      },
    ],
  },
  {
    id: 'euaiact',
    title: 'EU AI Act Compliance',
    description: 'Einhaltung der Anforderungen der EU-KI-Verordnung (EU AI Act), die ab 2025/2026 schrittweise in Kraft tritt.',
    icon: '🇪🇺',
    risks: [
      {
        id: 'eu-1',
        title: 'Falsche Risikoklassifizierung des KI-Systems',
        description: 'Unternehmen unterschätzen die Risikoklasse ihrer KI-Systeme (minimal, begrenzt, hoch, inakzeptabel). Eine falsche Einstufung führt dazu, dass gesetzlich vorgeschriebene Maßnahmen nicht ergriffen werden – mit erheblichen Bußgeldrisiken.',
        regulations: ['EU AI Act Art. 6', 'EU AI Act Anhang III', 'EU AI Act Art. 5 (Verbote)'],
        mitigations: [
          {
            id: 'eu-1-m1',
            title: 'Risikoklassifizierung systematisch vornehmen',
            description: 'Prüfen Sie jeden KI-Anwendungsfall anhand von EU AI Act Art. 5 (verbotene Praktiken), Anhang III (Hochrisiko-Katalog) und Art. 50 (Transparenzpflichten). Nutzen Sie den EU-AI-Act-Compliance-Checker der EU-Kommission.',
            effort: 'mittel',
          },
          {
            id: 'eu-1-m2',
            title: 'Rechtliche Beratung einholen',
            description: 'Beauftragen Sie für die Erst-Klassifizierung externe Rechtsberatung mit EU AI Act-Expertise. Dies schützt vor Haftungsrisiken durch Fehlklassifizierung.',
            effort: 'gering',
          },
        ],
      },
      {
        id: 'eu-2',
        title: 'Hochrisiko-KI ohne Konformitätsbewertung',
        description: 'Hochrisiko-KI-Systeme dürfen nur eingesetzt werden, wenn eine Konformitätsbewertung (Conformity Assessment) erfolgreich abgeschlossen wurde und ggf. eine CE-Kennzeichnung vorliegt.',
        regulations: ['EU AI Act Art. 43', 'EU AI Act Art. 48', 'EU AI Act Art. 49'],
        mitigations: [
          {
            id: 'eu-2-m1',
            title: 'Konformitätsbewertung beauftragen',
            description: 'Für selbst entwickelte Hochrisiko-KI-Systeme: Konformitätsbewertung gemäß EU AI Act Art. 43 durchführen (intern oder durch benannte Stelle). Für zugekaufte Systeme: Konformitätsdokumentation vom Anbieter anfordern.',
            effort: 'hoch',
          },
          {
            id: 'eu-2-m2',
            title: 'Anbieter-Compliance prüfen',
            description: 'Fordern Sie von KI-Anbietern schriftlich nach, ob ihr System als Hochrisiko-KI eingestuft wird und welche Konformitätsnachweise vorliegen. Nehmen Sie dies in Vertragsverhandlungen auf.',
            effort: 'gering',
          },
          {
            id: 'eu-2-m3',
            title: 'Zeitplan für EU AI Act erstellen',
            description: 'Erstellen Sie einen unternehmensspezifischen Umsetzungsfahrplan unter Berücksichtigung der Inkrafttretensdaten: Verbote (Feb 2025), Hochrisiko (Aug 2026), GPAI (Aug 2025).',
            effort: 'mittel',
          },
        ],
      },
    ],
  },
];

export function getAllCategories(): Omit<DicoCategory, 'risks'>[] {
  return dicoKnowledge.map(({ risks: _risks, ...cat }) => cat);
}

export function getCategoryById(id: string): DicoCategory | undefined {
  return dicoKnowledge.find((c) => c.id === id);
}

export function getRiskById(categoryId: string, riskId: string): DicoRisk | undefined {
  return getCategoryById(categoryId)?.risks.find((r) => r.id === riskId);
}
