import { DataTypes, Op, Model } from 'sequelize';
import { sequelize } from '../database';
import { v4 as uuidv4 } from 'uuid';


export interface SessionAttributes {
    session_id: string;
    email: string;
    start_date?: Date;
    end_date?: Date;
}

export class Session extends Model {

    /** generates a new SessionToken and stores it in the database
     *  if valid session to that user does not already exist.
     * 
     * @param email 
     * @returns Session
     */
    public async generateNewSessionID(email: string): Promise<Session> {
        if (!email) {
            return null;
        }
        const email_cf = email.toLowerCase();
        let ret = null;
        try {
            // create session if valid session with that email doesnt already exist
            const count_of_tokens = await Session.count({
                where: {
                    email: email_cf
                },
            });

            if (count_of_tokens === 0) {
                ret = await Session.create({ session_id: uuidv4(), email: email_cf, start_date: new Date() });
                // delete old session if new one is requested
            } else {
                await this.deleteSessionID(email_cf);
                ret = await Session.create({ session_id: uuidv4(), email: email_cf, start_date: new Date() });

            }
        } catch (error) {
            console.log(error);
            return null;
        }
        return ret;
    }

    /**
     * deletes a session from the db, if it exists
     * @param email 
     * @returns true, if successful
     */
    public async deleteSessionID(email: string): Promise<boolean> {
        if (!email) {
            return false;
        }
        const email_cf = email.toLowerCase();
        try {
            const count_of_tokens = await Session.count({
                where: {
                    [Op.or]: [{ email: email_cf }]
                },
            });
            if (count_of_tokens > 0) { // === 1
                await Session.destroy({
                    where: {
                        [Op.or]: [{ email: email_cf }]
                    },
                });
                return true;
            } else {
                return false;
            }
        } catch (error) {
            console.log(error);
            return false;
        }

    }

    /** check if a valid session exists to that user
     *  
     * @param email 
     * @param session_id 
     * @returns true, if valid session exists
     */
    public async validateSessionID(email: string, session_id: string): Promise<boolean> {
        if (!email) {
            return false;
        }
        const email_cf = email.toLowerCase();
        try {
            const count_of_tokens = await Session.count({
                where: {
                    [Op.and]: [{ email: email_cf }, { session_id: session_id }]
                },
            });
            if (count_of_tokens === 1) {
                return true;
            } else {
                return false;
            }
        } catch (error) {

            console.log(error);
            return false;
        }
    }
}

Session.init({
    session_id: {
        type: DataTypes.UUIDV4,
        allowNull: false,
        // validate: {
        //     isUUID: 4
        // }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        primaryKey: true,
        validate: {
            isEmail: {
                msg: 'email address is not valid',
            },
        },
    },
    start_date: {
        type: DataTypes.DATE,
        allowNull: true,
    },
    end_date: {
        type: DataTypes.DATE,
        allowNull: true,
    },
}, {
    sequelize,
    modelName: 'sessions',
    createdAt: false,
    updatedAt: false,
});