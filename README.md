# Acompanhe seu Vereador

A public guide to legislative activity in Pindamonhangaba, maintained by Observatório Social do Brasil – Pindamonhangaba. Residents can follow a council member, inspect the documents behind a count and open the municipal source. The interface uses Brazilian Portuguese.

[Public portal](https://acompanhe-seu-vereador.vercel.app) · [Institutional identity](https://pindamonhangaba.sistemaosb.com.br/institucional/) · [National identity charter](https://www.osbrasil.org.br/carta-de-identidade/)

## Local development

Use Node.js 24 and the committed npm lockfile. Run these commands from the repository root.

```sh
npm ci
npm run collect
npm run dev
```

With no municipal API token, collection uses the labelled fixture. Visit the address printed by Next.js. A development build can contain sample records. Production collection requires the municipal credential.

## Architecture

The municipal open-data API supplies council membership, proposals and enacted legislation. The collector validates responses, normalizes records, applies editorial omissions and stages generated files. The application reads a build-time dataset. Public downloads are served from the same deployment as its pages. No separate database service is required.

| Interface | Purpose |
| --- | --- |
| `scripts/collect.ts` | Collection entry point and production checks |
| `src/lib/camara/` | Municipal client, response validation and official origin restrictions |
| `src/lib/data/` | Record normalization, filtering, search and statistics |
| `/api/busca?q=iluminação` | Search suggestions and result counts |
| `/api/health` | Published revision, collection timestamp and proposal count |
| `/dados/manifesto.json` | Source, collection mode, scope and totals |
| `/dados` | Download links and public field descriptions |
| `/metodologia` | Counting rules, classification and source limitations |

Preserve municipal wire keys, existing public data fields and published links when changing internal names. Each proposal has one identity even when several members sign it. A withheld summary must stay withheld in search and downloads.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npx playwright test --project=desktop-chromium --project=android-412
```

The build invokes collection. End-to-end tests start the built application on port 3100 by default. Set E2E_URL to check a deployed instance. Use the fixture for deterministic acceptance tests.

## Operations

Before releasing, record the active production deployment, health response and data manifest. Compare candidate totals against the published snapshot and investigate missing types or authors. Check one profile total against its filtered list, open its municipal source and compare the same record in the download. Restore the previous verified production deployment if the replacement serves incomplete or sample data. Confirm the restored revision at the public health endpoint.

The scheduled refresh and freshness monitor are defined in [.github/workflows](.github/workflows). Consult the [collection runbook](docs/operacao/atualizar-dados.md) and [operator guide](docs/GUIA-DO-OBSERVATORIO.md). Keep credentials in the deployment environment. Report sensitive corrections privately to pindamonhangaba@osbrasil.org.br. See the [security policy](.github/SECURITY.md) for vulnerability reports.

## License

The [MIT license](LICENSE) covers the software. Municipal records retain their attribution. The institutional name and artwork are outside the software license.
