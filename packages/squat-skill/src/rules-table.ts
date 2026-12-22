import { checkParams, toPdfPage, type TRule, type TSkill } from './schema';

const STATUS_LABEL: Record<TRule['sideView']['status'], string> = {
  assessable: 'Yes',
  partial: 'Partly',
  not_assessable: 'No',
};

const pages = (rule: TRule): string =>
  rule.source.refPages.map((page) => `${page} (PDF ${toPdfPage(page)})`).join(', ');

const numbers = (rule: TRule): string => {
  if (!rule.check) return '–';
  return checkParams(rule.check)
    .map(([name, param]) => `${name}: ${param.value} ${param.unit} (${param.from})`)
    .join('<br>');
};

const escapeCell = (text: string): string => text.replaceAll('|', '\\|').replaceAll('\n', ' ');

export const renderRulesTable = (skill: TSkill): string => {
  const judged = skill.rules.filter((rule) => rule.check);
  const notJudged = skill.rules.filter((rule) => !rule.check);

  const lines = [
    '<!-- Generated from rules/*.yaml by `npm run build -w @sfc/squat-skill`. Do not edit by hand. -->',
    '',
    `# Rules (skill ${skill.version})`,
    '',
    'Reference pages are numbered 1–35 as in the document. PDF pages are the same pages in the combined assignment file.',
    'In the Numbers column, "document" means the value is stated in the document. "app" means this app chose it because the document gives none.',
    '',
    '## Judged from a side view',
    '',
    '| Rule | Criterion | Reference pages | Side view | Numbers |',
    '| --- | --- | --- | --- | --- |',
    ...judged.map(
      (rule) =>
        `| ${rule.title} (\`${rule.id}\`) | ${escapeCell(rule.criterion)} | ${pages(rule)} | ${STATUS_LABEL[rule.sideView.status]} | ${numbers(rule)} |`,
    ),
    '',
    '## Not assessable from a side view',
    '',
    '| Rule | Reference pages | Why not |',
    '| --- | --- | --- |',
    ...notJudged.map(
      (rule) =>
        `| ${rule.title} (\`${rule.id}\`) | ${pages(rule)} | ${escapeCell(rule.sideView.reason)} |`,
    ),
    '',
  ];

  return lines.join('\n');
};
