# @gnu-church/vite-plugin-librejs

A Vite plugin that makes modern web applications built with Vite pass GNU LibreJS's automatic license checker.

Modern Vite bundles are minified, split into chunks, and carry no license notices. GNU LibreJS refuses to run JavaScript unless each script includes a recognizable `@licstart` / `@licend` notice with a free-software license and magnet link, and unless the page links to JavaScript License Web Labels that point to the corresponding source code.

This plugin handles all of that automatically:

- Injects a GNU LibreJS-compliant `@licstart` … `@licend` license header (including `@license <magnet> <name>`) into every generated `.js` chunk after bundling and minification.
- Generates `jslicense.html` with the `#jslicense-labels1` table listing every bundled `.js` file, its license, and a link to the corresponding source archive.
- Injects a `<footer class="librejs-footer"><a href="./jslicense.html" rel="jslicense">…</a></footer>` before `</body>` in HTML output.
- Creates `source.tar.gz` in the output directory containing the project's corresponding source, excluding `node_modules`, `.git`, and the output directory.

The plugin has **zero runtime dependencies** and uses only Node.js built-ins and the Vite plugin API.

## Philosophy

The GNU Project's LibreJS extension protects users' freedom by detecting and blocking non-free, obfuscated JavaScript. Compliance with LibreJS is not just a technical checkbox: it ensures that every script delivered to users is free software, that its license is machine-readable, and that users can obtain and rebuild the corresponding source. This plugin is licensed under `GPL-3.0-or-later` and embeds GNU LibreJS's official license preset data so that freedom-respecting sites can be built with standard Vite tooling.

## Supported License Presets

| `license` | License URL | Magnet URI |
| --- | --- | --- |
| `GPL-3.0` (default) | `http://gnu.org` | `magnet:?xt=urn:btih:1f739d935676111cfff4b4693e3816e664797050&dn=gpl-3.0.txt` |
| `AGPL-3.0` | `http://gnu.org` | `magnet:?xt=urn:btih:0b31508aeb0634b347b8270c7bee4d411b5d4109&dn=agpl-3.0.txt` |
| `LGPL-3.0` | `http://gnu.org` | `magnet:?xt=urn:btih:5ac446d35272cc2e4e85e4325b146d0b7ca8f50c&dn=lgpl-3.0.txt` |
| `MIT` (Expat) | `http://jclark.com` | `magnet:?xt=urn:btih:d3d9a9a6595521f9666a5e94cc830dab83b65699&dn=expat.txt` |
| `Apache-2.0` | `http://apache.org` | `magnet:?xt=urn:btih:8e4f440f4c65981c5bf93c76d35135ba5064d8b7&dn=apache-2.0.txt` |
| `BSD-3-Clause` | `http://freebsd.org` | `magnet:?xt=urn:btih:c80d50af7d3db9be66a4d0a86db0286e4fd33292&dn=bsd-3-clause.txt` |
| `MPL-2.0` | `http://mozilla.org` | `magnet:?xt=urn:btih:3877d6d54b3accd4bc32f8a48bf32ebc0901502a&dn=mpl-2.0.txt` |
| `Unlicense` | `http://unlicense.org` | `magnet:?xt=urn:btih:90dc571be03397077d2e59942757143b6202ad7b&dn=unlicense.txt` |

Any other free-software license can be defined with the `customLicense` option.

## Installation

```bash
npm install --save-dev @gnu-church/vite-plugin-librejs
```

`vite` is a peer dependency and must be installed in your project.

## Usage

### `vite.config.ts`

```ts
import { defineConfig } from 'vite';
import libreJSPlugin from '@gnu-church/vite-plugin-librejs';

export default defineConfig({
  plugins: [
    // Defaults to GPL-3.0
    libreJSPlugin(),
  ],
});
```

The plugin is also available as a named export:

```ts
import { libreJSPlugin } from '@gnu-church/vite-plugin-librejs';
```

### Choosing a license

```ts
import libreJSPlugin from '@gnu-church/vite-plugin-librejs';

export default {
  plugins: [
    libreJSPlugin({ license: 'MIT' }),
  ],
};
```

### Custom license

```ts
import libreJSPlugin from '@gnu-church/vite-plugin-librejs';

export default {
  plugins: [
    libreJSPlugin({
      customLicense: {
        name: 'My-Free-License',
        url: 'https://example.org/license',
        magnet: 'magnet:?xt=urn:btih:...&dn=my-free-license.txt',
        noticeText: 'This work is licensed under My-Free-License.',
      },
    }),
  ],
};
```

### Options

```ts
interface LibreJSOptions {
  /** Built-in license preset. Defaults to 'GPL-3.0'. */
  license?:
    | 'GPL-3.0'
    | 'AGPL-3.0'
    | 'LGPL-3.0'
    | 'MIT'
    | 'Apache-2.0'
    | 'BSD-3-Clause'
    | 'MPL-2.0'
    | 'Unlicense';
  /** Custom license; takes precedence over `license`. */
  customLicense?: {
    name: string;
    url: string;
    magnet: string;
    noticeText?: string;
  };
  /** Name of the source archive in the output directory. Default: 'source.tar.gz'. */
  sourceArchiveName?: string;
  /** Inject the jslicense footer into HTML. Default: true. */
  injectFooter?: boolean;
  /** Text of the footer link. Default: 'JavaScript License Information'. */
  footerText?: string;
  /** Copyright line placed in generated license headers. */
  copyright?: string;
}
```

## Generated Output

For a typical Vite build, the plugin produces:

- Every `.js` chunk starts with:

  ```js
  /*
  @licstart  The following is the entire license notice for the
  JavaScript code in this page.

  Copyright (C) 2026 The Authors
  ...
  @license magnet:?xt=urn:btih:1f739d935676111cfff4b4693e3816e664797050&dn=gpl-3.0.txt GPL-3.0
  @licend  The above is the entire license notice
  for the JavaScript code in this page.
   */
  ```

- `dist/jslicense.html` with the `id="jslicense-labels1"` table.
- `dist/index.html` containing the footer link with `rel="jslicense"` right before `</body>`.
- `dist/source.tar.gz` containing the project source (excluding `node_modules`, `.git`, and `dist`). Archiving requires the system `tar` command.

## Development

```bash
npm install
npm run build
npm test
```

- `npm run build` builds ESM (`dist/index.js`), CJS (`dist/index.cjs`), and TypeScript declarations (`dist/index.d.ts`) with `tsup`.
- `npm test` runs the Vitest suite, which invokes Vite's programmatic `build()` API against temporary projects and verifies headers, web labels, footer injection, license switching, and source archiving.

## License

GPL-3.0-or-later. See [LICENSE](./LICENSE).
