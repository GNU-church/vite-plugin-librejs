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
import path from 'node:path';
import type { Plugin } from 'vite';

/** A license definition understood by GNU LibreJS. */
export interface LicensePreset {
  /** Human-readable license identifier, e.g. `GPL-3.0`. */
  name: string;
  /** URL of the license text / license steward. */
  url: string;
  /** magnet URI of the license text as published by GNU LibreJS. */
  magnet: string;
  /** License notice text injected into generated JavaScript headers. */
  noticeText: string;
}

const GPL_NOTICE = `This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>.`;

const AGPL_NOTICE = `This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>.`;

const LGPL_NOTICE = `This library is free software; you can redistribute it and/or
modify it under the terms of the GNU Lesser General Public
License as published by the Free Software Foundation; either
version 3 of the License, or (at your option) any later version.

This library is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU
Lesser General Public License for more details.

You should have received a copy of the GNU Lesser General Public
License along with this library; if not, see <http://www.gnu.org/licenses/>.`;

/**
 * Built-in GNU LibreJS-recognized free software license presets.
 */
export const LICENSE_PRESETS = {
  'GPL-3.0': {
    name: 'GPL-3.0',
    url: 'http://gnu.org',
    magnet:
      'magnet:?xt=urn:btih:1f739d935676111cfff4b4693e3816e664797050&dn=gpl-3.0.txt',
    noticeText: GPL_NOTICE,
  },
  'AGPL-3.0': {
    name: 'AGPL-3.0',
    url: 'http://gnu.org',
    magnet:
      'magnet:?xt=urn:btih:0b31508aeb0634b347b8270c7bee4d411b5d4109&dn=agpl-3.0.txt',
    noticeText: AGPL_NOTICE,
  },
  'LGPL-3.0': {
    name: 'LGPL-3.0',
    url: 'http://gnu.org',
    magnet:
      'magnet:?xt=urn:btih:5ac446d35272cc2e4e85e4325b146d0b7ca8f50c&dn=lgpl-3.0.txt',
    noticeText: LGPL_NOTICE,
  },
  MIT: {
    name: 'MIT',
    url: 'http://jclark.com',
    magnet:
      'magnet:?xt=urn:btih:d3d9a9a6595521f9666a5e94cc830dab83b65699&dn=expat.txt',
    noticeText: `This code is licensed under the MIT (Expat) License.

Permission is hereby granted, free of charge, to any person obtaining a
copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be included
in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`,
  },
  'Apache-2.0': {
    name: 'Apache-2.0',
    url: 'http://apache.org',
    magnet:
      'magnet:?xt=urn:btih:8e4f440f4c65981c5bf93c76d35135ba5064d8b7&dn=apache-2.0.txt',
    noticeText: `Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.`,
  },
  'BSD-3-Clause': {
    name: 'BSD-3-Clause',
    url: 'http://freebsd.org',
    magnet:
      'magnet:?xt=urn:btih:c80d50af7d3db9be66a4d0a86db0286e4fd33292&dn=bsd-3-clause.txt',
    noticeText: `Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

1. Redistributions of source code must retain the above copyright
   notice, this list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in the
   documentation and/or other materials provided with the distribution.
3. Neither the name of the copyright holder nor the names of its
   contributors may be used to endorse or promote products derived from
   this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS
IS" AND ANY EXPRESS OR IMPLIED WARRANTIES ARE DISCLAIMED.`,
  },
  'MPL-2.0': {
    name: 'MPL-2.0',
    url: 'http://mozilla.org',
    magnet:
      'magnet:?xt=urn:btih:3877d6d54b3accd4bc32f8a48bf32ebc0901502a&dn=mpl-2.0.txt',
    noticeText: `This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at http://mozilla.org/MPL/2.0/.`,
  },
  Unlicense: {
    name: 'Unlicense',
    url: 'http://unlicense.org',
    magnet:
      'magnet:?xt=urn:btih:90dc571be03397077d2e59942757143b6202ad7b&dn=unlicense.txt',
    noticeText: `This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or
distribute this software, either in source code form or as a compiled
binary, for any purpose, commercial or non-commercial, and by any
means.

For more information, please refer to <http://unlicense.org/>.`,
  },
} as const satisfies Record<string, LicensePreset>;

