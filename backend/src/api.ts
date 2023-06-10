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
import { Hcipal, Bachelorcard, Swpsafe } from './payment';
import bcrypt from 'bcrypt';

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
    console.log(request.body.id);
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
    // body wird mitgegeben, weil das einfach viel zu viele parameter wären
    const email = request.body.email;
    const password = request.body.password;
    const f_name = request.body.f_name;
    const l_name = request.body.l_name;
    const street = request.body.street;
    const house_number = request.body.house_number;
    const city = request.body.city;
    const postal_number = request.body.postal_number;

    //assume all userInfo is correct
    try {
      const db = new MyDatabase();
      const out = await db.insertUser(email, password, f_name, l_name, street, house_number, city, postal_number);
      if (out) {
        response.status(200).json({ valid: true, 'error': {} });
      } else {
        //datenbankfehler
        response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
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


  public async postHcipal(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;
      const pay_email = request.body.email;
      const eventID = request.body.eventID;
      const password = request.body.password;

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with payment
          // first fetch amount from db
          const amount = await db.getPrice(eventID);
          if (!amount) {
            response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
          }
          const hci = new Hcipal(pay_email, password, amount);
          if (await hci.getCountry() !== 'germany') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
          }

          const resp = await hci.validate();
          if (resp.success) {
            const resp_pay = await hci.pay(resp.token);
            if (resp_pay.success) {
              await db.insertOrder(email, eventID);
            } else {
              response.status(resp_pay.status).json({ success: false, status: resp_pay.status, error: resp_pay.error });
            }
          } else {
            response.status(resp.status).json({ success: false, status: resp.status, error: resp.error });
          }
          response.status(200).json({ success: true, status: '200', error: '' });
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
    }
  }

  public async postSwpsafe(request: Request, response: Response): Promise<void> {
    try {

      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;

      const eventID = request.body.eventID;
      const code = request.body.code;

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with payment
          // first fetch amount from db
          const amount = await db.getPrice(eventID);
          if (!amount) {
            response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
          }
          const swp = new Swpsafe(code, amount);
          if (await swp.getCountry() !== 'Deutschland') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
          }

          const resp = await swp.validate();
          if (resp.success) {
            const resp_pay = await swp.pay(resp.token);
            if (resp_pay.success) {
              await db.insertOrder(email, eventID);
            } else {
              response.status(resp_pay.status).json({ success: false, status: resp_pay.status, error: resp_pay.error });
            }
          } else {
            response.status(resp.status).json({ success: false, status: resp.status, error: resp.error });
          }
          response.status(200).json({ success: true, status: '200', error: '' });
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
    }
  }

  public async postBachelorcard(request: Request, response: Response): Promise<void> {
    try {

      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;

      const eventID = request.body.eventID;
      const fullname = request.body.fullname;
      const cardnumber = request.body.cardnumber;
      const security = request.body.security;
      const expdate = request.body.expdate;

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with payment
          // first fetch amount from db
          const amount = await db.getPrice(eventID);
          if (!amount) {
            response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
          }
          const blc = new Bachelorcard(fullname, cardnumber, security, expdate, amount);
          if (await blc.getCountry() !== 'de') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
          }

          const resp = await blc.validate();
          if (resp.success) {
            const resp_pay = await blc.pay(resp.token);
            if (resp_pay.success) {
              await db.insertOrder(email, eventID);
            } else {
              response.status(resp_pay.status).json({ success: false, status: resp_pay.status, error: resp_pay.error });
            }
          } else {
            response.status(resp.status).json({ success: false, status: resp.status, error: resp.error });
          }
          response.status(200).json({ success: true, status: '200', error: '' });
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
    }
  }

  public async postVerifyHcipal(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;
      const pay_email = request.body.email;

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with country check
          const hci = new Hcipal(pay_email, '1234', 1); // dummy constructer call

          if (await hci.getCountry() !== 'germany') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
          }
          response.status(200).json({ success: true, status: '200', error: '' });
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
    }
  }

  public async postVerifySwpsafe(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;
      const code = request.body.code;

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with country check
          const swp = new Swpsafe(code, 1); // dummy constructer call
          if (await swp.getCountry() !== 'Deutschland') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
          }
          response.status(200).json({ success: true, status: '200', error: '' });
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
    }
  }

  public async postVerifyBachelorcard(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;
      const cnumber = request.body.cardnumber;

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with country check
          const blc = new Bachelorcard('abc', cnumber, '123', 'abc', 1); // only use cnumber
          if (await blc.getCountry() !== 'de') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
          }
          response.status(200).json({ success: true, status: '200', error: '' });
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
    }
  }

  // Returns a list of Events the user bought tickets for
  public async getUserEvents(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const s_id = request.cookies.session_id;
      const email = request.cookies.email;

      if (await db.validateSessionID(email, s_id)) {
        const userOrders = await db.getUserOrders(email);
        if (userOrders !== null) {

          const userEvents: JSON[] = Array(userOrders.length);
          for (let i = 0; i < userOrders.length; i++) {
            const event_id = JSON.parse(JSON.stringify(userOrders[i])).event_id;
            console.log(event_id);
            const event = await db.getEvent(event_id);
            userEvents[i] = event;
            console.log(event);
          }

          response.status(200);
          response.send(userEvents);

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

  // funktion zu testzwecken der pay funktionalität
  // public async test(request: Request, response: Response) {
  //   const code = request.body.code;
  //   const m = request.body.email;
  //   const pw = request.body.password;

  //   //const swp = new Bachelorcard('name', m, 123, '01/01', 5); // dummy constructer call
  //   const swp = new Bachelorcard('Paul Milgramm', m, '000', '4/44', 2);
  //   const c = await swp.getCountry();
  //   console.log('test-c: ' + c);
  //   const v = await swp.validate();
  //   console.log('test-v: ' + v);
  //   const p = await swp.pay(v.token);
  //   console.log('test-p: ' + p);
  //   response.status(200).json({ c: c, v: v, p: p });
  // }
}
