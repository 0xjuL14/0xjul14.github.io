# 0xjul14.github.io

`0xjuL14://notes`: minhas anotações pessoais de cibersegurança, sistemas e DevSecOps, publicadas pelo GitHub Pages em https://0xjul14.github.io/

## Estrutura

```
.
├── index.html      # estrutura da página (HTML)
├── css/
│   └── style.css   # todo o visual (cores, cartões, modais, terminal)
└── js/
    ├── notes.js    # CONTEÚDO: lista de notas (NOTES) e dados do about (ABOUT)
    └── main.js     # LÓGICA: busca, filtros, modais, editor, matrix rain, atalhos
```

A ordem dos scripts no `index.html` importa: `notes.js` vem antes de `main.js`, porque a lógica usa as variáveis `NOTES` e `ABOUT` definidas no conteúdo.

## Como adicionar uma nota

1. Abra `js/notes.js`.
2. Copie um objeto da lista `NOTES` e troque `id` (um número que ainda não existe), `tag`, `title`, `date` (`AAAA-MM-DD`), `prev` e `body` (HTML).
3. Use `pu:true` para a variante magenta (tags `linux`, `ctf`, `clang`, `aulas`, `cripto`).
4. Faça commit: o GitHub Pages publica sozinho em 1 ou 2 minutos.

## Atalhos

- `Ctrl+K`: busca
- `Esc`: fecha janelas
- `Ctrl+Shift+A`: modo admin (só esconde/mostra botões; as edições feitas por ele não são salvas)

## Testar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```
