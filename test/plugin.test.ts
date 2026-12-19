/*
@licstart  The following is the entire license notice for the
JavaScript code in this file.

Copyright (C) 2026 GNU Church contributors

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>.

@license magnet:?xt=urn:btih:1f739d935676111cfff4b4693e3816e664797050&dn=gpl-3.0.txt GPL-3.0-or-later
@licend  The above is the entire license notice for the
JavaScript code in this file.
*/
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from 'vite';
import { afterAll, describe, expect, it } from 'vitest';
import {
  LICENSE_PRESETS,
  libreJSPlugin,
  type LibreJSOptions,
} from '../src/index';

const TMP_BASE = path.join(os.tmpdir(), 'opencode-librejs-tests');
fs.mkdirSync(TMP_BASE, { recursive: true });

const createdDirs: string[] = [];

afterAll(() => {
  for (const dir of createdDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

function createFixtureProject(): string {
  const root = fs.mkdtempSync(path.join(TMP_BASE, 'project-'));
  createdDirs.push(root);

  fs.mkdirSync(path.join(root, 'src'), { recursive: true });
  fs.mkdirSync(path.join(root, 'node_modules', 'dummy'), { recursive: true });
  fs.mkdirSync(path.join(root, '.git'), { recursive: true });

  fs.writeFileSync(
    path.join(root, 'index.html'),
    `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>LibreJS test app</title>
  </head>
  <body>
    <main>Hello LibreJS</main>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
`,
  );
  fs.writeFileSync(
    path.join(root, 'src', 'main.js'),
    `import { message } from './util.js';
console.log(message);
import('./lazy.js').then((mod) => console.log(mod.default));
`,
  );
  fs.writeFileSync(
    path.join(root, 'src', 'util.js'),
    `export const message = 'hello librejs';\n`,
  );
  fs.writeFileSync(
    path.join(root, 'src', 'lazy.js'),
    `export default 'lazy chunk';\n`,
  );
  fs.writeFileSync(
    path.join(root, 'node_modules', 'dummy', 'index.js'),
    `module.exports = 'should not be archived';\n`,
  );
  fs.writeFileSync(path.join(root, '.git', 'HEAD'), 'ref: refs/heads/main\n');

  return root;
}

function walkFiles(dir: string, base = dir): string[] {
  const result: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      result.push(...walkFiles(fullPath, base));
    } else if (entry.isFile()) {
      result.push(path.relative(base, fullPath).split(path.sep).join('/'));
    }
  }
  return result.sort();
}

interface BuildResult {
  root: string;
  outDir: string;
  files: string[];
  jsFiles: string[];
  indexHtml: string;
  jsLicenseHtml: string;
  sourceArchivePath: string;
}

async function buildFixture(options: LibreJSOptions = {}): Promise<BuildResult> {
  const root = createFixtureProject();
  const outDir = path.join(root, 'dist');
  await build({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins: [libreJSPlugin(options)],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      minify: true,
    },
  });

  const files = walkFiles(outDir);
  return {
    root,
    outDir,
    files,
    jsFiles: files.filter((file) => file.endsWith('.js')),
    indexHtml: fs.readFileSync(path.join(outDir, 'index.html'), 'utf8'),
    jsLicenseHtml: fs.readFileSync(path.join(outDir, 'jslicense.html'), 'utf8'),
    sourceArchivePath: path.join(
      outDir,
      options.sourceArchiveName ?? 'source.tar.gz',
    ),
  };
}

