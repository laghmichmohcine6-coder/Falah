import { mkdir, writeFile } from 'node:fs/promises';

const directory = 'public/brand';
await mkdir(directory, { recursive: true });
await mkdir('public/icons', { recursive: true });
const symbol =
  '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"><path d="M7 49V24L24 7l17 17v25M15 49V28l9-9 9 9v21M24 33v16M20 49h8"/></g>';
const wrap = (width, height, content, color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" color="${color}" role="img" aria-label="FALAH فلاح">${content}</svg>\n`;
for (const [theme, color] of [
  ['light', '#172640'],
  ['dark', '#F7F5EF'],
]) {
  await writeFile(
    `${directory}/symbol-${theme}.svg`,
    wrap(48, 56, symbol, color),
  );
  const english =
    '<text x="0" y="42" fill="currentColor" font-family="Manrope Variable,Arial,sans-serif" font-weight="650" font-size="36" letter-spacing="3.6">FALAH</text>';
  const arabic =
    '<text x="115" y="44" direction="rtl" fill="currentColor" font-family="Noto Kufi Arabic Variable,Tahoma,sans-serif" font-size="35">فلاح</text>';
  await writeFile(
    `${directory}/wordmark-en-${theme}.svg`,
    wrap(170, 60, english, color),
  );
  await writeFile(
    `${directory}/wordmark-ar-${theme}.svg`,
    wrap(125, 65, arabic, color),
  );
  await writeFile(
    `${directory}/logo-bilingual-${theme}.svg`,
    wrap(
      365,
      70,
      `<g transform="translate(0 5)">${symbol}</g><g transform="translate(64 5)">${english}</g><path d="M251 16v38" stroke="currentColor" opacity=".3"/><g transform="translate(260 5)">${arabic.replace('x="115"', 'x="100"')}</g>`,
      color,
    ),
  );
  await writeFile(
    `${directory}/logo-primary-${theme}.svg`,
    wrap(
      240,
      70,
      `<g transform="translate(0 5)">${symbol}</g><g transform="translate(64 5)">${english}</g>`,
      color,
    ),
  );
}
await writeFile(
  'public/icons/favicon.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#172640"/><g transform="translate(8 3)" color="#F7F5EF">' +
    symbol +
    '</g></svg>\n',
);
console.log(
  'Created 10 logo variants and favicon. Wordmarks retain editable text; see asset licenses.',
);
