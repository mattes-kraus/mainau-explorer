/**
 * Hier wollen wir alle Datenbank-Requests abhandeln
 */
import { DataTypes, Sequelize, Op } from 'sequelize';
import { Request, Response } from 'express';
import { SessionToken } from './session';
import bcrypt from 'bcrypt';

export class MyDatabase {
    sequelize: Sequelize;
    Session;
    User;

    constructor() {
        this.sequelize = new Sequelize('postgres://admin:CHOOSE_A_PASSWORD@localhost:5432/postgres');
        this.Session = this.sequelize.define('sessions', {
            session_id: {
                type: DataTypes.UUIDV4,
                allowNull: false,
            },
            email: {
                type: DataTypes.STRING,
                allowNull: false,
                primaryKey: true,
                validate: {
                    isEmail: {
                        msg: 'email address is not valid'
                    }
                },
                references: {
                    model: this.User,
                    key: 'email'
                }
            },
            start_date: {
                type: DataTypes.DATE,
                allowNull: true
            },
            end_date: {
                type: DataTypes.DATE,
                allowNull: true
            }
        }, {
            // Other model options go here
            createdAt: false,
            updatedAt: false
        });

        this.User = this.sequelize.define('users', {
            email: {
                type: DataTypes.STRING,
                primaryKey: true,
                validate: {
                    isEmail: {
                        msg: 'Please enter a valid email address'
                    }
                },
                set(value: string) {
                    this.setDataValue('email', value.toLowerCase()); // Convert email to lowercase
                },
            },
            password: {
                type: DataTypes.TEXT,
                allowNull: false
            },
            first_name: {
                type: DataTypes.TEXT,
                allowNull: false,
                validate: {
                    len: [1, 50]
                }
            },
            last_name: {
                type: DataTypes.TEXT,
                allowNull: false,
                validate: {
                    len: [1, 50]
                }
            },
            street: {
                type: DataTypes.TEXT,
                allowNull: false,
                validate: {
                    len: [1, 50]
                }
            },
            house_number: {
                type: DataTypes.TEXT,
                allowNull: false,
                validate: {
                    isAlphanumeric: true
                }
            },
            city: {
                type: DataTypes.TEXT,
                allowNull: false,
                validate: {
                    len: [1, 50]
                }
            },
            postal_number: {
                type: DataTypes.INTEGER,
                allowNull: false,
                validate: {
                    isInt: true,
                    min: 1,
                    max: 99999
                }
            }
        }, {
            // Other model options go here
            createdAt: false,
            updatedAt: false
        });

        this.initDb();
    }

    // this should never be used!!!
    public getAllUsers = async (req: Request, res: Response): Promise<void> => {

        try {
            const user = await this.User.findAll();
            res.send(user);
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }
    };

    /**
     * generates a new SessionToken and stores it in the database
     *  if valid session to that user does not already exist.
     * @param email 
     * @returns 
     */
    public async generateNewSessionID(email: string): Promise<SessionToken> | null {
        const email_cf = email.toLowerCase();
        const token = new SessionToken(email_cf);
        try {
            // create session if valid session with that email doesnt already exist
            const count_of_tokens = await this.Session.count({
                where: {
                    email: token.getEmail()
                },
            });
            if (count_of_tokens === 0) {
                await this.Session.create({ session_id: token.getSession_id(), email: token.getEmail(), start_date: token.getStart_date() });
                // delete old session if new one is requested
            } else {
                await this.deleteSessionID(token.getEmail());
                await this.Session.create({ session_id: token.getSession_id(), email: token.getEmail(), start_date: token.getStart_date() });
            }
        } catch (error) {
            console.log(error);
            return null;
        }
        return token;
    }

