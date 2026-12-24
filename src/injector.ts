import * as fs from 'fs/promises';
import { constants as fsConstants } from 'fs';
import * as path from 'path';
import type { CursorInstallation, WorkbenchEntry } from './finder.js';
import {
  ASSET_VERSION,
  CSS_FILENAME,
  HTML_COMMENT,
  HTML_LINK_MARKER,
  JS_BOOT_MARKER,
  JS_FILENAME,
  RTL_CSS,
  RTL_JS,
  STATE_FILENAME,
} from './content.js';
import { exists } from './utils.js';

const WORKBENCH_JS_CHECKSUM_KEY = 'vs/code/electron-sandbox/workbench/workbench.js';
const CSS_HREF = `../../../workbench/${CSS_FILENAME}?v=${ASSET_VERSION}`;
const JS_SRC = `../../../workbench/${JS_FILENAME}?v=${ASSET_VERSION}`;

async function isWritable(dir: string): Promise<boolean> {
  try {
    await fs.access(dir, fsConstants.W_OK);
    return true;
  } catch {
    return false;
  }
}

async function htmlHasMarker(htmlPath: string): Promise<boolean> {
  try {
    const content = await fs.readFile(htmlPath, 'utf-8');
    return content.includes(HTML_LINK_MARKER);
  } catch {
    return false;
  }
}

const BOOT_VERSION_TOKEN = `RTL_LITE_VERSION = '${ASSET_VERSION}'`;

export async function bootIsCurrent(installation: CursorInstallation): Promise<boolean> {
  try {
    const content = await fs.readFile(installation.workbenchJsPath, 'utf-8');
    return content.includes(BOOT_VERSION_TOKEN);
  } catch {
    return false;
  }
}

export async function isPatched(installation: CursorInstallation): Promise<boolean> {
  if (installation.entries.length === 0) {
    return false;
  }
  for (const entry of installation.entries) {
    if (!(await htmlHasMarker(entry.workbenchHtmlPath))) {
      return false;
    }
  }
  return true;
}

async function backupOnce(filePath: string, messages: string[]): Promise<void> {
  const backupPath = `${filePath}.bak`;
  if (await exists(backupPath)) {
    return;
  }
  await fs.copyFile(filePath, backupPath);
  messages.push(`Backup created: ${path.basename(filePath)}.bak`);
}

async function removeChecksum(
  installation: CursorInstallation,
  checksumKey: string,
  messages: string[],
): Promise<void> {
  const content = await fs.readFile(installation.productJsonPath, 'utf-8');
  const product = JSON.parse(content) as { checksums?: Record<string, string> };
  if (!product.checksums?.[checksumKey]) {
    return;
  }
  await backupOnce(installation.productJsonPath, messages);
  delete product.checksums[checksumKey];
  await fs.writeFile(installation.productJsonPath, JSON.stringify(product, null, '\t'), 'utf-8');
  messages.push(`Removed checksum: ${checksumKey}`);
}

async function injectWorkbenchJs(
  installation: CursorInstallation,
  messages: string[],
): Promise<boolean> {
  const jsPath = installation.workbenchJsPath;
  if (!(await exists(jsPath))) {
    messages.push('workbench.js not found');
    return false;
  }

  const current = await fs.readFile(jsPath, 'utf-8');
  if (current.includes(JS_BOOT_MARKER)) {
    const without = current.replace(
      new RegExp(`${JS_BOOT_MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*$`),
      '',
    );
    await backupOnce(jsPath, messages);
    await fs.writeFile(jsPath, `${without}\n${RTL_JS}\n`, 'utf-8');
    await removeChecksum(installation, WORKBENCH_JS_CHECKSUM_KEY, messages);
    messages.push('Updated boot hook in workbench.js');
    return true;
  }

  await backupOnce(jsPath, messages);
  await fs.writeFile(jsPath, `${current}\n${RTL_JS}\n`, 'utf-8');
  await removeChecksum(installation, WORKBENCH_JS_CHECKSUM_KEY, messages);
  messages.push('Injected boot hook into workbench.js');
  return true;
}

async function writeAssets(installation: CursorInstallation, messages: string[]): Promise<void> {
  await fs.writeFile(path.join(installation.workbenchDir, CSS_FILENAME), RTL_CSS, 'utf-8');
  await fs.writeFile(path.join(installation.workbenchDir, JS_FILENAME), RTL_JS, 'utf-8');
  messages.push(`Wrote ${CSS_FILENAME} and ${JS_FILENAME}`);
}

