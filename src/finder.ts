import * as path from 'path';
import { exists } from './utils.js';

export interface WorkbenchEntry {
  workbenchHtmlPath: string;
  checksumKey: string;
}

export interface CursorInstallation {
  workbenchDir: string;
  productJsonPath: string;
  workbenchJsPath: string;
  entries: WorkbenchEntry[];
}

const ELECTRON_DIRS = ['electron-sandbox', 'electron-browser'] as const;

const CHECKSUM_KEYS: Record<(typeof ELECTRON_DIRS)[number], string> = {
  'electron-sandbox': 'vs/code/electron-sandbox/workbench/workbench.html',
  'electron-browser': 'vs/code/electron-browser/workbench/workbench.html',
};

export async function findCursorInstall(appRoot: string): Promise<CursorInstallation | null> {
  const productJsonPath = path.join(appRoot, 'product.json');
  if (!(await exists(productJsonPath))) {
    return null;
  }

  const workbenchDir = path.join(appRoot, 'out', 'vs', 'workbench');
  if (!(await exists(workbenchDir))) {
    return null;
  }

  const entries: WorkbenchEntry[] = [];
  for (const electronDir of ELECTRON_DIRS) {
    const workbenchHtmlPath = path.join(
      appRoot,
      'out',
      'vs',
      'code',
      electronDir,
      'workbench',
      'workbench.html',
    );
    if (!(await exists(workbenchHtmlPath))) {
      continue;
    }
    entries.push({
      workbenchHtmlPath,
      checksumKey: CHECKSUM_KEYS[electronDir],
    });
  }

  if (entries.length === 0) {
    return null;
  }

  const workbenchJsPath = path.join(
    appRoot,
    'out',
    'vs',
    'code',
    'electron-sandbox',
    'workbench',
    'workbench.js',
  );

  return { workbenchDir, productJsonPath, workbenchJsPath, entries };
}
