import fs from 'node:fs';
import path from 'node:path';

export const REQUIRED_PILLARS = ['Conversion', 'AOV', 'Retention', 'Acquisition', 'Performance'];
export const REQUIRED_EXPERIMENT_FIELDS = [
  'Pillar', 'Affected surface', 'URL', 'Evidence', 'Hypothesis', 'Primary change', 'Primary KPI', 'Decision rule', 'Expected lift', 'Confidence'
];

export function extractSection(markdown, heading) {
  const lines = markdown.split('\n');
  const wanted = heading.trim().toLowerCase();
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (/^##\s+/.test(line) && !/^###/.test(line)) {
      const name = line.replace(/^##\s+/, '').trim().toLowerCase();
      if (name === wanted) {
        start = i + 1;
        break;
      }
    }
  }
  if (start === -1) return '';
  let end = lines.length;
  for (let i = start; i < lines.length; i++) {
    const line = lines[i].trim();
    if (/^##\s+/.test(line) && !/^###/.test(line)) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join('\n').trim();
}

export function parseExperiments(markdown) {
  const section = extractSection(markdown, 'Proposed experiments');
  if (!section) return [];
  const matches = [...section.matchAll(/^###\s+(exp-[a-z0-9-]+)\s+[—-]\s+(.+)$/gim)];
  return matches.map((match, index) => {
    const start = match.index;
    const end = index + 1 < matches.length ? matches[index + 1].index : section.length;
    const block = section.slice(start, end).trim();
    const fields = {};
    for (const field of REQUIRED_EXPERIMENT_FIELDS) {
      const valueMatch = block.match(new RegExp(`^\\*\\*${field}:\\*\\*[ \\t]*(.*)$`, 'im'));
      fields[field] = valueMatch ? valueMatch[1].trim() : '';
    }
    return { expId: match[1], title: match[2].trim(), block, fields };
  });
}

export function parseMarkdownTableRows(section) {
  return section
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.startsWith('|') && line.endsWith('|'))
    .filter(line => !/^\|\s*-+/.test(line))
    .slice(1);
}

function addFailure(failures, code, detail, severity = 'hard') {
  failures.push({ code, detail, severity });
}

export function evaluateReportMarkdown(markdown, options = {}) {
  const failures = [];
  const warnings = [];
  const requiredSections = ['Executive summary', 'Proposed experiments', 'Competitor analysis', 'Technical checks'];
  const sections = Object.fromEntries(requiredSections.map(section => [section, extractSection(markdown, section)]));

  for (const section of requiredSections) {
    if (!sections[section]) addFailure(failures, 'section_missing', `Missing section: ${section}`);
  }

  const paragraphs = sections['Executive summary'] ? sections['Executive summary'].split(/\n\s*\n/).filter(p => p.trim()) : [];
  if (paragraphs.length < 2 || paragraphs.length > 3) addFailure(failures, 'summary_length', `Executive summary should be 2-3 paragraphs; found ${paragraphs.length}.`);

  const experiments = parseExperiments(markdown);
  if (experiments.length !== 10) addFailure(failures, 'experiment_count', `Expected 10 experiments; found ${experiments.length}.`);

  const pillars = new Set();
  for (const experiment of experiments) {
    for (const field of REQUIRED_EXPERIMENT_FIELDS) {
      if (!experiment.fields[field]) addFailure(failures, 'missing_field', `${experiment.expId} missing ${field}.`);
    }
    if (experiment.fields.Pillar) pillars.add(experiment.fields.Pillar);
    const evidence = experiment.fields.Evidence || '';
    if (!evidence || (!/https?:\/\//i.test(evidence) && !/artifacts\//i.test(evidence) && !/screenshots\//i.test(evidence))) {
      addFailure(failures, 'uncited_claim', `${experiment.expId} has no screenshot path or URL evidence.`);
    }
    if (options.checkArtifactExists && /(?:^|\s)(artifacts\/[^\s)]+)/i.test(evidence)) {
      const rel = evidence.match(/(?:^|\s)(artifacts\/[^\s)]+)/i)?.[1];
      if (rel && !fs.existsSync(path.resolve(options.cwd || process.cwd(), rel))) {
        addFailure(failures, 'missing_artifact', `${experiment.expId} evidence path not found: ${rel}`);
      }
    }
    if (/\b(improve|optimize|make better)\b/i.test(experiment.title) && experiment.block.length < 700) {
      warnings.push({ code: 'generic_experiment', detail: `${experiment.expId} may be too generic.` });
    }
  }

  const missingPillars = REQUIRED_PILLARS.filter(pillar => !pillars.has(pillar));
  if (missingPillars.length) addFailure(failures, 'pillar_gap', `Missing pillars: ${missingPillars.join(', ')}.`);

  const competitorRows = parseMarkdownTableRows(sections['Competitor analysis'] || '');
  if (competitorRows.length < 3) addFailure(failures, 'competitor_rows', `Expected 3-4 competitor rows; found ${competitorRows.length}.`);

  const technicalRows = parseMarkdownTableRows(sections['Technical checks'] || '');
  if (technicalRows.length < 12) addFailure(failures, 'technical_checks_count', `Expected roughly 15 technical checks; found ${technicalRows.length}.`);
  for (const [index, row] of technicalRows.entries()) {
    if (!/\|\s*(Pass|Warn|Fail)\s*\|/i.test(row)) addFailure(failures, 'technical_check_status', `Technical check row ${index + 1} lacks Pass/Warn/Fail status.`);
  }

  const specificityScore = scoreSpecificity(markdown, experiments);
  const hardGatePassed = failures.filter(f => f.severity === 'hard').length === 0;
  return {
    hardGatePassed,
    score: hardGatePassed ? specificityScore : Math.min(59, specificityScore),
    summary: {
      experimentCount: experiments.length,
      missingPillars,
      competitorRows: competitorRows.length,
      technicalRows: technicalRows.length,
      warningCount: warnings.length,
      failureCount: failures.length
    },
    failures,
    warnings,
    rubric: {
      specificity: specificityScore,
      evidenceQuality: experiments.length ? Math.round(experiments.filter(e => e.fields.Evidence).length / experiments.length * 100) : 0,
      qFit: /decision rule|expected lift|confidence|technical checks/i.test(markdown) ? 85 : 50
    }
  };
}

export function scoreSpecificity(markdown, experiments = parseExperiments(markdown)) {
  let score = 60;
  if (experiments.length === 10) score += 10;
  if (REQUIRED_PILLARS.every(p => markdown.includes(`**Pillar:** ${p}`))) score += 10;
  if ((markdown.match(/artifacts\//g) || []).length >= 8 || (markdown.match(/https?:\/\//g) || []).length >= 12) score += 10;
  if ((markdown.match(/Decision rule/g) || []).length >= 10) score += 5;
  if ((markdown.match(/Expected lift/g) || []).length >= 10) score += 5;
  return Math.max(0, Math.min(100, score));
}

export function buildNegativeExamples(historyText, limit = 5) {
  const lines = historyText.split('\n').map(line => line.trim()).filter(Boolean);
  const seen = new Set();
  const selected = [];
  
  for (let i = lines.length - 1; i >= 0; i--) {
    if (selected.length >= limit) break;
    const line = lines[i];
    try {
      const item = JSON.parse(line);
      const key = item.code || `raw:${line}`;
      if (!seen.has(key)) {
        seen.add(key);
        selected.unshift({ code: item.code || 'failure', detail: item.detail || '' });
      }
    } catch {
      const key = `raw:${line}`;
      if (!seen.has(key)) {
        seen.add(key);
        selected.unshift({ code: 'raw_failure', detail: line });
      }
    }
  }

  if (!selected.length) return 'No prior eval failures recorded yet.';
  const bullets = selected.map(item => `- ${item.code}: ${item.detail}`);
  return `Do Not Do — recent eval failures to avoid:\n${bullets.join('\n')}`;
}

export function appendFailures(historyPath, failures, reportPath) {
  if (!failures.length) return;
  fs.mkdirSync(path.dirname(historyPath), { recursive: true });
  const now = new Date().toISOString();
  const lines = failures.map(failure => JSON.stringify({ ...failure, reportPath, recordedAt: now }));
  fs.appendFileSync(historyPath, `${lines.join('\n')}\n`);
}
