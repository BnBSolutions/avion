# Avion: front end pentru bilete de avion

Next.js 16 (App Router) + TypeScript. Design premium, fotografii reale (Unsplash, licență gratuită).

## Pornire

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # producție
EXPORT=1 npm run build       # site static în out/, se poate urca pe orice hosting
```

## Pagini

| Ruta | Ce face |
|---|---|
| `/` | Căutare, destinații, tabloul plecărilor, alerte de preț, FAQ |
| `/zboruri?from=KIV&to=PAR&dep=…` | Rezultate: prețuri pe ±3 zile, filtre, sortare |
| `/rezervare?…&f=<id>` | Rezervare în 3 pași: tarif, călători, plată |
| `/confirmare` | Bilet cu codul rezervării |
| `/plecari` | Tabloul plecărilor și sosirilor KIV |

## Unde se conectează datele reale

- `lib/data.ts`: `generate()` produce zboruri demonstrative. Înlocuiește-l cu un apel la API-ul de zboruri (de ex. un Route Handler în `app/api/`).
- `components/Board.tsx`: orare demonstrative, de înlocuit cu datele aeroportului.
- `components/Booking.tsx`, pasul „Plata”: aici se conectează procesatorul de plăți.
- Imaginile sunt în `public/img/`.
