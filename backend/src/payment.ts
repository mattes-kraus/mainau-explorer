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

    public getCountry(): string {
        // query country
        // write country to this.country

        //return
        return this.country;
    }

    public validate() {
        // validate with hci api, return object
    }

    public pay(token: string) {
        // call payment api with token and return object response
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

    public getCountry(): string {
        // query country
        return this.country;
    }

    public validate() {
        // validate with swp api, return object created from csv
    }

    public pay(token: string) {
        // call payment api with token and return object response created from csv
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

    public getCountry(): string {
        // query country
        return this.country;
    }

    public validate() {
        // validate with swp api, return object created from csv
    }

    public pay(token: string) {
        // call payment api with token and return object response created from csv
    }
}