/**
 * In dieser Datei konfigurieren wir einen Express Webserver, der es uns ermöglicht,
 * verschiedene Routen anzugeben und zu programmieren.
 * Hier verzichten wir auf die Klassendefinition, da diese nicht nötig ist.
 * 
 * Weiterführende Links:
 * https://expressjs.com/en/starter/basic-routing.html
 */
import errorHandler from 'errorhandler';
import express from 'express';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';

// import { ApiController } from './api';
// import { MyDatabase } from './db';
import { EventController } from './api-controllers/eventController';
import { ForumController } from './api-controllers/forumController';
import { NameController } from './api-controllers/nameController';
import { OrderController } from './api-controllers/orderController';
import { PaymentController } from './api-controllers/paymentController';
import { SessionController } from './api-controllers/sessionController';
import { UserController } from './api-controllers/userController';

// Express server instanziieren
const app = express();

// Express Konfiguration
app.set('port', 80);

// "JSON" Daten verarbeiten falls der Request zusätzliche Daten im Request hat
app.use(express.json());
// "UrlEncoded" Daten verarbeiten falls in der Request URL zusätzliche Daten stehen (normalerweise nicht nötig für Angular)
app.use(express.urlencoded({ extended: true }));
// Wir erlauben alle "Cross-Origin Requests". Normalerweise ist man hier etwas strikter, aber für den Softwareprojekt Kurs
// erlauben wir alles um eventuelle Fehler zu vermeiden.
app.use(cors({ origin: '*' }));
// erlaube cookie parsing
app.use(cookieParser());


/**
 *  init controllers
 */

const ec = new EventController();
const fc = new ForumController();
const nc = new NameController();
const oc = new OrderController();
const pc = new PaymentController();
const sc = new SessionController();
const uc = new UserController();
//const api = new ApiController();
//const db = new MyDatabase();

/**
 *  API Routen festlegen
 *  Hier legen wir in dem "Express" Server neue Routen fest. Wir übergeben die Methoden
 *  unseres "ApiControllers", die dann aufgerufen werden sobald jemand die URL aufruft.
 *  Beispiel
 *  app.get('/api', api.getInfo);
 *       ↑     ↑          ↑
 *       |     |     Diese Methode wird aufgerufen, sobald ein Nutzer die angebene
 *       |     |     URL über einen HTTP GET Request aufruft.
 *       |     |      
 *       |   Hier definieren sie die "Route", d.h. diese Route
 *       |   ist unter "http://localhost/api" verfügbar
 *       |   
 *   Für diese Route erwarten wir einen GET Request.
 *   Auf derselben Route können wir auch einen POST
 *   Request angeben, für den dann eine andere Methode
 *   aufgerufen wird.
 * 
 *  Weiterführende Links:
 *  - Übersicht über verschiedene HTTP Request methoden (GET / POST / PUT / DELETE) https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods
 *  - REST Architektur: https://de.wikipedia.org/wiki/Representational_State_Transfer
 * 
 *  Bitte schaut euch das Tutorial zur Backend-Entwicklung an für mehr Infos bzgl. REST
 * 
 * Für DB: Datenbank dem APIController Konstruktor mitgeben
 */
app.get('/api', nc.getInfo);
/* about us */
app.get('/api/mattes-kraus', nc.getMattesKrausInfo);
app.get('/api/bjarne-klar', nc.getBjarneKlarInfo);
app.get('/api/arissa-powell-terao', nc.getArissaPowellTeraoInfo);
app.get('/api/helen-magel', nc.getHelenMagelInfo);
app.get('/api/annalena-gerweck', nc.getAnnalenaGerweckInfo);
//app.post('/api/name/:id', nc.postNameInfo);

app.post('/api/locations', ec.postGetLocations);
app.post('/api/locationGetInfo', ec.getLocationInfo);
app.post('/api/eventGetInfo', ec.getEventInfo);
app.post('/api/events', ec.postGetEventsAndAvgStars);
app.get('/api/verify', sc.getVerifySession);     // :email/:session_id
app.post('/api/verifyPassword', uc.postVerifyPassword); // :email/:password/:session_id
app.post('/api/usersGetInfo', uc.getUserInfo);   // :email/:session_id
app.post('/api/users/update', uc.updateUserInfo); //:email/:session_id // huge issue: passwords
app.post('/api/login', sc.postLoginInfo);        // :email/:password
app.post('/api/logout', sc.postLogout);          // :email/:session_id
app.post('/api/register', uc.postRegisterUser); // implemented but no verify of input data and sessionId, frontend!
app.post('/api/tickets', oc.getUserTickets);
app.post('/api/getForumData', fc.getForumData);
app.post('/api/insertForumData', fc.insertForumData);
app.post('/api/getAllComments', fc.getCommentsByEmail);

/* payments */
app.post('/api/pay/verify-country/hcipal', pc.postVerifyHcipal);
app.post('/api/pay/verify-country/swpsafe', pc.postVerifySwpsafe);
app.post('/api/pay/verify-country/bachelorcard', pc.postVerifyBachelorcard);
app.post('/api/pay/hcipal', pc.postHcipal); // accountName, accountPassword, eventID, discount_code, ticketTypes
app.post('/api/pay/swpsafe', pc.postSwpsafe); // cardCode, eventID, discount_code, ticketTypes
app.post('/api/pay/bachelorcard', pc.postBachelorcard); // cardNumber, FullName, ecurityCode, expDate, eventID, discount_code, ticketTypes
//app.post('/api/test', api.test);

/* vouchers */
app.post('/api/verifyVoucher', pc.postVerifyVoucher); // discount_code, eventID, ticketTypes


// Falls ein Fehler auftritt, gib den Stack trace aus
if (process.env.NODE_ENV === 'development') {
  app.use(errorHandler());
}

/**
 *  Dateien aus dem "public" und "img" Ordner werden direkt herausgegeben.
 *  D.h. falls eine Datei "myFile.txt" in dem "public" Ordner liegt, schickt der Server
 *  diese Datei wenn die "http://localhost/myFile.txt" URL aufgerufen wird.
 *  Dateien, die im 'img' Ordner liegen, können über den Pfad 'http://localhost/img/'
 *  abgerufen werden.
 *
 *  Das 'frontend/' Projekt wurde so konfiguriert, dass der 'build' Befehl (bzw. 'npm run build')
 *  im Frontend Projekt die 'transpilierten' Dateien in den 'public' Ordner des backend Projekt legen.
 *  Das kann nützlich sein, falls das ganze Projekt via Docker laufbar sein soll
 *  (erst nach Aushandeln für Bonuspunkte via User Story!)
 */
app.use('/', express.static('public'));
app.use('/img', express.static('img'));

/**
 *  Hier wird die "default Route" angegeben, d.h. falls der Server nicht weiß wie er auf "/random-request" antworten soll
 *  wird diese Methode aufgerufen. Das Frontend Angular hat selbst ein eigenes Routing, weswegen wir immer die "index" Seite
 *  von Angular schicken müssen. Falls eine der zuvor angegebenen Routen passt, wird diese Methode nicht aufgerufen.
 *  Diese Route funktioniert erst, sobald der 'build' Schritt im Frontend ausgeführt wurde und ist nur von Relevanz, falls
 *  das Projekt via Docker laufbar sein soll (siehe oben).
 */
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Wir machen den konfigurierten Express Server für andere Dateien verfügbar, die diese z.B. Testen oder Starten können.
export default app;