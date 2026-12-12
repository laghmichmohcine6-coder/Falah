import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const packages = [
  '@fontsource-variable/manrope',
  '@fontsource-variable/inter',
  '@fontsource-variable/noto-kufi-arabic',
  '@fontsource/ibm-plex-sans-arabic',
  'lucide-react',
];
await mkdir('public/licenses', { recursive: true });
for (const name of packages) {
  let notice;
  for (const file of ['LICENSE', 'LICENSE.txt', 'OFL.txt', 'LICENSE.md']) {
    try {
      notice = await readFile(join('node_modules', name, file), 'utf8');
      break;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  if (!notice) throw new Error(`Required license notice missing: ${name}`);
  await writeFile(
    `public/licenses/${name.replaceAll('/', '-').replace('@', '')}.txt`,
    `${name}\n\n${notice}`,
  );
}
console.log(
  'Copied four font licenses and Lucide license into public distribution.',
);
