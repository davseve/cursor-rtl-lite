import * as vscode from 'vscode';
import { readCursorVersion } from './cursor-version.js';
import { findCursorInstall } from './finder.js';
import { addRtl, isPatched, removeRtl, writeChatRtlState } from './injector.js';

const ENABLED_STATE_KEY = 'enabled';
const RESTART_PROMPT_VERSION_KEY = 'restartPromptVersion';

let outputChannel: vscode.OutputChannel | undefined;
let statusItem: vscode.StatusBarItem | undefined;

function refreshStatusItem(): void {
  if (!statusItem) return;
  const on = vscode.workspace.getConfiguration('cursorRtlLite').get<boolean>('chatRtl', false);
  statusItem.text = on ? 'Chat RTL: ON' : 'Chat RTL: OFF';
  statusItem.tooltip = on ? 'Chat direction is right to left' : 'Chat direction is left to right';
}

function registerStatusButton(context: vscode.ExtensionContext): void {
  statusItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 200);
  statusItem.command = 'cursorRtlLite.toggleChatRtl';
  refreshStatusItem();
  statusItem.show();
  context.subscriptions.push(
    statusItem,
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration('cursorRtlLite.chatRtl')) refreshStatusItem();
    }),
  );
}

function getChannel(): vscode.OutputChannel {
  if (!outputChannel) {
    outputChannel = vscode.window.createOutputChannel('Cursor RTL Lite');
  }
  return outputChannel;
}

async function promptRestartOnce(context: vscode.ExtensionContext, cursorVersion: string): Promise<void> {
  const alreadyPrompted = context.globalState.get<string>(RESTART_PROMPT_VERSION_KEY, '');
  if (alreadyPrompted === cursorVersion) {
    return;
  }

  await context.globalState.update(RESTART_PROMPT_VERSION_KEY, cursorVersion);
  const action = await vscode.window.showInformationMessage(
    'Chat RTL was restored after a Cursor update. Quit once (Cmd+Q), or use scripts/open-cursor-with-rtl.sh before the next launch.',
    'Quit Now',
    'Later',
  );
  if (action === 'Quit Now') {
    await vscode.commands.executeCommand('workbench.action.quit');
  }
}

async function promptRestart(): Promise<void> {
  const action = await vscode.window.showInformationMessage(
    'Cursor RTL Lite: quit Cursor fully so workbench files reload (Reload Window is often not enough).',
    'Quit Now',
    'Later',
  );
  if (action === 'Quit Now') {
    await vscode.commands.executeCommand('workbench.action.quit');
  }
}

async function handleActivate(context: vscode.ExtensionContext): Promise<void> {
  await context.globalState.update(ENABLED_STATE_KEY, true);
  const installation = await findCursorInstall(vscode.env.appRoot);
  if (!installation) {
    vscode.window.showWarningMessage('Cursor RTL Lite: this install was not found on disk.');
    return;
  }

  const channel = getChannel();
  channel.clear();
  const { messages } = await addRtl(installation);
  messages.forEach((line) => channel.appendLine(line));
  channel.show(true);
  await promptRestart();
}

async function handleDeactivate(context: vscode.ExtensionContext): Promise<void> {
  await context.globalState.update(ENABLED_STATE_KEY, false);
  const installation = await findCursorInstall(vscode.env.appRoot);
  if (!installation) {
    vscode.window.showWarningMessage('Cursor RTL Lite: this install was not found on disk.');
    return;
  }

  const channel = getChannel();
  channel.clear();
  const { messages } = await removeRtl(installation);
  messages.forEach((line) => channel.appendLine(line));
  channel.show(true);
  await promptRestart();
}

async function handleStatus(): Promise<void> {
  const installation = await findCursorInstall(vscode.env.appRoot);
  const channel = getChannel();
  channel.clear();
  channel.appendLine(`appRoot: ${vscode.env.appRoot}`);
  if (!installation) {
    channel.appendLine('Status: Cursor workbench not found');
    channel.show(true);
    return;
  }
  const patched = await isPatched(installation);
  channel.appendLine(`Patched: ${patched ? 'yes' : 'no'}`);
  channel.appendLine(`workbench: ${installation.workbenchDir}`);
  for (const entry of installation.entries) {
    channel.appendLine(`  ${entry.workbenchHtmlPath}`);
  }
  channel.show(true);
}

async function ensurePatched(
  installation: Awaited<ReturnType<typeof findCursorInstall>>,
): Promise<{ ok: boolean; freshlyPatched: boolean }> {
  if (!installation) {
    return { ok: false, freshlyPatched: false };
  }
  if (await isPatched(installation)) {
    return { ok: true, freshlyPatched: false };
  }

  const { messages } = await addRtl(installation);
  const channel = getChannel();
  messages.forEach((line) => channel.appendLine(line));
  const ok = await isPatched(installation);
  return { ok, freshlyPatched: ok };
}

async function handleToggleChatRtl(): Promise<void> {
  const installation = await findCursorInstall(vscode.env.appRoot);
  if (!installation) {
    vscode.window.showWarningMessage('Cursor RTL Lite: this install was not found on disk.');
    return;
  }

  const { ok, freshlyPatched } = await ensurePatched(installation);
  if (!ok) {
    vscode.window.showWarningMessage('Cursor RTL Lite: could not patch Cursor. Run “Activate”, then quit and reopen Cursor.');
    return;
  }

  const config = vscode.workspace.getConfiguration('cursorRtlLite');
  const next = !config.get<boolean>('chatRtl', false);
  await config.update('chatRtl', next, vscode.ConfigurationTarget.Global);
  await writeChatRtlState(installation, next);
  refreshStatusItem();

  if (freshlyPatched) {
    await promptRestart();
  }
}

async function maintainPatch(context: vscode.ExtensionContext): Promise<void> {
  if (context.globalState.get<boolean>(ENABLED_STATE_KEY, true) === false) {
    return;
  }

  const installation = await findCursorInstall(vscode.env.appRoot);
  if (!installation) {
    return;
  }

  const cursorVersion = await readCursorVersion(installation.productJsonPath);
  const patchedBefore = await isPatched(installation);
  const { ok, freshlyPatched } = patchedBefore
    ? { ok: true, freshlyPatched: false }
    : await ensurePatched(installation);
  await syncWorkbenchState();

  if (!ok) {
    vscode.window.showWarningMessage('Cursor RTL Lite: could not restore Chat RTL. Check write access to Cursor.app.');
    return;
  }

  if (freshlyPatched) {
    await promptRestartOnce(context, cursorVersion);
  }
}

async function syncWorkbenchState(): Promise<void> {
  const installation = await findCursorInstall(vscode.env.appRoot);
  if (!installation) {
    return;
  }
  const chatRtl = vscode.workspace.getConfiguration('cursorRtlLite').get<boolean>('chatRtl', false);
  await writeChatRtlState(installation, chatRtl);
}

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  context.subscriptions.push(
    vscode.commands.registerCommand('cursorRtlLite.activate', () => handleActivate(context)),
    vscode.commands.registerCommand('cursorRtlLite.deactivate', () => handleDeactivate(context)),
    vscode.commands.registerCommand('cursorRtlLite.status', handleStatus),
    vscode.commands.registerCommand('cursorRtlLite.toggleChatRtl', handleToggleChatRtl),
  );
  registerStatusButton(context);
  await maintainPatch(context);
  refreshStatusItem();
}

export function deactivate(): void {
  outputChannel?.dispose();
}
