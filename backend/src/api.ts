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

export class ApiController {
  public getInfo(request: Request, response: Response): void {
    response.status(200);
    response.send('ok');
  }


  public getMattesKrausInfo(req: Request, resp: Response): void {
    resp.status(200);
    resp.send({
      first_name: 'Mattes',
      last_name: 'Kraus',
      semester: 4,
      course: 'B.Sc. Computer Science',
      email: 'mattes.kraus@uni-konstanz.de'
    });
  }

  public getBjarneKlarInfo(req: Request, resp: Response): void {
    resp.status(200);
    resp.send({
      first_name: 'Bjarne',
      last_name: 'Klar',
      semester: 6,
      course: 'B.Sc. Computer Science',
      email: 'leiv.klar@uni-konstanz.de'
    });
  }

  public getHelenMagelInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      first_name: 'Helen',
      last_name: 'Magel',
      semester: 5,
      course: 'B.Sc. Computer Science',
      email: 'helen.magel@uni-konstanz.de'
    });
  }

  public getAnnalenaGerweckInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      first_name: 'Annalena',
      last_name: 'Gerweck',
      semester: 4,
      course: 'B.Sc. Computer Science',
      email: 'annalena.gerweck@uni-konstanz.de'
    });
  }

  public getArissaPowellTeraoInfo(request: Request, response: Response): void {
    response.status(200);
    response.send({
      first_name: 'Arissa',
      last_name: 'Powell Terao',
      semester: 4,
      course: 'B.Sc. Computer Science',
      email: 'arissa.powell-terao@uni-konstanz.de'
    });
  }

  /**
   * Generate a session_id (UUID4) and store it in the db. afterwards return session info.
   * should only work if no other valid session bound to the email exist.
   */
  public getNewSessionID(req: Request, resp: Response): void {
    resp.status(200);
    console.log(req);
    resp.send({
      session_id: '15b6c0ba-18cb-4e28-9069-a550c716b42f',
      email: 'test@example.com'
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
    console.log(request.body.id);
    console.log(request.body.requestedName);
    response.status(200);
    response.send('ok');
  }

  /**
   * Man holt sich alle daten mit getUserInfo
   * dann updated man den datensatz mit der gegebenen email adresse
   * alle alten werte === null bleiben gleich, die anderen werden überschrieben
   * @param request
   * @param response 
   */
  public async updateUserInfo(request: Request, response: Response): Promise<void> {
    try {
      // init
      const db = new MyDatabase();
      // validate session
      const s_id = request.cookies.session_id;
      const email = request.cookies.email;
      // update user field
      console.log('isValid' + await db.validateSessionID(email, s_id));
      if (await db.validateSessionID(email, s_id)) {
        await db.updateUserfield(email, String(request.body.key), request.body.data);
        response.status(200).json({ valid: true, 'error': {} });
      } else {
        //error json
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
      }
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
      const s_id = request.cookies.session_id;
      const email = request.cookies.email;

      if (await db.validateSessionID(email, s_id)) {

        const userinfos = await db.getUserinfos(email);
        if (userinfos !== null) {
          response.status(200);
          response.send(userinfos);
        } else {
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });

        }
      } else {
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }

  public async postLogout(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const s_id = request.cookies.session_id;
      const email = request.cookies.email;

      if (await db.validateSessionID(email, s_id)) {

        const resp = await db.deleteSessionID(email);
        if (resp) {
          response.status(200).json({ valid: true, 'error': {} });
        } else {
          // respond error json, delete didnt work
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
        }
      } else {
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }

  public async postRegisterUser(request: Request, response: Response): Promise<void> {
    const email = request.body.email;
    const password = request.body.password;
    const first_name = request.body.first_name;
    const last_name = request.body.last_name;
    const street = request.body.street;
    const house_number = request.body.house_number;
    const city = request.body.city;
    const postal_number = request.body.postal_number;

    //assume all userInfo is correct
    try {
      const db = new MyDatabase();
      const out = await db.insertUser(email, password, first_name, last_name, street, house_number, city, postal_number);
      if (out) {
        response.status(200).json({ valid: true, 'error': {} });
      } else {
        //datenbankfehler
        response.status(401).json({ valid: false, 'error': { code: 'email_invalid', message: 'email invalid.' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });

    }
  }

  public async postVerifyPassword(request: Request, response: Response): Promise<boolean> {
    try {
      const db = new MyDatabase();
      const session_id = request.cookies.session_id;
      const email = request.cookies.email;
      const password = request.body.password;

      if (await db.validateSessionID(email, session_id)) {
        if (await db.validateLogin(email, password)) {
          // session exists and password is valid -> return true
          response.status(200).json({ valid: true, 'error': {} });
          return true;
        } else {
          response.status(401).json({ valid: false, 'error': { code: 'password_invalid', message: 'password invalid.' } });
          return false;
        }

      } else {
        response.status(401).json({ valid: false, 'error': { code: 'session_invalid', message: 'session invalid.' } });
        return false;
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }

  /**
   * versucht sich einzuloggen und gibt bei erfolg einen session token zurück
   */
  public async postLoginInfo(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.body.email;
      const password = request.body.password;

      if (await db.validateLogin(email, password)) {
        // wenn login ok, gebe den token zurück    
        response.status(200);
        const sessionToken = await db.generateNewSessionID(email);
        if (sessionToken !== null) {
          JSON.stringify(sessionToken);
          response.cookie('session_id', sessionToken.getSession_id(), { httpOnly: true });
          response.cookie('email', sessionToken.getEmail(), { httpOnly: true });
          response.status(200);
          response.send(sessionToken);
        } else {
          // login unerfolgreich
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
        }
      } else {
        // login unerfolgreich
        response.status(401).json({ valid: false, 'error': { code: 'credentials_invalid', message: 'credentials are invalid.' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }

  public async getVerifySession(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot verify
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
      } else {
        if (await db.validateSessionID(email, session_id)) {
          response.status(200).json({ valid: true, 'error': {} });

        } else {
          response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }

  /*
   * gibt einfach json aus der db zurück
   */
  public async getLocationInfo(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const name = request.body.name;

      const locationinfos = await db.getLocationinfos(name);
      if (locationinfos !== null) {
        response.status(200);
        response.send(locationinfos);
      } else {
        response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }

  /*
   * gibt einfach json aus der db zurück
   * [TODO] hier werden keine validate cookies abgefragt! Idee: einfach das ganze api schützen
   * und nicht jeden einzelnen endpunkt selbst... Gibts wohl auch schon im Tutorial 
   */
  public async getEventInfo(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const id = request.body.id;

      const eventinfos = await db.getEventinfos(id);
      if (eventinfos !== null) {
        response.status(200);
        response.send(eventinfos);
      } else {
        response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
    }
  }
}