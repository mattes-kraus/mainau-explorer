import axios from 'axios';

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

    public async validate(): Promise<any> {
        // validate with hci api, return object
        try {
            const data = {
                accountName: this.accountname,
                accountPassword: this.password,
                amount: this.amount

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
            const err_obj = {
                'success': false,
                'status': 500,
                'error': 'Internal error, server didn\'t respond.'
            };

            console.error(error);
            return err_obj;
        }
    }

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
            this.country = resp_obj.country;
            return resp_obj.country;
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
            console.log(resp_obj);
            return resp_obj;
        } catch (error) {
            const err_obj = {
                'success': false,
                'status': 500,
                'error': 'Internal error, server didn\'t respond.'
            };
            console.error(error);
            return err_obj;
        }
    }

    public async pay(token: string): Promise<any> {
        // call payment api with token and return object response created from csv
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
    private securtity: number;
    private expdate: string;
    private amount: number;
    private country: string;

    constructor(fullname: string, cardnumber: string, security: number, expdate: string, amount: number) {
        this.fullname = fullname;
        this.cardnumber = cardnumber;
        this.securtity = security;
        this.expdate = expdate;
        this.amount = amount;
    }

    public getFullname(): string {
        return this.fullname;
    }

    public getCardNumber(): string {
        return this.cardnumber;
    }

    public getSecurity(): number {
        return this.securtity;
    }

    public getExpiryDate(): string {
        return this.expdate;
    }

    public getAmount(): number {
        return this.amount;
    }

    public async getCountry(): Promise<string> {
        // query country
        return this.country;
    }

    public async validate(): Promise<any> {
        // validate with swp api, return object created from csv
    }

    public async pay(token: string): Promise<any> {
        // call payment api with token and return object response created from csv
    }

}
