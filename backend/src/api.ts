/**
 *  In dieser Datei schreiben wir einen Controller, der Webrequests von
 *  dem in "app.ts" definierten Webserver beantwortet. Die Methoden werden
 *  in "app.ts" mit einer entsprechenden Webroute verknüpft.
 *  Jede Methode, die mit einer Webroute verknüpft wird, muss einen
 *  "Request" (was angefragt wird) und eine "response" (was unser Server antwortet)
 *  entgegennehmen.
 *  *Wichtig ist, dass jede Response zeitgemäß abgeschlossen wird*, z.B. via 
 *  response.send(...data...)
 *  oder response.end()
 */
import { Request, Response } from 'express';
import { MyDatabase } from './db';
// import bcrypt from 'bcrypt';

export class ApiController {
  public getInfo(request: Request, response: Response): void {
    response.status(200);
    response.send('ok');
  }

  public getNameInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Max',
      lastName: 'Mustermann'
    });
  }

  public getMattesKrausInfo(req: Request, resp: Response): void {
    resp.status(200);
    resp.send({
      firstName: 'Mattes',
      lastName: 'Kraus'
    });
  }

  public getBjarneKlarInfo(req: Request, resp: Response): void {
    resp.status(200);
    resp.send({
      firstName: 'Bjarne',
      lastName: 'Klar'
    });
  }

  public getArissaPowellTeraoInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Arissa',
      lastName: 'Powell Terao'
    });
  }

  public getHelenMagelInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Helen',
      lastName: 'Magel',
      optionalAttribut: 'Informatikstudent | 5tes Semester'
    });
  }

  public getAnnalenaGerweckInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Annalena',
      lastName: 'Gerweck'
    });
  }

  public getJonasSchmidtInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      firstName: 'Jonas',
      lastName: 'Schmidt'
    });
  }

  // generate a session_id (UUID4) and store it in the db. afterwards return session info.
  //should only work if no other valid session bound to the email exist.
  public getNewSessionID(req: Request, resp: Response): void {
    resp.status(200);
    console.log(req);
    resp.send({
      session_id: '15b6c0ba-18cb-4e28-9069-a550c716b42f',
      email: 'test@example.com'
    });
  }

  public postNameInfo(request: Request, response: Response): void {
    console.log(request.params.id);
    console.log(request.body.requestedName);
    response.status(200);
    response.send('ok');
  }

  public async updateUserInfo(request: Request, response: Response): Promise<void> {
    // Man holt sich alle daten mit getUserInfo
    // dann updated man den datensatz mit der gegebenen email adresse
    // alle alten werte === null bleiben gleich, die anderen werden überschrieben
    try {
      // init
      const db = new MyDatabase();
      let queryString = 'email: ' + request.body.email + ','; 
      const pw = request.body.pw;
      const f_name = request.body.f_name;
      const l_name = request.body.l_name;
      const street = request.body.street;
      const house_number = request.body.house_number;
      const city = request.body.city;
      const postal_number = request.body.postal_number;

      // logik
      if(pw) queryString += 'pw: ' + pw + ',';

      // ausführen der query


    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }

  /*
   * gibt einfach json aus der db zurück
   */
  public async getUserInfo(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const s_id = request.params.session_id;
      const email = request.params.email;

      if (await db.validateSessionID(email, s_id)) {

        const userinfos = await db.getUserinfos(email);
        if (userinfos !== null) {
          response.status(200);
          response.send(userinfos);
        } else {
          response.status(400);
          //string durch error json ersetzen
          response.send('no data to given email');

        }
      } else {
        //error json
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }

  public async postLogout(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const s_id = request.params.session_id;
      const email = request.params.email;

      if (await db.validateSessionID(email, s_id)) {

        const resp = await db.deleteSessionID(email);
        if (resp) {
          response.status(200);

        } else {
          response.status(400);
          // respond error json
        }
      } else {
        //error json
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }

  public async postRegisterUser(request: Request, response: Response): Promise<void> {
    // body wird mitgegeben, weil das einfach viel zu viele parameter wären
    const email = request.body.email;
    const pw = request.body.pw;
    const f_name = request.body.f_name;
    const l_name = request.body.l_name;
    const street = request.body.street;
    const house_number = request.body.house_number;
    const city = request.body.city;
    const postal_number = request.body.postal_number;

    //assume all userInfo is correct
    try {
      const db = new MyDatabase();
      const out = await db.insertUser(email, pw, f_name, l_name, street, house_number, city, postal_number);
      if(out)
        response.status(200);
      else {
        response.status(500);
        // respond.sent JSON mit 'Datenbankfehler'
      }
    } catch (error) {
      console.log(error);
      response.status(500);
      // respond.sent JSON mit 'couldnt connect to db'
    }
  }

  /**
   * versucht sich einzuloggen und gibt bei erfolg einen session token zurück
   */
  public async postLoginInfo(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.params.email;
      const pw = request.params.pw;

      if (await db.validateLogin(email, pw)) {
        // wenn login ok, gebe den token zurück    
        response.status(200);
        const sessionToken = await db.generateNewSessionID(email);
        if (sessionToken !== null) {
          JSON.stringify(sessionToken);
          // Setze den Content-Type-Header auf application/json
          response.setHeader('Content-Type', 'application/json');

          // Sende den JSON-String als Antwort
          response.send(sessionToken);
        } else {
          // login unerfolgreich
          response.status(401);
          response.send('login didn\'t work');
        }
      } else {
        // login unerfolgreich
        response.status(401);
        response.send('login didn\'t work');
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }


  public async getVerifySession(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.params.email;
      const session_id = request.params.session_id;

      if (await db.validateSessionID(email, session_id)) {
        response.status(200).json({ valid: true, 'error': {} });

      } else {
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }


}
