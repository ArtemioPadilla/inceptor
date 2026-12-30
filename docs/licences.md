# Which licence covers what in a generated project

The generator, `init`, asks for the licence of the new project or takes `--license <SPDX id>`. There
is no default: with neither, `package.json` says `UNLICENSED`, there is no `LICENSE`, and nobody
may reuse the code. What you choose covers what you write. It does not change the licence of
what was copied or installed.

| Piece                                                                                                                   | Where it is                                                   | Licence                                    | Where its notice is                                    |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------ |
| Template code: layout, islands, `src/lib/`, the scripts, the agents and skills, the docs, the backend, the drawn heroes | `src/`, `scripts/`, `.claude/`, `docs/`, `server/`            | MIT, of Inceptor                           | `THIRD-PARTY-NOTICES.md`                               |
| Components adapted from shadcn/ui                                                                                       | `src/components/ui/`                                          | MIT, of shadcn                             | `THIRD-PARTY-NOTICES.md`, and the header of some files |
| Fonts                                                                                                                   | the `@fontsource` packages; the built site serves their files | SIL OFL 1.1                                | the `LICENSE` of each package                          |
| Icons                                                                                                                   | `lucide-react`; the built site draws them                     | ISC, with icons from Feather under MIT     | the `LICENSE` of the package                           |
| Font metrics for the fallback faces                                                                                     | `scripts/font-fallbacks.mjs`                                  | MIT, from Capsize                          | the comment in that file                               |
| Guidance quoted or adapted from others                                                                                  | `docs/design/`                                                | each source's own                          | named beside each, and at the end of the playbook      |
| Libraries that `npm install` brings                                                                                     | `node_modules/`; parts go into the built site                 | each one's own, mostly MIT, ISC and Apache | inside each package                                    |

This is a list of what is there, not legal advice.
