# Software-Projekt 2023 – Gruppe 08

Dieses Projekt entstand im Rahmen des Kurses "Software-Projekt" an der Universität Konstanz im Sommersemester 2023. Es handelt sich um eine Webanwendung zur Anzeige und Filterung von lokalen Events und Locations auf einer interaktiven Karte.

> **Wichtiger Sicherheitshinweis:** > Dieses Projekt wurde ausschließlich für den akademischen Kontext und zu Lernzwecken entwickelt. **Es ist nicht für den Einsatz in einer produktiven Umgebung (Production) geeignet.**
> - Passwörter (z.B. für die Datenbank in der `docker-compose.yml`) sind im Klartext gespeichert.
> - Es wird keine Garantie oder Verantwortung für die sichere Speicherung und Verarbeitung von Nutzerdaten übernommen.
> - Bitte nur lokal oder in sicheren Testumgebungen ausführen!

---

## Screenshots

| Startseite | Location Details | Bewertungssystem |
| :---: | :---: | :---: |
| <img src="https://github.com/user-attachments/assets/20acc864-e780-4038-875e-c0f3d62827bc" width="250" alt="Startseite" /> | <img src="https://github.com/user-attachments/assets/ee3e86d3-a4c3-4be6-abee-487d3cce747d" width="250" alt="Ansicht einer Location" /> | <img src="https://github.com/user-attachments/assets/ea012fc4-04ab-4424-969f-1d027219a33f" width="250" alt="Bewertungssystem" /> |
| **Events auf der Mainau** | **Buchungssystem (Schritt 1)** | **Buchungssystem (Schritt 2)** |
| <img src="https://github.com/user-attachments/assets/bb711061-6037-4a63-9955-847cf010cfa2" width="250" alt="Events auf der Mainau" /> | <img src="https://github.com/user-attachments/assets/8d7daf8b-5543-47e6-918d-6862f9e832e1" width="250" alt="Mit Buchungssystem 1" /> | <img src="https://github.com/user-attachments/assets/15f7cd60-00aa-49e2-9a44-2b47e005ed58" width="250" alt="Mit Buchungssystem 2" /> |

---

## Tech Stack

Das Projekt ist in ein Frontend, ein Backend und eine Datenbank unterteilt.

**Frontend:**
- [Angular](https://angular.io/docs)
- [Material Design Components](https://material.angular.io/)
- [Leaflet](https://github.com/bluehalo/ngx-leaflet) (Karten-Integration via OpenStreetMap)

**Backend & Datenbank:**
- [Node.js](https://nodejs.org/) mit [Express](https://expressjs.com/)
- [PostgreSQL](https://www.postgresql.org/) (via Docker)
- [Sequelize](https://sequelize.org/) (ORM)

---

## Lokales Setup & Starten der Anwendung

Um das Projekt lokal auszuführen, benötigst du **Node.js**, **npm** sowie **Docker** (für die Datenbank).

### 1. Datenbank starten
Die PostgreSQL-Datenbank läuft bequem in einem Docker-Container.

```bash
cd database
docker compose up -d
```

*(Die Datenbank ist danach auf `localhost:5432` erreichbar. Die Zugangsdaten stehen in der `docker-compose.yml`.)*

### 2. Backend starten
Das Backend stellt die API-Routen bereit und verbindet sich mit der Datenbank. Öffne ein neues Terminal:

```bash
cd backend
npm install
npm run start
```

*(Das Backend läuft standardmäßig auf 80).*

### 3. Frontend (Angular) starten
Zuletzt wird das Frontend kompiliert und gestartet. Öffne ein weiteres Terminal:

```bash
cd frontend
npm install
ng serve
```

Sobald der Build-Prozess abgeschlossen ist, kannst du die Anwendung in deinem Browser unter **`http://localhost:4200`** öffnen. Getestet auf Google Chrome.

---

## Team (Gruppe 08)

Dieses Projekt wurde im SoSe 2023 von folgendem Team entwickelt:

* **Mattes Kraus** (Scrum Master, Sprint 1)
* **Arissa Powell Terao** (Scrum Master, Sprint 2)
* **Helen Magel** (Scrum Master, Sprint 3)
* **Jonas Schmidt**
* **Leiv Bjarne Klar**
* **Annalena Gerweck**

**Betreuer:** Cedric Wiese (Product Owner) & Maximilian Dürr (Kunde)
