
import { v4 as uuidv4 } from 'uuid';

/**
 * @deprecated The class should not be used anymore
 */
export class SessionToken {
    private session_id: string;
    private email: string;
    private start_date: Date;
    
    constructor(email: string) { 
        // generate new UUID4
        this.session_id = uuidv4();
        this.email = email;
        this.start_date = new Date();
    }
    
    public getSession_id(): string {
        return this.session_id;
    }

    public getEmail(): string {
        return this.email;
    }
    
    public getStart_date(): Date {
        return this.start_date;
      }
}