function listArchive(archivePath: string): string[] {
  const output = execFileSync('tar', ['-tzf', archivePath], {
    encoding: 'utf8',
  });
  return output
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

describe('LICENSE_PRESETS', () => {
  it('contains all GNU LibreJS official preset license identifiers', () => {
    const expected: Record<string, { url: string; magnet: string }> = {
      'GPL-3.0': {
        url: 'http://gnu.org',
        magnet:
          'magnet:?xt=urn:btih:1f739d935676111cfff4b4693e3816e664797050&dn=gpl-3.0.txt',
      },
      'AGPL-3.0': {
        url: 'http://gnu.org',
        magnet:
          'magnet:?xt=urn:btih:0b31508aeb0634b347b8270c7bee4d411b5d4109&dn=agpl-3.0.txt',
      },
      'LGPL-3.0': {
        url: 'http://gnu.org',
        magnet:
          'magnet:?xt=urn:btih:5ac446d35272cc2e4e85e4325b146d0b7ca8f50c&dn=lgpl-3.0.txt',
      },
      MIT: {
        url: 'http://jclark.com',
        magnet:
          'magnet:?xt=urn:btih:d3d9a9a6595521f9666a5e94cc830dab83b65699&dn=expat.txt',
      },
      'Apache-2.0': {
        url: 'http://apache.org',
        magnet:
          'magnet:?xt=urn:btih:8e4f440f4c65981c5bf93c76d35135ba5064d8b7&dn=apache-2.0.txt',
      },
      'BSD-3-Clause': {
        url: 'http://freebsd.org',
        magnet:
          'magnet:?xt=urn:btih:c80d50af7d3db9be66a4d0a86db0286e4fd33292&dn=bsd-3-clause.txt',
      },
      'MPL-2.0': {
        url: 'http://mozilla.org',
        magnet:
          'magnet:?xt=urn:btih:3877d6d54b3accd4bc32f8a48bf32ebc0901502a&dn=mpl-2.0.txt',
      },
      Unlicense: {
        url: 'http://unlicense.org',
        magnet:
          'magnet:?xt=urn:btih:90dc571be03397077d2e59942757143b6202ad7b&dn=unlicense.txt',
      },
    };

    for (const [id, expectedValue] of Object.entries(expected)) {
      const preset = LICENSE_PRESETS[id as keyof typeof LICENSE_PRESETS];
      expect(preset, `missing preset ${id}`).toBeDefined();
      expect(preset.name).toBe(id);
      expect(preset.url).toBe(expectedValue.url);
      expect(preset.magnet).toBe(expectedValue.magnet);
      expect(preset.noticeText.length).toBeGreaterThan(0);
    }
  });
});

describe('libreJSPlugin default build (GPL-3.0)', () => {
  it('generates licensed JS, jslicense.html, footer HTML and source.tar.gz', async () => {
    const result = await buildFixture();

    expect(result.jsFiles.length).toBeGreaterThan(0);

    const gplMagnet = LICENSE_PRESETS['GPL-3.0'].magnet;
    for (const relativeFile of result.jsFiles) {
      const code = fs.readFileSync(
        path.join(result.outDir, relativeFile),
        'utf8',
      );
      expect(code.startsWith('/*')).toBe(true);
      expect(code).toContain(
        '@licstart  The following is the entire license notice for the',
      );
      expect(code).toContain('@licend  The above is the entire license notice');
      expect(code).toContain(`@license ${gplMagnet} GPL-3.0`);
      expect(code).toContain('GNU General Public License');
      expect(code.indexOf('@licstart')).toBeGreaterThan(-1);
      expect(code.indexOf('@licend')).toBeGreaterThan(
        code.indexOf('@licstart'),
      );
      expect(code.indexOf('@licend')).toBeLessThan(
        code.indexOf(' */') === -1 ? code.length : code.search(/ \*\/\s*\S/),
      );
    }

    expect(result.jsLicenseHtml).toContain('id="jslicense-labels1"');
    expect(result.jsLicenseHtml).toContain('<table');
    expect(result.jsLicenseHtml).toContain('<a href="http://gnu.org">GPL-3.0</a>');
    expect(result.jsLicenseHtml).toContain('href="./source.tar.gz"');
    for (const relativeFile of result.jsFiles) {
      expect(result.jsLicenseHtml).toContain(`href="./${relativeFile}"`);
    }

    expect(result.indexHtml).toContain('class="librejs-footer"');
    expect(result.indexHtml).toContain(
      'href="./jslicense.html" rel="jslicense"',
    );
    const footerIndex = result.indexHtml.indexOf('class="librejs-footer"');
    const bodyEndIndex = result.indexHtml.lastIndexOf('</body>');
    expect(footerIndex).toBeGreaterThan(-1);
    expect(bodyEndIndex).toBeGreaterThan(footerIndex);

    expect(fs.existsSync(result.sourceArchivePath)).toBe(true);
    expect(fs.statSync(result.sourceArchivePath).size).toBeGreaterThan(0);

    const archiveEntries = listArchive(result.sourceArchivePath);
    expect(
      archiveEntries.some((entry) => entry === './index.html' || entry === 'index.html'),
    ).toBe(true);
    expect(
      archiveEntries.some(
        (entry) => entry === './src/main.js' || entry === 'src/main.js',
      ),
    ).toBe(true);
    expect(
      archiveEntries.some((entry) => entry.split('/').includes('node_modules')),
    ).toBe(false);
    expect(
      archiveEntries.some((entry) => entry.split('/').includes('.git')),
    ).toBe(false);
    expect(
      archiveEntries.some((entry) => entry.split('/').includes('dist')),
    ).toBe(false);
  });
});

describe('libreJSPlugin license presets', () => {
  it.each([
    {
      id: 'MIT' as const,
      url: 'http://jclark.com',
      magnet: LICENSE_PRESETS.MIT.magnet,
      forbiddenMagnet: LICENSE_PRESETS['GPL-3.0'].magnet,
    },
    {
      id: 'Apache-2.0' as const,
      url: 'http://apache.org',
      magnet: LICENSE_PRESETS['Apache-2.0'].magnet,
      forbiddenMagnet: LICENSE_PRESETS['GPL-3.0'].magnet,
    },
  ])(
    'switches headers and jslicense.html for $id',
    async ({ id, url, magnet, forbiddenMagnet }) => {
      const result = await buildFixture({ license: id });

      expect(result.jsFiles.length).toBeGreaterThan(0);
      for (const relativeFile of result.jsFiles) {
        const code = fs.readFileSync(
          path.join(result.outDir, relativeFile),
          'utf8',
        );
        expect(code).toContain(`@license ${magnet} ${id}`);
        expect(code).toContain('@licstart');
        expect(code).toContain('@licend');
        expect(code).not.toContain(`@license ${forbiddenMagnet}`);
      }

      expect(result.jsLicenseHtml).toContain('id="jslicense-labels1"');
      expect(result.jsLicenseHtml).toContain(
        `<a href="${url}">${id}</a>`,
      );
      expect(result.jsLicenseHtml).not.toContain(
        '<a href="http://gnu.org">GPL-3.0</a>',
      );

      expect(result.indexHtml).toContain('rel="jslicense"');
      expect(fs.existsSync(result.sourceArchivePath)).toBe(true);
    },
  );

  it('supports customLicense, custom archive name, copyright and disabling the footer', async () => {
    const result = await buildFixture({
      license: 'MIT',
      customLicense: {
        name: 'Custom-Free-License',
        url: 'https://example.org/custom-license',
        magnet:
          'magnet:?xt=urn:btih:0123456789abcdef0123456789abcdef01234567&dn=custom.txt',
        noticeText: 'Custom license notice text.',
      },
      sourceArchiveName: 'corresponding-source.tar.gz',
      injectFooter: false,
      copyright: 'Copyright (C) 2026 Test Holders',
    });

    for (const relativeFile of result.jsFiles) {
      const code = fs.readFileSync(
        path.join(result.outDir, relativeFile),
        'utf8',
      );
      expect(code).toContain(
        '@license magnet:?xt=urn:btih:0123456789abcdef0123456789abcdef01234567&dn=custom.txt Custom-Free-License',
      );
      expect(code).toContain('Copyright (C) 2026 Test Holders');
      expect(code).toContain('Custom license notice text.');
      expect(code).not.toContain(LICENSE_PRESETS.MIT.magnet);
    }

    expect(result.jsLicenseHtml).toContain(
      '<a href="https://example.org/custom-license">Custom-Free-License</a>',
    );
    expect(result.jsLicenseHtml).toContain(
      'href="./corresponding-source.tar.gz"',
    );
    expect(result.indexHtml).not.toContain('librejs-footer');
    expect(result.indexHtml).not.toContain('rel="jslicense"');
    expect(fs.existsSync(result.sourceArchivePath)).toBe(true);
  });
});
