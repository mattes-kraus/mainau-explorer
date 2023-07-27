import { Request, Response } from 'express';
import { Location } from '../models/location';
import { Event } from '../models/event';
import { Session } from '../models/session';


export class EventController {

    private static _instance: EventController;

    // private constructor
    private constructor() { }

    /**
     * getter for the controller instance
     * @returns 
     */
    public static getInstance(): EventController {
        if (!EventController._instance) {
            EventController._instance = new EventController();
        }
        return EventController._instance;
    }

    /**
     * returns location info as JSON from the Location Model
     * @param request 
     * @param response 
     * @returns 
     */
    public async getLocationInfo(request: Request, response: Response): Promise<void> {
        try {
            const l = new Location();
            const name = request.body.name;
            const id = request.body.id;

            const locationinfos = (name === '' ? await l.getLocationinfosById(id) : await l.getLocationinfos(name));
            if (locationinfos !== null) {
                response.status(200);
                response.send(locationinfos);
                return;
            } else {
                response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
                return;
            }
        } catch (error) {
            console.log(error);
            response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
        }
    }

    /**
     * returns event info as JSON from the Event Model
     * @param request 
     * @param response 
     * @returns 
     */
    public async getEventInfo(request: Request, response: Response): Promise<void> {
        try {
            const e = new Event();
            const id = request.body.id;

            const eventinfos = await e.getEventinfos(id);
            if (eventinfos !== null) {
                response.status(200);
                response.send(eventinfos.toJSON());
                return;
            } else {
                response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
                return;
            }
        } catch (error) {
            console.log(error);
            response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
        }
    }

    /**
     * retrive all locations from db, login not required
     * @param request 
     * @param response 
     */
    public async postGetLocations(request: Request, response: Response): Promise<void> {
        try {
            const l = new Location();
            const locations = await l.getLocations();
            if (locations !== null) {
                response.status(200).send(locations);
                return;
            }
        } catch (error) {
            console.log(error);
            response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
        }
    }

    /**
     * retieves list of events and their average ration from db and returns a JSON[]
     * @param request 
     * @param response 
     * @returns 
     */
    public async postGetEventsAndAvgStars(request: Request, response: Response): Promise<void> {
        try {
            const e = new Event();
            const s = new Session();
            const s_id = request.cookies.session_id;
            const email = request.cookies.email;

            if (await s.validateSessionID(email, s_id)) {
                const events = await e.getEventsAndAvgStars();
                if (events !== null) {
                    response.status(200).send(events);
                    return;
                }
            } else {
                response.status(401).json({ valid: false, 'error': { code: 'invalid_session', message: 'Session token is invalid or has expired.' } });
                return;
            }
        } catch (error) {
            console.log(error);
            response.status(500).json({ valid: false, 'error': { code: 'internal_error', message: 'Interner Fehler, Server hat nicht geantwortet' } });
        }
    }
}