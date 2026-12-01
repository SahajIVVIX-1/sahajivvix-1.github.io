# info.sahaj.si

The source of Sahaj Saliya's portfolio. **The original site is [info.sahaj.si](https://info.sahaj.si).**
Any other address showing this design or content is a copy.

Everything here, the code included, is © 2026 Sahaj Saliya, **all rights reserved**: it may not be copied, hosted
or reused without written permission. Third-party files keep their own licences. See [LICENSE](LICENSE) and
[SECURITY.md](SECURITY.md).

```sh
npm ci
npm run build    # render the pages from content/ and data/
npm run data     # fetch GitHub data, rebuild embeddings, then build
npm run serve    # http://localhost:5173
```

A GitHub Action (every 12 hours, or run by hand) refreshes `data/` and writes `data/build.json`, the build manifest the footer checks.
