import { Request, Response } from 'express';
import { Hcipal, Bachelorcard, Swpsafe } from '../payment';
import { calculateTotalPrice } from '../utils';
import { Session } from '../models/session';
import { Event } from '../models/event';
import { Voucher } from '../models/voucher';
import { Order } from '../models/order';

export class PaymentController {

    private static _instance: PaymentController;

    // private constructor
    private constructor() { }

    /**
     * getter for the controller instance
     * @returns 
     */
    public static getInstance(): PaymentController {
        if (!PaymentController._instance) {
            PaymentController._instance = new PaymentController();
        }
        return PaymentController._instance;
    }

    /**
     * handles the payment with HciPal
     * @param request 
     * @param response 
     * @returns 
     */
    public async postHcipal(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const e = new Event();
            const v = new Voucher();
            const o = new Order();
            const email = request.cookies.email;
            const session_id = request.cookies.session_id;
            const pay_email = request.body.email;
            const event_ID = request.body.event_ID;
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
                if (await s.validateSessionID(email, session_id)) {
                    // valid session -> proceed with payment
                    // first fetch amount from db
                    const amount = await e.getPrice(event_ID);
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
                    const voucher = await v.getVoucher(dcode) as any;
                    if (voucher) {
                        if (v.useVoucher(dcode)) {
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
                            await o.insertOrder(email, event_ID, infant, child, adult, senior, reduced);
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

    /**
     * handles the payment with SWPsafe
     * @param request 
     * @param response 
     * @returns 
     */
    public async postSwpsafe(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const e = new Event();
            const v = new Voucher();
            const o = new Order();
            const email = request.cookies.email;
            const session_id = request.cookies.session_id;

            const event_ID = request.body.event_ID;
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
                if (await s.validateSessionID(email, session_id)) {
                    // valid session -> proceed with payment
                    // first fetch amount from db
                    const amount = await e.getPrice(event_ID);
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
                    const voucher = await v.getVoucher(dcode) as any;
                    if (voucher) {
                        if (v.useVoucher(dcode)) {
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
                            await o.insertOrder(email, event_ID, infant, child, adult, senior, reduced);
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

    /**
     * handles the payment with BachelorCard
     * @param request 
     * @param response 
     * @returns 
     */
    public async postBachelorcard(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const e = new Event();
            const v = new Voucher();
            const o = new Order();
            const email = request.cookies.email;
            const session_id = request.cookies.session_id;

            const event_ID = request.body.event_ID;
            const full_name = request.body.full_name;
            const card_number = request.body.card_number;
            const security = request.body.security;
            const exp_date = request.body.exp_date;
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
                if (await s.validateSessionID(email, session_id)) {
                    // valid session -> proceed with payment
                    // first fetch amount from db
                    const amount = await e.getPrice(event_ID);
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
                    const voucher = await v.getVoucher(dcode) as any;
                    if (voucher) {
                        if (v.useVoucher(dcode)) {
                            new_amount = calculateTotalPrice(amount, voucher, infant, child, adult, senior, reduced);
                        }
                    } else {
                        // no code
                        new_amount = calculateTotalPrice(amount, undefined, infant, child, adult, senior, reduced);
                    }
                    const blc = new Bachelorcard(full_name, card_number, security, exp_date, new_amount);
                    if (await blc.getCountry() !== 'de') {
                        response.status(400).json({ success: false, status: '400', error: 'Only german payments are accepted.' });
                        return;
                    }

                    const resp = await blc.validate();
                    if (resp.success) {
                        const resp_pay = await blc.pay(resp.token);
                        if (resp_pay.success) {
                            await o.insertOrder(email, event_ID, infant, child, adult, senior, reduced);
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

    /**
     * verifies the country with HciPal
     * @param request 
     * @param response 
     * @returns 
     */
    public async postVerifyHcipal(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const email = request.cookies.email;
            const session_id = request.cookies.session_id;
            const pay_email = request.body.email;

            if (!email && !session_id) {
                // mail & id are not passed to request -> cannot do anything
                response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
                return;
            } else {
                if (await s.validateSessionID(email, session_id)) {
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

    /**
     * verifies the country with SWPsafe
     * @param request 
     * @param response 
     * @returns 
     */
    public async postVerifySwpsafe(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const email = request.cookies.email;
            const session_id = request.cookies.session_id;
            const code = request.body.code;

            if (!email && !session_id) {
                // mail & id are not passed to request -> cannot do anything
                response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
                return;
            } else {
                if (await s.validateSessionID(email, session_id)) {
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

    /**
     * verifies the country with BachelorCard
     * @param request 
     * @param response 
     * @returns 
     */
    public async postVerifyBachelorcard(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const email = request.cookies.email;
            const session_id = request.cookies.session_id;
            const cnumber = request.body.card_number;

            if (!email && !session_id) {
                // mail & id are not passed to request -> cannot do anything
                response.status(401).json({ success: false, status: '401', error: 'Session token is invalid or has expired.' });
                return;
            } else {
                if (await s.validateSessionID(email, session_id)) {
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

    /**
     * check if a voucher exists and how much it subracts from price
     * @param request 
     * @param response 
     * @returns 
     */
    public async postVerifyVoucher(request: Request, response: Response): Promise<void> {
        try {
            const s = new Session();
            const v = new Voucher();
            const e = new Event();
            const email = request.cookies.email;
            const session_id = request.cookies.session_id;
            const dcode = request.body.discount_code;
            const event_ID = request.body.event_ID;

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
                if (await s.validateSessionID(email, session_id)) {
                    // valid session -> proceed with discount code check
                    // first fetch amount from db
                    const amount = await e.getPrice(event_ID);
                    if (!amount) {
                        response.status(500).json({ success: false, status: '500', error: 'Internal error, server didn\'t respond.' });
                        return;
                    }
                    const old_price = calculateTotalPrice(amount, undefined, infant, child, adult, senior, reduced);
                    const voucher = await v.getVoucher(dcode) as any;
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
}