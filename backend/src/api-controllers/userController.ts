import { Request, Response } from 'express';
import { Session } from '../models/session';
import { User } from '../models/user';

export class UserController {

    private static _instance: UserController;

    // private constructor
    private constructor() { }

    /**
     * getter for the controller instance
     * @returns 
     */
    public static getInstance(): UserController {
        if (!UserController._instance) {
            UserController._instance = new UserController();
        }
        return UserController._instance;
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
            // validate session
            const s = new Session();
            const u = new User();
            const s_id = request.cookies.session_id;
            const email = request.cookies.email;
            // update user field
            if (await s.validateSessionID(email, s_id)) {
                await u.updateUserfield(email, String(request.body.key), request.body.data);
                response.status(200).json({ valid: true, 'error': {} });
                return;
            } else {
                //error json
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
     * returns a JSON from the User model
     * @param request 
     * @param response 
     * @returns 
     */
    public async getUserInfo(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const u = new User();
            const s_id = request.cookies.session_id;
            const email = request.cookies.email;

            if (await s.validateSessionID(email, s_id)) {

                const userinfos = await u.getUserinfos(email);
                if (userinfos !== null) {
                    response.status(200);
                    response.send(userinfos);
                    return;
                } else {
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
     * handles the user registration
     * @param request 
     * @param response 
     * @returns 
     */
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
            const u = new User();
            const out = await u.insertUser(email, password, first_name, last_name, street, house_number, city, postal_number);
            if (out) {
                response.status(200).json({ valid: true, 'error': {} });
                return;
            } else {
                //datenbankfehler
                response.status(401).json({ valid: false, 'error': { code: 'email_invalid', message: 'email invalid.' } });
                return;
            }
        } catch (error) {
            console.log(error);
            response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
            return;
        }
    }

    /**
     * handles password correctness checking
     * @param request 
     * @param response 
     * @returns 
     */
    public async postVerifyPassword(request: Request, response: Response): Promise<boolean> {
        try {
            const u = new User();
            const s = new Session();
            const session_id = request.cookies.session_id;
            const email = request.cookies.email;
            const password = request.body.password;

            if (await s.validateSessionID(email, session_id)) {
                if (await u.validateLogin(email, password)) {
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
            return false;
        }
    }
}