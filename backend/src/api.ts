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
import { calculateDiscountedPrice, calculateFlatPrice, applyVoucher, calculateTotalPrice } from './utils';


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
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session Token ist nicht valide oder abgelaufen' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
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
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });

        }
      } else {
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session Token ist nicht valide oder abgelaufen' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
    }
  }


  public async getUserName(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.body.email;

        const userinfos = await db.getUserinfos(email);
        console.log('userinfos: ' + userinfos);
        console.log('userinfos stringify: ' + JSON.stringify(userinfos));
        if (userinfos !== null) {
          response.status(200);
          response.send({
            first_name: JSON.parse(JSON.stringify(userinfos)).first_name,
            last_name: JSON.parse(JSON.stringify(userinfos)).last_name,
            email: email,
            password: 'dummy', // dummies for privacy purposes of not logged in users
            street: 'dummy',
            house_number: 'dummy',
            city: 'dummy',
            postal_number: 0,
          });
        } else {
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });

        }

    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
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
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
        }
      } else {
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session Token ist nicht valide oder abgelaufen' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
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
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });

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
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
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
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
        }
      } else {
        // login unerfolgreich
        response.status(401).json({ valid: false, 'error': { code: 'credentials_invalid', message: 'credentials are invalid.' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
    }
  }

  public async getVerifySession(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot verify
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session Token ist nicht valide oder abgelaufen' } });
      } else {
        if (await db.validateSessionID(email, session_id)) {
          response.status(200).json({ valid: true, 'error': {} });

        } else {
          response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session Token ist nicht valide oder abgelaufen' } });
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
    }
  }

  /*
   * gibt einfach json aus der db zurück
   */
  public async getLocationInfo(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const name = request.body.name;
      const id = request.body.id;

      const locationinfos = (name === '' ? await db.getLocationinfosById(id) : await db.getLocationinfos(name));
      if (locationinfos !== null) {
        response.status(200);
        response.send(locationinfos);
      } else {
        response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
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
        response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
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
      const dcode = request.body.discount_code;

      //ticket types
      const infant = Math.abs(request.body.num_infant);
      const child = Math.abs(request.body.num_child);
      const adult = Math.abs(request.body.num_adult);
      const senior = Math.abs(request.body.num_senior);
      const reduced = Math.abs(request.body.num_reduced);

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        return;
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with payment
          // first fetch amount from db
          const amount = await db.getPrice(eventID);
          if (!amount) {
            response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
            return;
          }
          if (infant + child + adult + senior + reduced === 0) {
            response.status(400).json({ success: false, status: '400', error: 'No tickets selected.' });
            return;
          }
          //apply discount code and ticked types 
          let new_amount = amount;
          const voucher = await db.getVoucher(dcode) as any;
          if (voucher) {
            if (db.useVoucher(dcode)) {
              new_amount = calculateTotalPrice(amount, voucher, infant, child, adult, senior, reduced);
            }
          } else {
            // no code
            new_amount = calculateTotalPrice(amount, undefined, infant, child, adult, senior, reduced);
          }
          const hci = new Hcipal(pay_email, password, new_amount);
          if (await hci.getCountry() !== 'germany') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
            return;
          }

          const resp = await hci.validate();
          if (resp.success) {
            const resp_pay = await hci.pay(resp.token);
            if (resp_pay.success) {
              await db.insertOrder(email, eventID, infant, child, adult, senior, reduced);
            } else {
              response.status(resp_pay.status).json({ success: false, status: resp_pay.status, error: resp_pay.error });
              return;
            }
          } else {
            response.status(resp.status).json({ success: false, status: resp.status, error: resp.error });
            return;
          }
          response.status(200).json({ success: true, status: '200', error: '' });
          return;
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session Token ist nicht valide oder abgelaufen' });
          return;
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
      return;
    }
  }


  public async postSwpsafe(request: Request, response: Response): Promise<void> {
    try {

      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;

      const eventID = request.body.eventID;
      const code = request.body.code;
      const dcode = request.body.discount_code;

      //ticket types
      const infant = Math.abs(request.body.num_infant);
      const child = Math.abs(request.body.num_child);
      const adult = Math.abs(request.body.num_adult);
      const senior = Math.abs(request.body.num_senior);
      const reduced = Math.abs(request.body.num_reduced);

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        return;
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with payment
          // first fetch amount from db
          const amount = await db.getPrice(eventID);
          if (!amount) {
            response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
            return;
          }
          if (infant + child + adult + senior + reduced === 0) {
            response.status(400).json({ success: false, status: '400', error: 'No tickets selected.' });
            return;
          }
          //apply discount code and ticked types 
          let new_amount = amount;
          const voucher = await db.getVoucher(dcode) as any;
          if (voucher) {
            if (db.useVoucher(dcode)) {
              new_amount = calculateTotalPrice(amount, voucher, infant, child, adult, senior, reduced);
            }
          } else {
            // no code
            new_amount = calculateTotalPrice(amount, undefined, infant, child, adult, senior, reduced);
          }
          const swp = new Swpsafe(code, new_amount);
          if (await swp.getCountry() !== 'Deutschland') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
            return;
          }

          const resp = await swp.validate();
          if (resp.success) {
            const resp_pay = await swp.pay(resp.token);
            if (resp_pay.success) {
              await db.insertOrder(email, eventID, infant, child, adult, senior, reduced);
            } else {
              response.status(resp_pay.status).json({ success: false, status: resp_pay.status, error: resp_pay.error });
              return;
            }
          } else {
            response.status(resp.status).json({ success: false, status: resp.status, error: resp.error });
            return;
          }
          response.status(200).json({ success: true, status: '200', error: '' });
          return;
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
          return;
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
      return;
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
      const dcode = request.body.discount_code;

      //ticket types
      const infant = Math.abs(request.body.num_infant);
      const child = Math.abs(request.body.num_child);
      const adult = Math.abs(request.body.num_adult);
      const senior = Math.abs(request.body.num_senior);
      const reduced = Math.abs(request.body.num_reduced);

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        return;
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with payment
          // first fetch amount from db
          const amount = await db.getPrice(eventID);
          if (!amount) {
            response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
            return;
          }
          if (infant + child + adult + senior + reduced === 0) {
            response.status(400).json({ success: false, status: '400', error: 'No tickets selected.' });
            return;
          }
          //apply discount code and ticked types 
          let new_amount = amount;
          const voucher = await db.getVoucher(dcode) as any;
          if (voucher) {
            if (db.useVoucher(dcode)) {
              new_amount = calculateTotalPrice(amount, voucher, infant, child, adult, senior, reduced);
            }
          } else {
            // no code
            new_amount = calculateTotalPrice(amount, undefined, infant, child, adult, senior, reduced);
          }
          const blc = new Bachelorcard(fullname, cardnumber, security, expdate, new_amount);
          if (await blc.getCountry() !== 'de') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
            return;
          }

          const resp = await blc.validate();
          if (resp.success) {
            const resp_pay = await blc.pay(resp.token);
            if (resp_pay.success) {
              await db.insertOrder(email, eventID, infant, child, adult, senior, reduced);
            } else {
              response.status(resp_pay.status).json({ success: false, status: resp_pay.status, error: resp_pay.error });
              return;
            }
          } else {
            response.status(resp.status).json({ success: false, status: resp.status, error: resp.error });
            return;
          }
          response.status(200).json({ success: true, status: '200', error: '' });
          return;
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
          return;
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
      return;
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
        return;
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with country check
          const hci = new Hcipal(pay_email, '1234', 1); // dummy constructer call

          if (await hci.getCountry() !== 'germany') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
            return;
          }
          response.status(200).json({ success: true, status: '200', error: '' });
          return;
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
          return;
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
      return;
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
        return;
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with country check
          const swp = new Swpsafe(code, 1); // dummy constructer call
          if (await swp.getCountry() !== 'Deutschland') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
            return;
          }
          response.status(200).json({ success: true, status: '200', error: '' });
          return;
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
          return;
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
      return;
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
        return;
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with country check
          const blc = new Bachelorcard('abc', cnumber, '123', 'abc', 1); // only use cnumber
          if (await blc.getCountry() !== 'de') {
            response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
            return;
          }
          response.status(200).json({ success: true, status: '200', error: '' });
          return;
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
          return;
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
      return;
    }
  }

  // Returns a list of orders the user made in the form of tickets; 
  // Multiple orders of the same event are separate
  public async getUserTickets(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const s_id = request.cookies.session_id;
      const email = request.cookies.email;

      if (await db.validateSessionID(email, s_id)) {
        const userOrders = await db.getUserOrders(email);
        if (userOrders !== null) {

          const userTickets: JSON[] = Array(userOrders.length);
          for (let i = 0; i < userOrders.length; i++) {
            const event_id = JSON.parse(JSON.stringify(userOrders[i])).event_id;
            console.log(event_id);
            const event = await db.getEventinfos(event_id);
            userTickets[i] = JSON.parse(
              '{ "picture": ' + JSON.stringify(JSON.parse(JSON.stringify(event)).picture) +
              ', "event_id": ' + JSON.parse(JSON.stringify(event)).id +
              ', "title": ' + JSON.stringify(JSON.parse(JSON.stringify(event)).title) +
              ', "start_date": ' + JSON.stringify(JSON.parse(JSON.stringify(event)).start_date) +
              ', "end_date": ' + JSON.stringify(JSON.parse(JSON.stringify(event)).end_date) +
              ', "num_adult": ' + JSON.parse(JSON.stringify(userOrders[i])).num_adult +
              ', "num_senior": ' + JSON.parse(JSON.stringify(userOrders[i])).num_senior +
              ', "num_child": ' + JSON.parse(JSON.stringify(userOrders[i])).num_child +
              ', "num_infant": ' + JSON.parse(JSON.stringify(userOrders[i])).num_infant +
              ', "num_reduced": ' + JSON.parse(JSON.stringify(userOrders[i])).num_reduced + '}');
          }

          response.status(200);
          response.send(userTickets);
          console.log('USER TICKETS: ');
          console.log(userTickets);
          return;
        } else {
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
          return;
        }
      } else {
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
        return;
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
      return;
    }
  }

  // Returns a list of comments or ratings to a given event
  // sample request body:
  //  {
  //   "is_event": true,
  //   "event_location_id": 1,           <- resultiert in den Kommentaren zu event 1,
  //   "want_comment": true
  //  } 
  //
  // wenn die bools false wären würde es in allen Bewertungen zu location 1 resultieren
  public async getForumData(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const s_id = request.cookies.session_id;
      const email = request.cookies.email;
      const want_comment = request.body.want_comment;
      const is_event = request.body.is_event;
      const event_location_id = request.body.event_location_id;

      if (await db.validateSessionID(email, s_id)) {
        const data_list = (want_comment ? await db.getCommentbyId(is_event, event_location_id) : await db.getBewertungen(is_event, event_location_id));
        if (data_list !== null) {
          response.status(200);
          response.send(data_list);
          return;
        } else {
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
          return;
        }
      } else {
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
        return;
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
      return;
    }
  }

  // Probeaufruf:
  // {
  //   "is_event": true,
  //   "event_location_id": 1,
  //   "want_comment": false,
  //   "stars": 5,
  //   "anonym": false
  // }
  public async insertForumData(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const s_id = request.cookies.session_id;
      const email = request.cookies.email;

      if (await db.validateSessionID(email, s_id)) {
        let resp_status: boolean;
        if (request.body.want_comment) {
          resp_status = await db.insertComment(email, request.body.comment,
            request.body.is_event, request.body.event_location_id, request.body.anonym, request.body.inreplyto);
        } else {
          resp_status = await db.insertBewertung(
            email, request.body.stars, request.body.is_event, request.body.event_location_id, request.body.anonym);
        }
        if (resp_status !== null) {
          response.status(200);
          response.send(resp_status);
          return;
        } else {
          response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
          return;
        }
      } else {
        response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
        return;
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Internal error, server didn\'t respond.' } });
      return;
    }
  }

  public async postVerifyVoucher(request: Request, response: Response): Promise<void> {
    try {
      const db = new MyDatabase();
      const email = request.cookies.email;
      const session_id = request.cookies.session_id;
      const dcode = request.body.discount_code;
      const eventID = request.body.eventID;

      //ticket types
      const infant = Math.abs(request.body.num_infant);
      const child = Math.abs(request.body.num_child);
      const adult = Math.abs(request.body.num_adult);
      const senior = Math.abs(request.body.num_senior);
      const reduced = Math.abs(request.body.num_reduced);

      if (!email && !session_id) {
        // mail & id are not passed to request -> cannot do anything
        response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
        return;
      } else {
        if (await db.validateSessionID(email, session_id)) {
          // valid session -> proceed with discount code check
          // first fetch amount from db
          const amount = await db.getPrice(eventID);
          if (!amount) {
            response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
            return;
          }
          const old_price = calculateTotalPrice(amount, undefined, infant, child, adult, senior, reduced);
          const voucher = await db.getVoucher(dcode) as any;
          if (!voucher) {
            response.status(400).json({ success: false, status: '400', error: 'Invalid or expired voucher.' });
            return;
          }
          let discount = 0;
          const new_amount = calculateTotalPrice(amount, voucher, infant, child, adult, senior, reduced);
          discount = Math.round(((old_price - new_amount) + Number.EPSILON) * 100) / 100;
          response.status(200).json({
            success: true, status: '200', error: '',
            old_price: old_price, new_price: new_amount, discount: discount
          });
          return;
        } else {
          response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
          return;
        }
      }
    } catch (error) {
      console.log(error);
      response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
      return;
    }
  }

  // funktion zu testzwecken der pay funktionalität
  // public async test(request: Request, response: Response) {
  //   const db = new MyDatabase();
  //   const code = request.body.code;
  //   const m = request.body.email;
  //   const pw = request.body.password;
  //   const dcode = request.body.discount_code;
  //   const eventID = request.body.eventID;

  //   const v = await db.getVoucher(dcode) as any;
  //   console.log(v.code);
  //   // const swp = new Bachelorcard('Paul Milgramm', m, '000', '04/44', 2);
  //   // const c = await swp.getCountry();
  //   // console.log('test-c: ' + c);
  //   // const v = await swp.validate();
  //   // console.log('test-v: ' + v);
  //   // const p = await swp.pay(v.token);
  //   // console.log('test-p: ' + p);
  //   // response.status(200).json({ c: c, v: v, p: p });
  //   return;
  // }
}