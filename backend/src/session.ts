
import { v4 as uuidv4 } from 'uuid';

export class SessionToken {
    private session_id: string;
    private email: string;
    
    constructor(email: string) { 
        // generate new UUID4
        this.session_id = uuidv4();
        this.email = email;
    }
    
    public getSession_id(): string {
        return this.session_id;
    }

    public getEmail(): string {
        return this.email;
    }
}