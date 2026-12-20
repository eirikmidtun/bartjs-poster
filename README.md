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

## Valgfri lokal KI-oppsummering

WebLLM-oppsummering av Meetup-beskrivelsen er en ekstra funksjon som er slått
av som standard. En vanlig kloning og oppstart av prosjektet endres ikke, og
ingen KI-modell lastes ned når funksjonen er avslått.

For å aktivere funksjonen lokalt:

```bash
cp .env.example .env.local
# sett NEXT_PUBLIC_ENABLE_WEBLLM_SUMMARIES=true i .env.local
pnpm dev
```

Funksjonen krever en nettleser med WebGPU-støtte. Første gang den brukes,
lastes en relativt stor modell ned og lagres i nettleserens cache. Senere
oppsummeringer kan bruke den bufrede modellen. Inference kjører lokalt i
nettleseren; arrangementsteksten sendes ikke til en ekstern KI-tjeneste.

Hvis WebGPU, modellnedlasting eller oppsummering ikke fungerer, brukes den
opprinnelige beskrivelsen fra Meetup-importen automatisk. Oppsummeringen er
kun ment for beskrivelsesfeltet; dato, sted og øvrige arrangementsdata kommer
fortsatt fra parseren og kan redigeres manuelt.

Modellen kan byttes ved å sette `NEXT_PUBLIC_WEBLLM_MODEL_ID`. Standardmodellen
er `Qwen3.5-4B-q4f16_1-MLC`.

## Kommandoer

```bash
pnpm dev          # start utviklingsserveren
pnpm build        # bygg for produksjon
pnpm start        # start produksjonsserveren
pnpm test         # kjør enhetstester
pnpm lint         # kjør linting på alle filer
pnpm typecheck    # sjekk TypeScript-typene
```

## Prosjektstruktur

```text
app/
├── _components/
│   └── poster-studio/       # redigering, forhåndsvisning og eksport
│       ├── ai/              # valgfri lokal WebLLM-oppsummering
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

`NEXT_PUBLIC_*`-verdier bygges inn i klienten når Docker-imaget bygges. Derfor
må WebLLM aktiveres som et build-argument, ikke bare som en runtime-variabel.
Standardverdien er fortsatt `false`:

```bash
cp .env.example .env
# sett NEXT_PUBLIC_ENABLE_WEBLLM_SUMMARIES=true i .env
docker compose build
docker compose up -d
```

Fjern eller sett flagget til `false` og bygg imaget på nytt for å deaktivere
funksjonen. Modell-ID kan på samme måte overstyres i `.env`.

## Lisens

MIT
