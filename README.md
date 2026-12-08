# Numico

Numico is een Nederlandstalig dashboard voor je boekhouding. Je kunt een account aanmaken, bonnen uploaden en je boekingen en rapporten bekijken. De [3D-bondemo](https://numiconl-v2.vercel.app/#bon-demo) gebruikt alleen voorbeeldgegevens.

## Lokaal starten

Gebruik Node.js 24, net als op Vercel. Installeer de dependencies met `npm ci`. Maak een `.env.local` voor een aparte Supabase-testomgeving:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=<supabase-testproject-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<supabase-testproject-publishable-key>
```

Start met `npm run dev` en open [localhost:3000](http://localhost:3000). Voor de ingelogde flow gebruikt Numico Supabase Auth, de tabel `bookings` en de privébucket `receipts`. Het databaseschema en de toegangsregels staan niet in deze repository. Gebruik geen productiegegevens of echte bonnen in tests.

## Belangrijke routes

- `/#bon-demo`: openbare 3D-voorbeeldbon
- `/register` en `/login`: registreren en inloggen
- `/app`: dashboard
- `/app/bonnetjes`: volledig bonnenoverzicht
- `/app/rapporten`: rapporten

## Controleren en publiceren

```bash
node --test tests/*.test.mjs
npm run build
```

`main` in `Bekoo023/numiconl` wordt automatisch uitgerold naar Vercel. Controleer in het Vercel-project `numiconl` of de verwachte commit onder Production op Ready staat. De productie-URL is [numiconl-v2.vercel.app](https://numiconl-v2.vercel.app).

## Geteste bonnenflow (7 december 2026)

- [#2](https://github.com/Bekoo023/numiconl/pull/2): ongeldige bedragen en btw worden vóór het uploaden tegengehouden.
- [#3](https://github.com/Bekoo023/numiconl/pull/3): bevestigde afwijzing ruimt op en laat opnieuw proberen; onzekere uitkomst bewaart de bijlage.
- [#4](https://github.com/Bekoo023/numiconl/pull/4): mislukte, lege en gevulde lijst onderscheiden.
- [#5](https://github.com/Bekoo023/numiconl/pull/5): mobiele test van onzeker opslaan, een oudere bon in de volledige lijst, mislukte laadactie en succesvolle herpoging.
- [Vercel](https://vercel.com/bekos-projects-14024cb0/numiconl/12EuQa2SH6vDtJLwi8VtNr3FL12y): productiecommit 6f42c28e852bda1be901b4f34e5cf77b08f8a933 Ready; demo en loginpagina bij uitgelogde toegang tot Bonnetjes gecontroleerd. De bonnenflow is getest met voorbeeldgegevens en gesimuleerde opslag, niet ingelogd in productie.
