import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const generatedFile = resolve(currentDirectory, '../../generated/ssg/index.html');

export async function readSSGPage() {
  return readFile(generatedFile, 'utf8');
}
