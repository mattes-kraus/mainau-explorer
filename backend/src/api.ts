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
  }

  /*
   * gibt einfach json aus der db zurück
   */
  public async getUserInfo(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const userinfos = await db.getUserinfos(request.params.email);
      if (userinfos !== null) {
        response.status(200);
        response.send(userinfos);
      } else {
        response.status(400);
        response.send('no data to given email');

      }
    } catch (error) {
      console.log(error);
      response.status(500);
      response.send('database error');
    }
  }

  public async postLogout(request: Request, response: Response): Promise<void> {
    // wir nehmen aus den Parametern die Email
    // und deleten alle sessions mit dieser email
  }

  public async postRegisterUser(request: Request, response: Response): Promise<void> {
    // body wird mitgegeben, weil das einach viel zu viele parameter wären
    // wir rufen db.insertUser mit body info auf
  }

  /**
   * versucht sich einzuloggen und gibt bei erfolg einen session token zurück
   */
  public async postLoginInfo(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      // THIS CHANGE WAS MADE BY FRONT END FOR STUFF TO WORK, UP FOR DEBATE!
      // (changed params to body)
      const email = request.body.email;
      const pw = request.body.pw;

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
      response.status(500);
      response.send('login failed, server didn\'t respond');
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
