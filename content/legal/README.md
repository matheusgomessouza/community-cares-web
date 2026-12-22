# Legal texts

The `/privacy` and `/terms` pages show these files. The source of truth is the
SOT repository, folder `projects/community-cares/legal/`:

| Site file | SOT file |
|---|---|
| `pt-BR/privacy.md` | `politica-de-privacidade.md` |
| `pt-BR/terms.md` | `termos-de-uso.md` |
| `en/privacy.md` | `privacy-policy.md` |
| `en/terms.md` | `terms-of-use.md` |

To update a text, change the SOT first. Then copy the file here with 2
changes only:

1. Remove the SOT note (the quote block that starts with "Nota do SOT" or
   "SOT note").
2. Replace the links to the other `.md` files with the site routes `/privacy`
   and `/terms`.

The Portuguese texts prevail. Keep the version line of each file equal to the
SOT version. `src/components/Legal/legalTexts.test.ts` checks the 2 changes
and that both languages have the same sections.
