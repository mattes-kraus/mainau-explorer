import axios from 'axios';
import { parseStringPromise } from 'xml2js';
import { create } from 'xmlbuilder2';

export class Hcipal {
    private accountname: string;
    private password: string;
    private amount: number;
    private country: string;

    constructor(accountname: string, password: string, amount: number) {
        this.accountname = accountname;
        this.password = password;
        this.amount = amount;
    }

    public getAccountname(): string {
        return this.accountname;
    }

    public getAmount(): number {
        return this.amount;
    }

    /** 
     * fetches country name of payment
     * 
     * results from the api might look like this:
     *
     * ```js
     * {
     * "success": true,
     * "country": "germany"
     * }
     * ```
     * @returns string
     */
    public async getCountry(): Promise<string> {
        try {
            const data = {
                accountName: this.accountname,
            };

            const options = {
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': JSON.stringify(data).length.toString(),
                },
            };

            const response = await axios.post('https://pass.hci.uni-konstanz.de/hcipal/country', data, options);
            this.country = response.data.country;
        } catch (error) {
            this.country = 'undefined';
            console.error(error);
        }
        return this.country;
    }

    /** 
     *  checks if payment would be valid and generates auth token
     *  
     * results from the api might look like this:
     *
     * ```js
     * {
     * "success": true,
     * "token": "f64cbbf1-1e55-463c-9fe5-fe128ba11163"
     * }
     * ```
     * @returns JSON
     */
    public async validate(): Promise<any> {
        // validate with hci api, return object
        try {
            const data = {
                accountName: this.accountname,
                accountPassword: this.password,
                amount: this.amount,
            };

            const options = {
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': JSON.stringify(data).length.toString(),
                },
            };

            const response = await axios.post('https://pass.hci.uni-konstanz.de/hcipal/check', data, options);
            return response.data;
        } catch (error) {
            if (error.response && error.response.status === 400) {
                // Handle the case when the API returns a 400 status code
                // sometimes status code is missing from hcipal request !!!
                const e_res = error.response.data;
                e_res.status = 400;
                return e_res;
            } else {
                // Handle other errors
                const err_obj = {
                    'success': false,
                    'status': 500,
                    'error': 'Internal error, server didn\'t respond.'
                };

                console.error(error);
                return err_obj;
            }
        }
    }

    /**
     * runs the transaction through
     * 
     * results from the api might look like this:
     *
     * ```js
     * {
     * "success": false,
     * "status": 400,
     * "error": "Custom_error_message"
     * }
     * ```
     * @param token 
     * @returns JSON
     */
    public async pay(token: string): Promise<any> {
        // call payment api with token and return object response
        try {
            const data = {
                token: token

            };

            const options = {
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': JSON.stringify(data).length.toString(),
                },
            };

            const response = await axios.post('https://pass.hci.uni-konstanz.de/hcipal/payment', data, options);
            return response.data;
        } catch (error) {
            if (error.response && error.response.status === 400) {
                // sometimes status code is missing from hcipal request !!!
                const e_res = error.response.data;
                e_res.status = 400;
                return e_res;
            } else {
                const err_obj = {
                    'success': false,
                    'status': 500,
                    'error': 'Internal error, server didn\'t respond.'
                };

                console.error(error);
                return err_obj;
            }
        }
    }
}

export class Swpsafe {
    private code: string;
    private country: string;
    private amount: number;

    constructor(code: string, amount: number) {
        this.code = code;
        this.amount = amount;
    }

    public getCode(): string {
        return this.code;
    }

    public getAmount(): number {
        return this.amount;
    }

    public async getCountry(): Promise<string> {
        try {
            const swpCode = encodeURIComponent(this.code);
            const url = `https://pass.hci.uni-konstanz.de/swpsafe/country/code/${swpCode}`;

            const response = await axios.get(url);
            const resp_obj = this.parseCSV(response.data);
            console.log(resp_obj);
            if (resp_obj.responseCode === '200') {
                this.country = resp_obj.country;
                return resp_obj.country;
            } else {
                this.country = 'undefined';
                return this.country;
            }
        } catch (error) {
            console.error(error);
            this.country = 'undefined';
            return this.country;
        }
    }

