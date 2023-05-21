import { Request, Response, NextFunction } from 'express';
import { User } from './models/user'; 
import { Session } from './models/session';
import uid from 'uid-safe';

export class AuthController{

    //Diesen Teil sowie alle Methoden mit Referenzen und models(?) mit Datenbank implementieren
    public users: User[] = [{
        id: 1, email: 'jonas.2.schmidt@uni-konstanz.de', password: '1234', firstname: 'jonas', lastname: 'schmidt'
    }];
    public sessions: Session[] = [];

    public login(request: Request, response: Response): void {
        const email: string = request.body.email;
        const password: string = request.body.password;
        

        //Search for mail adress
        const user: User = this.users.find(user => user.email === email);
        if (!user) {
            response.status(401); //401: Unauthorized
            response.send({code: 401, message: 'E-mail adress or password is wrong'});
            return;
        }

        //Check password
        if (password !== user.password) {
            response.status(401); //401: Unauthorized
            response.send({code: 401, message: 'E-mail adress or password is wrong'});
            return;
        }

        const sessionId = uid.sync(24);
        const session: Session = {sessionId: sessionId, userId: user.id};
        this.sessions.push(session);
        
        /*
         * Cookie Optionen:
         * Für Cookies die nicht per JavaScript abgefragt werden können: "httpOnly: true"
         * Für Cookies die nur über HTTPS gesendet werden dürfen: "secure: true"
         * Für Basisschutz vor CSRF: "sameSite: 'lax'" oder "sameSite: 'strict'" (Bei lax sind gewisse Anfragen von anderen Webseiten noch erlaubt z.B. GET)
         * Für ein Ablaufzeitpunkt des Cookies (z.B. in einer Stunde): "maxAge: 60 * 60 * 1000" oder "expires: new Date(Date.now() + 60 * 60 * 1000)"
         */
        response.cookie('sessionId', sessionId, { httpOnly: true });

        response.status(200);
        response.send({ code: 200, message: 'Login successful' });

        return;
    }

    public getAuth(request: Request, response: Response): void {

        // // Überprüfen ob eine sessionId in den Cookies mitgeliefert wird (wenn nicht kann der User nicht eingeloggt sein)
        // const sessionId = request.cookies.sessionId;
        // if (!sessionId) {
        //     response.status(200);
        //     response.send(false);
        //     return;
        // }

        // // Überprüfen ob eine Session mit der sessionId existiert (also der User eingeloggt ist)
        // const session: Session = this.sessions.find(sess => sess.sessionId === sessionId);
        // if (!session) {
        //     response.status(200);
        //     response.send(false);
        //     return;
        // }

        if (!response.locals.session) {
            response.status(200);
            response.send(false);
            return;
        }

        response.status(200);
        response.send(true);
        return;
    }
    public getUser(request: Request, response: Response): void {

        // // Überprüfen ob eine sessionId in den Cookies mitgeliefert wird (wenn nicht kann der User nicht eingeloggt sein)
        // const sessionId = request.cookies.sessionId;
        // if (!sessionId) {
        //     response.status(401); // 401: Unauthorized
        //     response.send({ code: 401, message: 'User is not logged in' });
        //     return;
        // }

        // // Überprüfen ob eine Session mit der sessionId existiert (also der User eingeloggt ist)
        // const session: Session = this.sessions.find(sess => sess.sessionId === sessionId);
        // if (!session) {
        //     response.status(401); // 401: Unauthorized
        //     response.send({ code: 401, message: 'User is not logged in' });
        //     return;
        // }

        // // Den User zur Session finden
        // const user: User = this.users.find(user => user.id === session.userId);
        // // Überprüfen ob wir einen User gefunden haben
        // if (!user) {
        //     console.log('User of session is not available anymore. Deleted?');
        //     response.status(401); // 401: Unauthorized
        //     response.send({ code: 401, message: 'User is not logged in' });
        //     return;
        // }

        if (!response.locals.user) {
            response.status(401); // 401: Unauthorized
            response.send({ code: 401, message: 'User is not logged in' });
            return;
        }

        response.status(200);
        // response.send(user);
        response.send(response.locals.user);
        return;
    }

    public logout(request: Request, response: Response): void {

        // // Überprüfen ob eine sessionId in den Cookies mitgeliefert wird (wenn nicht kann der User nicht eingeloggt sein)
        // const sessionId = request.cookies.sessionId;
        // if (!sessionId) {
        //     response.status(409); // 409: Conflict
        //     response.send({ code: 409, message: 'User is not logged in' });
        //     return;
        // }

        // // Überprüfen ob eine Session mit der session id vorhanden ist
        // const session: Session = this.sessions.find(session => session.sessionId === sessionId);
        // if (!session) {
        //     response.status(409); // 409: Conflict
        //     response.send({ code: 409, message: 'User is not logged in' });
        //     return;
        // }

        if (!response.locals.session) {
            response.status(409); // 409: Conflict
            response.send({ code: 409, message: 'User is not logged in' });
        }

        // Session löschen
        // this.sessions = this.sessions.filter(sess => sess !== session);
        this.sessions = this.sessions.filter(sess => sess !== response.locals.session);

        // Session Cookie löschen
        response.status(200);
        response.clearCookie('sessionId');
        response.send({ code: 200, message: 'Logout successful' });
        return;
    }

}