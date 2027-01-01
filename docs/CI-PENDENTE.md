# CI pendente de ativacao

O GitHub App do Muse nao tem permissao `workflows`, entao a escrita em `.github/workflows/ci.yml` retornou 403 (`Resource not accessible by integration`) em 01/01/2027.

Para ativar: conceder a permissao de workflows ao app, ou criar `.github/workflows/ci.yml` pela interface do GitHub colando o conteudo abaixo, e apagar este arquivo.

```yaml
name: CI

# CI barata da Fase 2 de padronizacao: 1 job rodando os testes existentes.
# Repo publico: minutos de Actions ilimitados nos runners padrao.
on:
  push:
    branches: [main]
    paths-ignore: ["docs/**", "**.md"]
  pull_request:
    paths-ignore: ["docs/**", "**.md"]

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

permissions:
  contents: read

jobs:
  testes:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - name: Gitleaks (segredos)
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Testes (portao equivalente, sem package.json)
        run: node testes.js
```
