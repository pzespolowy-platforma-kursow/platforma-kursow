Perf tests
==========

Pliki:
- `overload-k6.js` — skrypt k6 do testów przeciążeniowych (HTTP POST /courses dużym payloadem).
- `microbench.js` — mikrobenchmark Node używający `ts-node` do uruchomienia metod serwisów i pomiaru czasu.

Szybkie uruchomienie:

1) Zainstaluj zależności (w katalogu `backend-nest`):

```bash
npm install
```

2) Uruchom microbench (lokalnie):

```bash
cd backend-nest
node perf/microbench.js
```

Skrypt używa `ts-node` w trybie `transpileOnly`, a serwisy uruchamiane są z mockiem `PrismaService` — to daje stabilne, powtarzalne microbench (bez realnej bazy).

3) Uruchom test przeciążeniowy k6 (wymaga k6 lub Dockera):

- lokalnie (jeśli masz k6):

```bash
k6 run perf/overload-k6.js
```

- przez Dockera:

```bash
docker run --rm -i grafana/k6 run - < perf/overload-k6.js
```

Uwaga: aby testować prawdziwą integrację (DB + backend), uruchom stack z `docker compose up --build`, wykonaj migracje i seed, potem uruchom `k6` skierowany na prawdziwy endpoint (np. `http://localhost:3000/courses`).

Uruchamianie microbench z prawdziwą bazą:

1. Uruchom bazę i backend (docker-compose):

```bash
docker compose up --build -d
cd backend-nest
npx prisma migrate deploy
npx prisma db seed
```

2. Uruchom microbench z realnym DB:

```bash
# ustawia REAL_DB=1 i uruchamia benchmark
REAL_DB=1 node perf/microbench.js
```

Na Windows PowerShell użyj:

```powershell
$env:REAL_DB='1'; node perf/microbench.js
```

Kryteria i wskazówki:
- Test przeciążeniowy: waliduj p95/p99 latencję, odsetek błędów i zużycie zasobów.
- Microbench: wykonaj kilka uruchomień, użyj warm-up i oblicz średnią (avg) + stddev.

Chcesz, żebym uruchomił któryś z tych testów lokalnie (np. odpalił `microbench.js` lub uruchomił `k6` przez Docker)?
