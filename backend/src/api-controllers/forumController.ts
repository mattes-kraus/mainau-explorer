import { Request, Response } from 'express';
import { Session } from '../models/session';
import { Rating } from '../models/rating';
import { Comment } from '../models/comment';

export class ForumController {

    private static _instance: ForumController;

    // private constructor
    private constructor() { }

    /**
     * getter for the controller instance
     * @returns 
     */
    public static getInstance(): ForumController {
        if (!ForumController._instance) {
            ForumController._instance = new ForumController();
        }
        return ForumController._instance;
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
            const s = new Session();
            const c = new Comment();
            const r = new Rating();
            const s_id = request.cookies.session_id;
            const email = request.cookies.email;
            const want_comment = request.body.want_comment;
            const is_event = request.body.is_event;
            const event_location_id = request.body.event_location_id;

            if (await s.validateSessionID(email, s_id)) {
                const data_list = (want_comment ? await c.getCommentbyId(is_event, event_location_id) : await r.getBewertungen(is_event, event_location_id));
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
            const s = new Session();
            const c = new Comment();
            const r = new Rating();
            const s_id = request.cookies.session_id;
            const email = request.cookies.email;

            if (await s.validateSessionID(email, s_id)) {
                let resp_status: boolean;
                if (request.body.want_comment) {
                    resp_status = await c.insertComment(email, request.body.comment,
                        request.body.is_event, request.body.event_location_id, request.body.anonym, request.body.in_reply_to);
                } else {
                    resp_status = await r.insertBewertung(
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

    /**
     * fetch all comments to a specific email
     * @param request 
     * @param response 
     * @returns 
     */
    public async getCommentsByEmail(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const c = new Comment();
            const s_id = request.cookies.session_id;
            const email = request.cookies.email;

            if (await s.validateSessionID(email, s_id)) {
                const comment_list = await c.getcommentsByEmail(email);
                if (comment_list !== null) {
                    response.status(200).send(comment_list);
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
}