    public async validate(): Promise<any> {
        // validate with swp api, return object created from csv
        try {
            const swpCode = encodeURIComponent(this.code);
            const amount = this.amount;
            const url = `https://pass.hci.uni-konstanz.de/swpsafe/check/code/${swpCode}/amount/${amount}`;

            const response = await axios.get(url);
            const resp_obj = this.parseCSV(response.data);
            if (resp_obj.status === '200') {
                // payment valid
                return { 'success': true, 'token': resp_obj.token };
            } else {
                // payment invalid -> return error object
                return { 'success': false, 'status': 400, 'error': resp_obj.errormessage };
            }
        } catch (error) {
            if (error.response && error.response.status === 400) {
                // Handle the case when the API returns a 400 status code
                const resp_obj = this.parseCSV(error.response.data);
                return { 'success': false, 'status': 400, 'error': resp_obj.errormessage };
            } else {
                // Handle other errors
                const err_obj = {
                    'success': false,
                    'status': 500,
                    'error': 'Internal error, server didn\'t respond.'
                };
                console.error(error);
                return err_obj;
            }
        }
    }

    public async pay(token: string): Promise<any> {
        // call payment api with token and return object response created from csv
        try {
            const url = `https://pass.hci.uni-konstanz.de/swpsafe/use/${token}`;
            const response = await axios.get(url);
            const resp_obj = this.parseCSV(response.data);
            if (resp_obj.status === '200') {
                // payment done
                return { 'success': true, 'status': 200 };
            } else {
                // payment invalid -> return error object
                return { 'success': false, 'status': 400, 'error': resp_obj.errormessage };
            }
        } catch (error) {
            if (error.response && error.response.status === 400) {
                // Handle the case when the API returns a 400 status code
                const resp_obj = this.parseCSV(error.response.data);
                const err_obj = { 'success': false, 'status': 400, 'error': resp_obj.errormessage };
                return err_obj;
            } else {
                // Handle other errors
                const err_obj = {
                    'success': false,
                    'status': 500,
                    'error': 'Internal error, server didn\'t respond.'
                };

                console.error(error);
                return err_obj;
            }
        }
    }

    /* parsers and other functions */
    private parseCSV(csvText: string): any {
        const lines = csvText.trim().split('\n');
        const headers = lines.shift().split(',');

        const obj: { [key: string]: string } = {}; // Specify index signature type

        const values = lines[0].split(',');

        for (let i = 0; i < headers.length; i++) {
            const key = headers[i];
            const value = values[i].trim().replace(/(^"|"$)/g, '');
            obj[key] = value;
        }

        return obj;
    }
}

export class Bachelorcard {
    private fullname: string;
    private cardnumber: string;
    private security: string;
    private expdate: string;
    private amount: number;
    private country: string;

    constructor(fullname: string, cardnumber: string, security: string, expdate: string, amount: number) {
        this.fullname = fullname;
        this.cardnumber = cardnumber;
        this.security = security;
        this.expdate = expdate;
        this.amount = amount;
    }

    public getFullname(): string {
        return this.fullname;
    }

    public getCardNumber(): string {
        return this.cardnumber;
    }

    public getSecurity(): string {
        return this.security;
    }

    public getExpiryDate(): string {
        return this.expdate;
    }

    public getAmount(): number {
        return this.amount;
    }