    public async deleteSessionID(email: string): Promise<boolean> {
        const email_cf = email.toLowerCase();
        try {
            const count_of_tokens = await this.Session.count({
                where: {
                    [Op.or]: [{ email: email_cf }]
                },
            });
            if (count_of_tokens > 0) { // === 1
                await this.Session.destroy({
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

    /**
     * check if a valid session exists to that user
     * @param email 
     * @param session_id 
     * @returns 
     */
    public async validateSessionID(email: string, session_id: string): Promise<boolean> {
        const email_cf = email.toLowerCase();
        try {
            const count_of_tokens = await this.Session.count({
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

    public async validateLogin(email: string, password: string): Promise<boolean> {
        const email_cf = email.toLowerCase();
        // check database for combination of email and password
        try {
            const user = await this.User.findOne({ where: { email: email_cf } });
            if (!user) {
                // User not found
                return false;
            }
            // Compare the provided password with the hashed password stored in the database
            const isPasswordValid = await bcrypt.compareSync(password, user.toJSON().password);
            return isPasswordValid;
        }
        catch (error) {
            console.log(error);
            return false;
        }
    }

    /**
     * Achtung: Eingabe wird nicht geprüft (z.B. pw länge)! 
     * Email eindeutigkeit wird von der db sicher gestellt, gibt dann false
     * zurück
     */
    public async insertUser(email: string, pw: string, first_name: string, last_name: string,
        street: string, house_number: number, city: string, postal_number: number): Promise<boolean> {
        const email_cf = email.toLowerCase();
        const hash = bcrypt.hashSync(pw, 10); // hash the password
        if (!this.passwordChecker(pw)) {
            return false; // dont insert if password is invalid
        }
        try {
            const out = await this.User.create({
                email: email_cf,
                password: hash,
                first_name: first_name,
                last_name: last_name,
                street: street,
                house_number: house_number,
                city: city,
                postal_number: postal_number

            });
            if (out)
                return true;
            else
                return false;

        } catch (error) {
            console.log(error);
            return false;
        }
    }

    /**
     *                                  // verpflichtend!
     * Bsp. aufruf: await this.updateUser('t@ester.de', 'first_name', 'Julia'));
     * @param key spalte die geändert werden soll
     * @param data data die dort reinegschrieben werden soll
     * @returns true wenn update durchgeführt wurde. Bei 0 datensätzen bei where trzdm true. 
     */
    public async updateUserfield<T>(email: string, key: keyof T, data: string): Promise<boolean> {
        const email_cf = email.toLowerCase();
        let updateObj = {};
        if (key.toString() === 'password') {
            // we need to hash the data
            const hash = bcrypt.hashSync(data, 10); // hash the password
            updateObj = { [key]: hash };
        } else {
            updateObj = { [key]: data }; // Verwende die eckigen Klammern, um die Property-Dynamik zu ermöglichen
        }
        try {
            await this.User.update(updateObj, { where: { email: email_cf } });
            return true;
        } catch (error) {
            console.error('Error updating user:', error);
            return false;
        }
    }

    public passwordChecker(pw: string): boolean {
        return pw.length >= 8;
    }

    /**
     * JSON File auf null prüfen! wenn alles gut -> return JSON file
     * mit allen user properties also street, city, email, ...
     */
    public async getUserinfos(email: string): Promise<JSON> {
        const email_cf = email.toLowerCase();
        try {
            const user = await this.User.findByPk(email_cf, { attributes: { exclude: ['password'] } });
            if (user) {
                // Create a new object with the password set to 'dummy'
                const userWithoutPassword = {
                    ...user.toJSON(),
                    password: 'dummy'
                };
                return userWithoutPassword;
            }
            return null;
        } catch (error) {
            console.log(error);
            return null;
        }
    }

    private initDb = async (): Promise<void> => {
        // Bitte Doku durchlesen: https://sequelize.org/docs/v6/
        try {
            await this.sequelize.authenticate();
            console.log('Connection has been established successfully.');
        } catch (error) {
            console.error('Unable to connect to the database:', error);
        }
    };
}