async function injectHtml(
  entry: WorkbenchEntry,
  installation: CursorInstallation,
  messages: string[],
): Promise<boolean> {
  if (await htmlHasMarker(entry.workbenchHtmlPath)) {
    const current = await fs.readFile(entry.workbenchHtmlPath, 'utf-8');
    const next = current
      .replace(
        /(href="\.\.\/\.\.\/\.\.\/workbench\/cursor-rtl-lite\.css)(?:\?[^"]*)?"/g,
        `$1?v=${ASSET_VERSION}"`,
      )
      .replace(
        /(src="\.\.\/\.\.\/\.\.\/workbench\/cursor-rtl-lite\.js)(?:\?[^"]*)?"/g,
        `$1?v=${ASSET_VERSION}"`,
      )
      .replace(
        new RegExp(
          `\\n?\\t?<!-- ${HTML_COMMENT} -->\\n\\t<script[^>]*${JS_FILENAME}[^>]*><\\/script>\\n?`,
          'g',
        ),
        '\n',
      );
    if (next !== current) {
      await fs.writeFile(entry.workbenchHtmlPath, next, 'utf-8');
      await removeChecksum(installation, entry.checksumKey, messages);
      messages.push(`Updated asset urls: ${path.basename(path.dirname(entry.workbenchHtmlPath))}`);
    } else {
      messages.push(`Already patched: ${entry.workbenchHtmlPath}`);
    }
    return false;
  }

  await backupOnce(entry.workbenchHtmlPath, messages);
  let html = await fs.readFile(entry.workbenchHtmlPath, 'utf-8');

  const cssLinkPattern = /<link[^>]*workbench\.desktop\.main\.css[^>]*>/;
  const cssLinkMatch = html.match(cssLinkPattern);
  const cssTag = `\n\t<!-- ${HTML_COMMENT} -->\n\t<link rel="stylesheet" href="${CSS_HREF}">`;

  if (cssLinkMatch && cssLinkMatch.index !== undefined) {
    const insertPos = cssLinkMatch.index + cssLinkMatch[0].length;
    html = html.slice(0, insertPos) + cssTag + html.slice(insertPos);
  } else {
    const headClose = html.indexOf('</head>');
    if (headClose === -1) {
      messages.push(`No </head> in ${entry.workbenchHtmlPath}`);
      return false;
    }
    html = html.slice(0, headClose) + `\t${cssTag}\n` + html.slice(headClose);
  }

  await fs.writeFile(entry.workbenchHtmlPath, html, 'utf-8');
  await removeChecksum(installation, entry.checksumKey, messages);
  messages.push(`Injected tags: ${path.basename(path.dirname(entry.workbenchHtmlPath))}`);
  return true;
}

export async function writeChatRtlState(
  installation: CursorInstallation,
  on: boolean,
): Promise<void> {
  await fs.writeFile(path.join(installation.workbenchDir, STATE_FILENAME), on ? 'true' : 'false', 'utf-8');
}

export async function addRtl(
  installation: CursorInstallation,
): Promise<{ messages: string[]; changed: boolean }> {
  const messages: string[] = [];

  if (!(await isWritable(installation.workbenchDir))) {
    messages.push(`Not writable: ${installation.workbenchDir}`);
    return { messages, changed: false };
  }

  await writeAssets(installation, messages);
  await injectWorkbenchJs(installation, messages);

  let changed = false;
  for (const entry of installation.entries) {
    try {
      const injected = await injectHtml(entry, installation, messages);
      if (injected) {
        changed = true;
      }
    } catch (e: unknown) {
      const err = e as NodeJS.ErrnoException;
      messages.push(`${err.code === 'EACCES' || err.code === 'EPERM' ? 'Permission denied' : 'Error'}: ${err.message}`);
    }
  }

  return { messages, changed: true };
}

export async function removeRtl(
  installation: CursorInstallation,
): Promise<{ messages: string[]; changed: boolean }> {
  const messages: string[] = [];
  let changed = false;

  if (!(await isWritable(installation.workbenchDir))) {
    messages.push(`Not writable: ${installation.workbenchDir}`);
    return { messages, changed: false };
  }

  for (const entry of installation.entries) {
    const backupPath = `${entry.workbenchHtmlPath}.bak`;
    if (await exists(backupPath)) {
      await fs.copyFile(backupPath, entry.workbenchHtmlPath);
      await fs.unlink(backupPath);
      messages.push(`Restored ${path.basename(entry.workbenchHtmlPath)} from backup`);
      changed = true;
      continue;
    }

    if (!(await htmlHasMarker(entry.workbenchHtmlPath))) {
      continue;
    }

    let html = await fs.readFile(entry.workbenchHtmlPath, 'utf-8');
    html = html.replace(
      new RegExp(`\\n?\\t?<!-- ${HTML_COMMENT} -->\\n\\t<link[^>]*${CSS_FILENAME}[^>]*>`, 'g'),
      '',
    );
    html = html.replace(
      new RegExp(`\\n?\\t?<!-- ${HTML_COMMENT} -->\\n\\t<script[^>]*${JS_FILENAME}[^>]*><\\/script>\\n?`, 'g'),
      '',
    );
    await fs.writeFile(entry.workbenchHtmlPath, html, 'utf-8');
    messages.push(`Stripped RTL tags from ${entry.workbenchHtmlPath}`);
    changed = true;
  }

  const jsBackup = `${installation.workbenchJsPath}.bak`;
  if (await exists(jsBackup)) {
    await fs.copyFile(jsBackup, installation.workbenchJsPath);
    await fs.unlink(jsBackup);
    messages.push('Restored workbench.js from backup');
    changed = true;
  }

  const productBackup = `${installation.productJsonPath}.bak`;
  if (await exists(productBackup)) {
    await fs.copyFile(productBackup, installation.productJsonPath);
    await fs.unlink(productBackup);
    messages.push('Restored product.json from backup');
    changed = true;
  }

  for (const fileName of [CSS_FILENAME, JS_FILENAME, STATE_FILENAME]) {
    const filePath = path.join(installation.workbenchDir, fileName);
    if (await exists(filePath)) {
      await fs.unlink(filePath);
      messages.push(`Deleted ${fileName}`);
      changed = true;
    }
  }

  return { messages, changed };
}
