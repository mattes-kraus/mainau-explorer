import { Request, Response } from 'express';
import { Session } from '../models/session';
import { User } from '../models/user';


export class SessionController {

    private static _instance: SessionController;

    // private constructor
    private constructor() { }

    /**
     * getter for the controller instance
     * @returns 
     */
    public static getInstance(): SessionController {
        if (!SessionController._instance) {
            SessionController._instance = new SessionController();
        }
        return SessionController._instance;
    }

    /**
     * handle the deletion of the sessionID for logout
     * @param request 
     * @param response 
     * @returns 
     */
    public async postLogout(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const s_id = request.cookies.session_id;
            const email = request.cookies.email;

            if (await s.validateSessionID(email, s_id)) {

                const resp = await s.deleteSessionID(email);
                if (resp) {
                    response.status(200).json({ valid: true, 'error': {} });
                    return;
                } else {
                    // respond error json, delete didnt work
                    response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
                    return;
                }
            } else {
                response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session Token ist nicht valide oder abgelaufen' } });
                return;
            }
        } catch (error) {
            console.log(error);
            response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
            return;
        }
    }

    /**
     * checks the login info and returns a Session token as a cookie
     * @param request 
     * @param response 
     * @returns 
     */
    public async postLoginInfo(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const u = new User();
            const email = request.body.email;
            const password = request.body.password;

            if (await u.validateLogin(email, password)) {
                // wenn login ok, gebe den token zurück    
                response.status(200);
                const sessionToken = await s.generateNewSessionID(email);
                if (sessionToken !== null) {
                    JSON.stringify(sessionToken);
                    response.cookie('session_id', sessionToken.get().session_id, { httpOnly: true });
                    response.cookie('email', sessionToken.get().email, { httpOnly: true });
                    response.status(200);
                    response.send(sessionToken);
                    return;
                } else {
                    // login unerfolgreich
                    response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
                    return;
                }
            } else {
                // login unerfolgreich
                response.status(401).json({ valid: false, 'error': { code: 'credentials_invalid', message: 'credentials are invalid.' } });
                return;
            }
        } catch (error) {
            console.log(error);
            response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
            return;
        }
    }

    /**
     * verifies that a session is valid
     * @param request 
     * @param response 
     * @returns 
     */
    public async getVerifySession(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const email = request.cookies.email;
            const session_id = request.cookies.session_id;

            if (!email && !session_id) {
                // mail & id are not passed to request -> cannot verify
                response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session Token ist nicht valide oder abgelaufen' } });
                return;
            } else {
                if (await s.validateSessionID(email, session_id)) {
                    response.status(200).json({ valid: true, 'error': {} });
                    return;
                } else {
                    response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session Token ist nicht valide oder abgelaufen' } });
                    return;
                }
            }
        } catch (error) {
            console.log(error);
            response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
        }
    }
}