/** Identifier of a built-in license preset. */
export type LicensePresetId = keyof typeof LICENSE_PRESETS;

/** User-defined license for licenses that are not part of the preset map. */
export interface CustomLicense {
  name: string;
  url: string;
  magnet: string;
  noticeText?: string;
}

/** Options accepted by {@link libreJSPlugin}. */
export interface LibreJSOptions {
  /** Built-in license preset to use. Defaults to `'GPL-3.0'`. */
  license?: LicensePresetId;
  /**
   * Custom license definition. When provided this takes precedence over
   * `license` and the resulting license is used for headers and web labels.
   */
  customLicense?: CustomLicense;
  /** Name of the corresponding source archive written next to the build. */
  sourceArchiveName?: string;
  /** Whether to inject the `rel="jslicense"` footer into HTML pages. */
  injectFooter?: boolean;
  /** Text of the footer link injecting the license information page link. */
  footerText?: string;
  /** Copyright line included in injected license headers. */
  copyright?: string;
}

const DEFAULT_LICENSE: LicensePresetId = 'GPL-3.0';
const DEFAULT_ARCHIVE_NAME = 'source.tar.gz';
const DEFAULT_FOOTER_TEXT = 'JavaScript License Information';

function resolveLicense(options: LibreJSOptions): LicensePreset {
  if (options.customLicense) {
    const custom = options.customLicense;
    if (!custom.name || !custom.url || !custom.magnet) {
      throw new TypeError(
        'vite-plugin-librejs: customLicense requires name, url and magnet.',
      );
    }
    return {
      name: custom.name,
      url: custom.url,
      magnet: custom.magnet,
      noticeText:
        custom.noticeText ??
        `This code is licensed under the ${custom.name} license.`,
    };
  }

  const licenseId = options.license ?? DEFAULT_LICENSE;
  const preset = LICENSE_PRESETS[licenseId];
  if (!preset) {
    throw new TypeError(
      `vite-plugin-librejs: unknown license preset "${String(licenseId)}". ` +
        `Use one of: ${Object.keys(LICENSE_PRESETS).join(', ')}, or pass customLicense.`,
    );
  }
  return { ...preset };
}

