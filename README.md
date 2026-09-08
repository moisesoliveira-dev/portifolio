# Portfólio orbital — React + p5.js

Portfólio interativo em 3D: cada cubo na esfera é um repositório público do GitHub. Arraste para orbitar (`orbitControl`), passe o mouse para ver detalhes e clique para abrir o repo.

## Setup

```bash
npm install
```

Crie um `.env` (já existe um de exemplo) com seu username:

```env
VITE_GITHUB_USERNAME=seu-usuario
```

Também dá para editar `src/config.ts` (nome, título, tagline).

```bash
npm run dev
```

## Stack

- React + Vite + TypeScript
- p5.js (WEBGL + `orbitControl`)
- GitHub REST API (repositórios públicos)
