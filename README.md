# Canary-Trap

A normal computer has no idea when an intruder is reading its files. A computer protected by Canary-Trap has a **decoy**: a fake secret, such as "Admin passwords 2026", that nobody has a reason to open. The moment someone does, the server records their IP address and alerts the admin.

This repository is a redesigned copy of `Canary-trap`. The website is an interactive 3D model of Pakistan and the world. Pick two computers, press **Attack**, and see which one notices.

![The map](docs/map.jpg)

## Run it

You need Python 3.11 or newer, Node 20.19 or newer (or 22.12 or newer), and PostgreSQL.

### 1. Database

```sql
CREATE USER canary PASSWORD 'choose-a-password';
CREATE DATABASE canary_db OWNER canary;
```

### 2. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp ../.env.example .env          # then edit it, see below
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

In `.env`, set the password in `DATABASE_URL`, and create the two keys:

```bash
python -c "import secrets; print(secrets.token_hex(32))"                                   # JWT_SECRET
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"  # FERNET_KEY
```

The tables are created on first start. The decoy console starts with the API, on TCP port 9001. Never commit `.env`.

### 3. Website

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

`npm run build` makes the production files in `dist`, and `npm run preview` serves them. Both servers pass `/api` on to port 8000.

The **first account** you register becomes the admin. Everyone after that is a normal user.

The map and the simulation also work without the backend. The header then says "Server offline, simulation only".

## Put the website online

`netlify.toml` is ready for Netlify. It publishes the website only, so visitors get the map and every simulated attack. Accounts, the vault, real alerts and port 9001 need the backend, which has to run on a server of your own.

## Show it live

1. Sign in as the admin. In the vault, add one real secret and one decoy.
2. Leave the admin on the map. In a second browser, sign in as a normal user and open the decoy.
3. The user sees nothing unusual. Within a few seconds the admin watches the alert play on the map.
4. Or touch the fake console from another computer: `nc <server-ip> 9001`

## How the website is organised

| Folder | What is in it |
|---|---|
| `src/data` | Every place, the city links and the undersea routes |
| `src/sim.js` | Works out the stages of an attack and moves it forward |
| `src/live.js` | Watches the server and plays real alerts |
| `src/scene/engine.js` | Camera, drawing, and flying between levels |
| `src/scene/{world,map,city,room,coast}.js` | One file per level |
| `src/scene/{houses,landmarks,rooms}` | The models |
| `src/ui`, `src/views` | Panels and pages |
| `tools` | Scripts that made the map, globe and Urdu font files |

To add a computer, add it to `src/data/network.js`, then give it a building in `scene/houses` and a room in `scene/rooms`.

## Real and simulated

Alerts are always labelled. "Recorded by the server" means the backend stored it. "Simulated" means nothing was sent. For a real alert the site shows only the IP address and whether it was local or remote. It never guesses a city or country.

## Sources

- Borders and rivers: [Natural Earth](https://www.naturalearthdata.com), public domain. Pakistan is drawn from its Pakistan point-of-view file.
- Heights: NOAA ETOPO, public domain, with a little added detail. The boards show the shape of the land and are not survey data.
- Undersea routes are simplified. They follow the general path of AAE-1 and the Caucasus Cable System.
- Fonts: Overpass, Overpass Mono and Noto Nastaliq Urdu, SIL Open Font License.
