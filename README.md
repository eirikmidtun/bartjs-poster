![Eksempel på BartJS-plakat](https://github.com/user-attachments/assets/c73ed0d2-da5b-40c6-a5c0-fa251a4a7e99)

# BartJS Plakatgenerator

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-blue?logo=typescript)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-11-F69220?logo=pnpm)](https://pnpm.io/)

En enkel webapp for å lage arrangementsplakater for BartJS Trondheim. Lim inn lenken til et BartJS-arrangement på Meetup for å hente inn arrangementsdata automatisk, gjør eventuelle justeringer og last ned plakaten som en A4-PDF.

## Kom i gang

```bash
git clone https://github.com/eirikmidtun/bartjs-poster.git
cd bartjs-poster
pnpm install
pnpm dev
# åpne http://localhost:3000
```

## Kommandoer

```bash
pnpm dev          # start utviklingsserveren
pnpm build        # bygg for produksjon
pnpm start        # start produksjonsserveren
pnpm lint         # kjør linting på alle filer
pnpm typecheck    # sjekk TypeScript-typene
```

## Prosjektstruktur

```text
app/
├── _components/
│   └── poster-studio/       # redigering, forhåndsvisning og eksport
│       ├── editor/          # skjema og redigeringskontroller
│       ├── hooks/           # tilstand, Meetup-import, QR og PDF
│       ├── lib/             # typer, konstanter og datohjelpere
│       └── preview/         # A4-plakatens visuelle komponenter
├── _lib/
│   └── meetup.ts            # delte Meetup-typer
├── api/
│   └── meetup/              # API-rute, validering og Meetup-parser
├── globals.css              # globale stiler og fargevariabler
├── layout.tsx               # metadata og appens rotlayout
└── page.tsx                 # hovedsiden
public/                      # logoer, ikoner og manifest
```

## Tilpasning

Standardverdier for plakaten ligger i:

```text
app/_components/poster-studio/lib/constants.ts
```

Her kan du blant annet endre standarddato, sted, agenda og sponsorlogo. Utformingen av redigeringspanelet og plakaten ligger i CSS-modulene i `app/_components/poster-studio/`.

Importerfunksjonen støtter BartJS-arrangementer på Meetup. Den henter informasjon fra arrangementsiden og fyller ut feltene i plakaten automatisk.

## Docker

```bash
docker compose build    # bygg containeren
docker compose up -d    # kjør containeren
docker compose down     # stopp containeren
```

## Lisens

MIT
