import { createReadStream } from 'node:fs';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { afterEach, describe, expect, it } from 'vitest';

// These exercise the extraction APIs used by electron-builder and node-gyp.
// These smoke tests guard future dependency upgrades but do not replace
// building and running an actual Windows installer.
const require = createRequire(import.meta.url);
const builderRequire = createRequire(require.resolve('app-builder-lib/package.json'));
const gypRequire = createRequire(require.resolve('node-gyp/package.json'));
const builderTar = builderRequire('tar') as typeof import('tar');
const gypTar = gypRequire('tar') as typeof import('tar');
const { extractArchive } = builderRequire('./out/util/electronGet.js') as {
  extractArchive: (archive: string, directory: string) => Promise<void>;
};

const tempDirs: string[] = [];
afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map(dir => rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })));
});

describe('desktop archive dependency compatibility', () => {
  it('extracts a compressed tool archive through electron-builder', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dor101-tar-builder-'));
    tempDirs.push(dir);
    await mkdir(path.join(dir, 'input', 'tool'), { recursive: true });
    await writeFile(path.join(dir, 'input', 'tool', 'file.txt'), 'builder tool');
    const archive = path.join(dir, 'tool.tar.gz');
    await builderTar.create({ cwd: path.join(dir, 'input'), file: archive, gzip: true }, ['tool']);
    const output = path.join(dir, 'output');
    await extractArchive(archive, output);
    expect(await readFile(path.join(output, 'file.txt'), 'utf8')).toBe('builder tool');
  });

  it('extracts streamed headers with node-gyp-style strip and filter options', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'dor101-tar-gyp-'));
    tempDirs.push(dir);
    await mkdir(path.join(dir, 'input', 'node', 'include'), { recursive: true });
    await writeFile(path.join(dir, 'input', 'node', 'include', 'node.h'), 'header');
    await writeFile(path.join(dir, 'input', 'node', 'ignored.txt'), 'ignored');
    const archive = path.join(dir, 'headers.tar.gz');
    await gypTar.create({ cwd: path.join(dir, 'input'), file: archive, gzip: true }, ['node']);
    const output = path.join(dir, 'output');
    await mkdir(output);
    await pipeline(createReadStream(archive), gypTar.extract({ cwd: output, strip: 1, filter: name => !name.endsWith('.txt') }));
    expect(await readFile(path.join(output, 'include', 'node.h'), 'utf8')).toBe('header');
    await expect(readFile(path.join(output, 'ignored.txt'))).rejects.toMatchObject({ code: 'ENOENT' });
  });
});
