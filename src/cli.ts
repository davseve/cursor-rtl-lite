import { findCursorInstall } from './finder.js';
import { addRtl, isPatched, removeRtl } from './injector.js';

const DEFAULT_APP_ROOT = '/Applications/Cursor.app/Contents/Resources/app';

async function main(): Promise<void> {
  const action = process.argv[2] ?? 'activate';
  const appRoot = process.argv[3] ?? process.env.CURSOR_APP_ROOT ?? DEFAULT_APP_ROOT;
  const installation = await findCursorInstall(appRoot);
  if (!installation) {
    console.error(`Cursor workbench not found at ${appRoot}`);
    process.exit(1);
  }

  if (action === 'status') {
    console.log(`Patched: ${(await isPatched(installation)) ? 'yes' : 'no'}`);
    console.log(installation.workbenchDir);
    return;
  }

  const result = action === 'deactivate' ? await removeRtl(installation) : await addRtl(installation);
  for (const line of result.messages) {
    console.log(line);
  }
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
