import { jsPDF } from 'jspdf';
import { advent2027, adventReferences, adventChecked, type AdventDiscovery } from '../content/advent2027';
export type AdventBook = 'practice' | 'work';
const clean = (s: string) =>
  s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/→/g, ' > ')
    .replace(/·/g, ' / ')
    .replace(/…/g, '...')
    .replace(/\t/g, ' | ')
    .replace(/[^\x09\x0A\x0D\x20-\x7e]/g, '');
export const adventBookName = (kind: AdventBook) =>
  `smarter-work-2027-${kind === 'practice' ? 'practice-workbook' : 'workplace-guide'}.pdf`;
export function createAdventWorkbook(kind: AdventBook) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const title = kind === 'practice' ? 'Practice Workbook' : 'Workplace Guide';
  let y = 25,
    label = 'Smarter Work 2027';
  const width = 168,
    bottom = 274;
  doc.setProperties({
    title: `Smarter Work 2027 - ${title}`,
    subject: 'From the People, to the People.',
    author: 'Smarter Work',
    creator: 'Smarter Work local workbook renderer',
  });
  const page = () => {
    doc.addPage();
    y = 28;
    doc.setFillColor(247, 245, 240);
    doc.rect(0, 0, 210, 297, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(83, 97, 122);
    doc.text(clean(label), 21, 14);
    doc.setDrawColor(107, 165, 180);
    doc.line(21, 18, 189, 18);
  };
  const ensure = (space: number) => {
    if (y + space > bottom) page();
  };
  const text = (s: string, size = 10, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(15, 25, 65);
    const lines = doc.splitTextToSize(clean(s), width) as string[];
    const step = size * 0.49;
    if (lines.length < 9) ensure(lines.length * step + 3);
    for (const line of lines) {
      ensure(step + 2);
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.setTextColor(15, 25, 65);
      doc.text(line, 21, y);
      y += step;
    }
    y += 3;
  };
  const heading = (s: string) => {
    ensure(24);
    y += 4;
    text(s, 12, true);
  };
  const bullets = (a: string[]) => a.forEach((s) => text('- ' + s, 9.5));
  doc.setFillColor(15, 25, 65);
  doc.rect(0, 0, 210, 297, 'F');
  doc.setFillColor(230, 255, 0);
  doc.rect(21, 34, 32, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(230, 255, 0);
  doc.setFontSize(11);
  doc.text('FROM THE PEOPLE, TO THE PEOPLE.', 21, 27);
  doc.setTextColor(247, 245, 240);
  doc.setFontSize(35);
  doc.text(['Smarter Work', '2027'], 21, 69, { lineHeightFactor: 1.2 });
  doc.setFontSize(23);
  doc.text(title, 21, 119);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text(['24 discoveries for practical AI at work.', 'Use it. Check it. Keep what helps.'], 21, 139, {
    lineHeightFactor: 1.6,
  });
  doc.setTextColor(197, 207, 223);
  doc.setFontSize(10);
  doc.text(
    [
      'Fictional practice material and reusable instructions.',
      'Documentation checked ' + adventChecked + '.',
      'Company tenant execution remains unverified.',
    ],
    21,
    229,
    { lineHeightFactor: 1.7 },
  );
  page();
  heading('How to use this book');
  text(
    kind === 'practice'
      ? 'Try each fictional exercise in your approved tool before reading the separate worked explanation. Compare the output with the original evidence.'
      : 'Replace bracketed fields inside your approved Google tools. Keep real business information in those tools and verify the result before use.',
  );
  text(
    'These two books cover the same 24 discoveries in complementary formats. They do not add another track or claim proven company workflows. The website opens day N at local midnight on December N, 2027. Both full books unlock on 24 December in the date-based build.',
  );
  text(
    'Feature names and access depend on current account settings. The instructions use capabilities documented at the review date and do not assume future 2027 features. Use the manual alternatives when a feature is unavailable.',
  );
  text(
    'Studio test runs perform real actions. Inspect narrow starters, variables and recipients, use fictional inputs and private training output, check actual activity, then turn the flow off. A successful run is not proof of factual quality.',
  );
  heading('Your 24 discoveries');
  const indexTop = y;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(15, 25, 65);
  advent2027.forEach((a, i) => {
    const lines = doc.splitTextToSize(clean(`${String(a.day).padStart(2, '0')}  ${a.title}`), 79);
    doc.text(lines, 21 + Math.floor(i / 12) * 86, indexTop + (i % 12) * 10, { lineHeightFactor: 1.2 });
  });
  y = indexTop + 120;
  for (const a of advent2027) {
    label = `2027 / Day ${String(a.day).padStart(2, '0')} / ${a.title}`;
    page();
    text(`DAY ${String(a.day).padStart(2, '0')} / 2027`, 10, true);
    text(a.title, 21, true);
    text(a.summary, 11);
    text(`${a.minutes} min planning estimate / ${a.tools.join(' + ')} / ${a.departments.join(', ')}`, 9);
    heading('Have ready');
    bullets(a.inputs);
    heading('Step by step');
    a.steps.forEach((s, i) => text(`${i + 1}. ${s}`, 9.5));
    if (kind === 'practice') {
      heading('Practice prompt');
      text(a.prompt, 9);
      heading('Fictional training inputs');
      text('This scenario is not company policy or a record of actual work.', 9);
      text(a.sample, 9.5);
      heading('Try it before continuing');
      text(
        'Run the prompt with the fictional inputs, check the source and note your result before turning to the worked explanation.',
      );
      for (let i = 0; i < 4; i++) {
        ensure(8);
        doc.setDrawColor(190, 199, 210);
        doc.line(21, y + 3, 189, y + 3);
        y += 8;
      }
      page();
      heading('Worked explanation - compare after trying');
      text(a.answer, 10);
    } else {
      heading('Workplace prompt');
      text(a.workPrompt, 9.5);
      heading('Reusable output template');
      text(a.template, 9.5);
    }
    heading('Check before you use it');
    bullets(a.checks);
    heading('Keep and extend');
    text(a.takeaway, 10, true);
    text(a.advanced, 9.5);
    heading('If a feature is unavailable');
    text(a.fallback, 9.5);
    heading('Official references');
    a.refs.forEach((k) => {
      text(adventReferences[k].title, 9, true);
      text(adventReferences[k].url, 8);
    });
    text(
      'Documentation checked ' +
        adventChecked +
        '. Company-account exercises and productivity benefits are unverified.',
      8,
    );
    heading('Notes for reuse');
    for (let i = 0; i < 3; i++) {
      ensure(8);
      doc.setDrawColor(190, 199, 210);
      doc.line(21, y + 3, 189, y + 3);
      y += 8;
    }
  }
  const pages = doc.getNumberOfPages();
  for (let i = 2; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(83, 97, 122);
    doc.text(`Smarter Work 2027 / ${title}`, 21, 286);
    doc.text(`${i} / ${pages}`, 189, 286, { align: 'right' });
  }
  return doc;
}
export function downloadAdventWorkbook(kind: AdventBook) {
  createAdventWorkbook(kind).save(adventBookName(kind));
}
