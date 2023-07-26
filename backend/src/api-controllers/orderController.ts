import { Request, Response } from 'express';
import { Session } from '../models/session';
import { Event } from '../models/event';
import { Order } from '../models/order';

export class OrderController {

    private static _instance: OrderController;

    // private constructor
    private constructor() { }

    /**
     * getter for the controller instance
     * @returns 
     */
    public static getInstance(): OrderController {
        if (!OrderController._instance) {
            OrderController._instance = new OrderController();
        }
        return OrderController._instance;
    }

    /**
     * Returns a list of orders the user made in the form of tickets; 
     * Multiple orders of the same event are separate
     * @param request 
     * @param response 
     * @returns 
     */
    public async getUserTickets(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const o = new Order();
            const e = new Event();
            const s_id = request.cookies.session_id;
            const email = request.cookies.email;

            if (await s.validateSessionID(email, s_id)) {
                const userOrders = await o.getUserOrders(email);
                if (userOrders !== null) {

                    const userTickets = Array(userOrders.length);
                    for (let i = 0; i < userOrders.length; i++) {
                        const event_id = userOrders[i].get().event_id; // possible Number.parseInt()
                        console.log(event_id);
                        const event = await e.getEventinfos(event_id);
                        userTickets[i] = {
                            picture: event.get().picture,
                            event_id: event.get().id,
                            title: event.get().title,
                            start_date: event.get().start_date,
                            end_date: event.get().end_date,
                            id: userOrders[i].get().id,
                            num_adult: userOrders[i].get().num_adult,
                            num_senior: userOrders[i].get().num_senior,
                            num_child: userOrders[i].get().num_child,
                            num_infant: userOrders[i].get().num_infant,
                            num_reduced: userOrders[i].get().num_reduced,
                        };
                    }

                    response.status(200).send(userTickets);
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