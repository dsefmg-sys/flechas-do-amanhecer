# Ruleset da `main` — comando pronto

O conector GitHub (MCP) usado pelo Muse nao tem ferramenta de rulesets
(conferido em `list-tools` em 01/01/2027: nenhuma ferramenta de
ruleset/branch-protection), entao a protecao nao foi aplicada por aqui.

Para aplicar (bloqueia force-push e delecao da branch default, **sem**
exigir PR), com o `gh` logado na conta dona do repo:

```bash
gh api -X POST repos/dsefmg-sys/flechas-do-amanhecer/rulesets --input - <<'JSON'
{
  "name": "main-protegida",
  "target": "branch",
  "enforcement": "active",
  "conditions": {
    "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] }
  },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" }
  ]
}
JSON
```

Conferir depois:

```bash
gh api repos/dsefmg-sys/flechas-do-amanhecer/rulesets
```

Alternativa pela interface: Settings > Rules > Rulesets > New branch
ruleset, alvo `main`, regras "Restrict deletions" e "Block force pushes".