function sanitizeComment(text: string): string {
  return text.replace(/\*\//g, '* /');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createLicenseHeader(license: LicensePreset, copyright: string): string {
  const notice = sanitizeComment(license.noticeText);
  return `/*
@licstart  The following is the entire license notice for the
JavaScript code in this page.

${sanitizeComment(copyright)}

${notice}

@license ${license.magnet} ${license.name}
@licend  The above is the entire license notice
for the JavaScript code in this page.
 */
`;
}

function createFooter(footerText: string): string {
  return `<footer class="librejs-footer"><a href="./jslicense.html" rel="jslicense">${escapeHtml(footerText)}</a></footer>`;
}

function createJsLicenseHtml(
  jsFiles: string[],
  license: LicensePreset,
  archiveName: string,
): string {
  const archiveHref = archiveName.startsWith('./') || archiveName.startsWith('/')
    ? archiveName
    : `./${archiveName}`;
  const rows = jsFiles
    .map((fileName) => {
      const href = `./${fileName.replace(/^\.\//, '')}`;
      return `      <tr>
        <td><a href="${escapeHtml(href)}">${escapeHtml(href)}</a></td>
        <td><a href="${escapeHtml(license.url)}">${escapeHtml(license.name)}</a></td>
        <td><a href="${escapeHtml(archiveHref)}">${escapeHtml(archiveName)}</a></td>
      </tr>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>JavaScript License Information</title>
  </head>
  <body>
    <table id="jslicense-labels1">
      <thead>
        <tr>
          <th>JavaScript file</th>
          <th>License</th>
          <th>Corresponding Source</th>
        </tr>
      </thead>
      <tbody>
${rows}
      </tbody>
    </table>
  </body>
</html>
`;
}

function archiveCorrespondingSource(
  root: string,
  outDir: string,
  archiveName: string,
): void {
  const archivePath = path.resolve(outDir, archiveName);
  fs.mkdirSync(path.dirname(archivePath), { recursive: true });

  const normalizedRoot = path.resolve(root);
  const excludes = new Set<string>(['node_modules', '.git']);

  const addExclude = (target: string): void => {
    const relative = path.relative(normalizedRoot, target);
    if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
      return;
    }
    const posixRelative = relative.split(path.sep).join('/');
    if (posixRelative && posixRelative !== '.') {
      excludes.add(posixRelative);
    }
  };

  addExclude(path.resolve(outDir));
  addExclude(archivePath);

  const args = ['-czf', archivePath];
  for (const exclude of excludes) {
    args.push(`--exclude=${exclude}`);
  }
  args.push('-C', normalizedRoot, '.');

  try {
    execFileSync('tar', args, {
      cwd: normalizedRoot,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    const stderr =
      typeof error === 'object' && error !== null && 'stderr' in error
        ? String((error as { stderr?: unknown }).stderr ?? '')
        : '';
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `vite-plugin-librejs: failed to create source archive "${archivePath}": ${message}${
        stderr ? `\n${stderr}` : ''
      }`,
    );
  }
}

/**
 * Vite plugin that injects GNU LibreJS-compliant license headers, generates
 * JavaScript License Web Labels (`jslicense.html`), links them from HTML, and
 * archives the corresponding source code.
 */
export function libreJSPlugin(options: LibreJSOptions = {}): Plugin {
  const license = resolveLicense(options);
  const sourceArchiveName = options.sourceArchiveName ?? DEFAULT_ARCHIVE_NAME;
  const injectFooter = options.injectFooter ?? true;
  const footerText = options.footerText ?? DEFAULT_FOOTER_TEXT;
  const copyright =
    options.copyright ?? `Copyright (C) ${new Date().getFullYear()} The Authors`;

  let root = process.cwd();
  let outDir = path.resolve(root, 'dist');
  let bundleGenerated = false;

  return {
    name: 'vite-plugin-librejs',
    enforce: 'post',

    configResolved(config) {
      root = config.root;
      outDir = path.isAbsolute(config.build.outDir)
        ? config.build.outDir
        : path.resolve(config.root, config.build.outDir);
    },

    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (!injectFooter) {
          return html;
        }
        const footer = createFooter(footerText);
        if (/<\/body\s*>/i.test(html)) {
          return html.replace(/<\/body\s*>/i, (match) => `${footer}\n${match}`);
        }
        return `${html}\n${footer}\n`;
      },
    },

    generateBundle(_outputOptions, bundle) {
      const header = createLicenseHeader(license, copyright);
      const jsFiles: string[] = [];

      for (const [fileName, output] of Object.entries(bundle)) {
        if (!fileName.endsWith('.js')) {
          continue;
        }
        if (output.type === 'chunk') {
          output.code = header + output.code;
          jsFiles.push(fileName);
        } else if (output.type === 'asset') {
          if (typeof output.source === 'string') {
            output.source = header + output.source;
          }
          jsFiles.push(fileName);
        }
      }

      jsFiles.sort();
      this.emitFile({
        type: 'asset',
        fileName: 'jslicense.html',
        source: createJsLicenseHtml(jsFiles, license, sourceArchiveName),
      });
      bundleGenerated = true;
    },

    closeBundle() {
      if (!bundleGenerated) {
        return;
      }
      bundleGenerated = false;
      archiveCorrespondingSource(root, outDir, sourceArchiveName);
    },
  };
}

export default libreJSPlugin;
