import * as fs from 'fs/promises';

export async function readCursorVersion(productJsonPath: string): Promise<string> {
  const content = await fs.readFile(productJsonPath, 'utf-8');
  const product = JSON.parse(content) as { version?: string; commit?: string };
  const version = product.version ?? 'unknown';
  const commit = product.commit?.slice(0, 12) ?? 'unknown';
  return `${version}@${commit}`;
}