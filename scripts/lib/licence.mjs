/**
 * The licence of a generated project is chosen, not assumed (#554): scripts/init.mjs
 * takes `--license <SPDX id>` or asks. Without an answer the project declares none.
 */
import { createRequire } from 'node:module';
import { createInterface } from 'node:readline/promises';

export const SPDX_LIST = 'https://spdx.org/licenses/';

/** The licence texts that are short enough to carry here. Any other is added by its owner. */
const mit = (grant) => `${grant}

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

const MIT = mit(`Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.`);

const anyUse = (
  condition,
) => `Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted${condition}

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.`;

const bsd = (extra) => `Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.
${extra}
THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.`;

const TEXTS = {
  MIT: (holder) => `MIT License\n\n${holder}\n\n${MIT}`,
  ISC: (holder) =>
    `ISC License\n\n${holder}\n\n${anyUse(', provided that the above\ncopyright notice and this permission notice appear in all copies.')}`,
  '0BSD': () => `BSD Zero Clause License\n\n${anyUse('.')}`,
  'BSD-2-Clause': (holder) => `BSD 2-Clause License\n\n${holder}\n\n${bsd('')}`,
  'BSD-3-Clause': (holder) =>
    `BSD 3-Clause License\n\n${holder}\n\n${bsd(`
3. Neither the name of the copyright holder nor the names of its contributors
   may be used to endorse or promote products derived from this software
   without specific prior written permission.
`)}`,
};

/** The text of the LICENSE file, or null when this file does not carry it. */
export function licenceText(id, { year, name }) {
  return TEXTS[id] ? `${TEXTS[id](`Copyright (c) ${year} the ${name} authors`)}\n` : null;
}

/**
 * The identifier as SPDX writes it: they are matched whatever their case. Retired ones,
 * such as `GPL-3.0`, are not accepted.
 */
export function spdxId(answer) {
  // Loaded only when there is something to check, so the generator runs without it.
  const ids = createRequire(import.meta.url)('spdx-license-ids');
  return ids.find((id) => id.toLowerCase() === answer.trim().toLowerCase()) ?? null;
}

/** Asks at the terminal. Enter alone is an answer: none. */
export async function askLicence(name) {
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (
      await terminal.question(
        `Licencia de «${name}» (identificador SPDX, p. ej. MIT o Apache-2.0; Enter: ninguna): `,
      )
    ).trim();
  } finally {
    terminal.close();
  }
}

/** The notices of the MIT code that a generated project copied, apart from its own licence. */
export function notices(templateLicence) {
  return `# Third-party notices

This project started as a copy of code that is not only its own. These notices stay with that
code, whatever the licence of the rest of the project. \`docs/licences.md\` says which licence
covers each piece.

## Inceptor: the template this project was generated from

https://github.com/ArtemioPadilla/inceptor

\`\`\`text
${templateLicence.trim()}
\`\`\`

## shadcn/ui: the components in \`src/components/ui/\` that were adapted from it

https://github.com/shadcn-ui/ui

\`\`\`text
${mit(`MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.`)}
\`\`\`
`;
}