    public async getCountry(): Promise<string> {
        try {
            const data = create({
                transactionRequest: {
                    '@type': 'country',
                    version: '1.0.0',
                    merchantInfo: {
                        name: 'swp23-g08',
                    },
                    cardNumber: this.cardnumber,
                },
            }).end({ prettyPrint: true });

            const options = {
                headers: {
                    'Content-Type': 'application/xml',
                    'Content-Length': data.length.toString(),
                },
            };

            const response = await axios.post('https://pass.hci.uni-konstanz.de/bachelorcard', data, options);
            const result = await parseStringPromise(response.data, { explicitArray: false });
            //console.log(result.transactionResponse.response);
            this.country = result.transactionResponse.response['transaction-data'].country;
        } catch (error) {
            this.country = 'undefined';
            console.error(error);
        }
        return this.country;
    }

    public async validate(): Promise<any> {
        // validate with swp api, return object created from xml
        try {
            const data = create({
                transactionRequest: {
                    '@type': 'validate',
                    version: '1.0.0',
                    merchantInfo: {
                        name: 'swp23-g08'
                    },
                    payment: {
                        '@type': 'bachelorcard',
                        paymentDetails: {
                            cardNumber: this.cardnumber,
                            name: this.fullname,
                            securityCode: this.security,
                            expirationDate: this.expdate
                        },
                        dueDetails: {
                            amount: this.amount,
                            currency: 'EUR',
                            country: 'de'
                        }
                    }
                }
            }).end({ prettyPrint: true });

            const options = {
                headers: {
                    'Content-Type': 'application/xml',
                    'Content-Length': data.length.toString(),
                },
            };

            const response = await axios.post('https://pass.hci.uni-konstanz.de/bachelorcard', data, options);
            const resp_obj = await parseStringPromise(response.data, { explicitArray: false });
            if (resp_obj.transactionResponse.response.status === '200: Success') {
                // payment valid
                return { 'success': true, 'token': resp_obj.transactionResponse.response['transaction-data'].transactionCode };
            } else {
                // payment invalid -> return error object
                return { 'success': false, 'status': 400, 'error': resp_obj.transactionResponse.response.error };
            }
        } catch (error) {
            if (error.response && error.response.status === 400) {
                // Handle the case when the API returns a 400 status code
                const resp_obj = await parseStringPromise(error.response.data, { explicitArray: false });
                return { 'success': false, 'status': 400, 'error': resp_obj.transactionResponse.response.error };
            } else {
                // Handle other errors
                const err_obj = {
                    'success': false,
                    'status': 500,
                    'error': 'Internal error, server didn\'t respond.'
                };
                console.error(error);
                return err_obj;
            }
        }
    }

    public async pay(token: string): Promise<any> {
        // call payment api with token and return object response created from xml
        try {
            const data = create({
                transactionRequest: {
                    '@type': 'pay',
                    version: '1.0.0',
                    merchantInfo: {
                        name: 'swp23-g08'
                    },
                    transactionCode: token
                }
            }).end({ prettyPrint: true });

            const options = {
                headers: {
                    'Content-Type': 'application/xml',
                    'Content-Length': data.length.toString(),
                },
            };

            const response = await axios.post('https://pass.hci.uni-konstanz.de/bachelorcard', data, options);
            const resp_obj = await parseStringPromise(response.data, { explicitArray: false });
            if (resp_obj.transactionResponse.response.status === '200: Success') {
                // payment done
                return { 'success': true, 'status': 200 };
            } else {
                // payment invalid -> return error object
                return { 'success': false, 'status': 400, 'error': resp_obj.transactionResponse.response.error };
            }
        } catch (error) {
            if (error.response && error.response.status === 400) {
                // Handle the case when the API returns a 400 status code
                const resp_obj = await parseStringPromise(error.response.data, { explicitArray: false });
                return { 'success': false, 'status': 400, 'error': resp_obj.transactionResponse.response.error };
            } else {
                // Handle other errors
                const err_obj = {
                    'success': false,
                    'status': 500,
                    'error': 'Internal error, server didn\'t respond.'
                };
                console.error(error);
                return err_obj;
            }
        }
    }

}