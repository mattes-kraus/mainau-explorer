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
    private email: string;

    constructor(email: string) {
        this.email = email;
    }

    public getEmail(): string {
        return this.email;
    }
}

export class Bachelorcard {
    private email: string;

    constructor(email: string) {
        this.email = email;
    }

    public getEmail(): string {
        return this.email;
    }
}