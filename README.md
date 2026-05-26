# Cardano Ecosystem Map

This repository starts with a small YAML-based graph model for a future interactive Cardano ecosystem map.

## Prototype app

A first interactive prototype now lives in the React app under `src/`.

Run it locally with:

- `npm install`
- `npm run dev`

Create a production build with:

- `npm run build`

Deployments to GitHub Pages are handled by `.github/workflows/deploy.yml` when changes are pushed to `main`.

For a custom domain, add a `public/CNAME` file containing only the domain name, such as:

```text
ecosystem.example.com
```

The Vite config uses `base: '/'`, which is appropriate for custom-domain deployments.

The prototype currently provides:

- a layered ecosystem overview
- audience and layer filters
- clickable entity cards
- a detail panel showing metadata, tags, and connected relationships

## Data files

- `data/layers.yaml`: visual stack definitions used to place nodes in broad ecosystem layers
- `data/entities.yaml`: all graph nodes, including protocols, tools, assets, applications, organizations, programs, and actor groups
- `data/relationship-types.yaml`: allowed edge types and their source/target type expectations
- `data/relationships.yaml`: graph edges between entities
- `content/entities/*.md`: optional long-form profiles for selected entities

## Modeling approach

Each entity has:

- an `id`
- an `entity_type`
- an optional `subtype`
- a `layer`
- a short `summary`
- optional `tags`, `audience`, `links`, and `content_file`

`subtype` is a lightweight way to distinguish more specific variants within a broader entity type, such as:

- `actor-group` -> `user-community`, `client-segment`, `implementation-partner`
- `ecosystem-program` -> `education-program`, `accelerator-program`, `trust-network`
- `application` -> `defi-dex`, `nft-marketplace`, `enterprise-saas`

Relationships connect entities using reusable types such as:

- `builds`
- `depends_on`
- `uses`
- `supports`
- `serves`
- `advises`
- `implements_for`
- `offers`
- `funds`

## Why this shape

This keeps three concerns separate:

- visual layer placement
- node identity and metadata
- relationship graph structure

That separation should make it easier to support multiple visualizations later, including:

- a layered ecosystem diagram
- a force-directed relationship map
- actor-centric views showing who builds, uses, governs, or depends on each part of the ecosystem

## Adoption view

The current model also supports an adoption pathway view:

- enterprise and government actors can consume standardized services from applications or platforms
- solution providers can sit between client segments and the technical stack
- bespoke solution delivery can be represented with relationships such as `advises` and `implements_for`
