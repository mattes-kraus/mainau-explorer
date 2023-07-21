/**
 * Note: due to the refactoring this file has been deprecated
 * 
 * Hier wollen wir später alle Datenbank-Requests abhandeln
 */

import { DataTypes, Sequelize, Op, ModelCtor, where } from 'sequelize';
import { Request, Response } from 'express';
import { SessionToken } from './session';
import bcrypt from 'bcrypt';
import { Where } from 'sequelize/types/utils';


/**
 * @deprecated The class should not be used anymore
 */
export class MyDatabase {
    sequelize: Sequelize;
    Event;
    Location;
    Session;
    User;
    Orders;
    Comments;
    Bewertungen;
    Vouchers;

    constructor() {
        this.sequelize = new Sequelize('postgres://admin:CHOOSE_A_PASSWORD@localhost:5432/postgres');

        this.Session = this.sequelize.define('sessions', {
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

        this.Event = this.sequelize.define('events', {
            // Model attributes are defined here
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            title: {
                type: DataTypes.STRING,
                allowNull: false
            },
            start_date: {
                type: DataTypes.DATEONLY,
                allowNull: false
            },
            end_date: {
                type: DataTypes.DATEONLY,
                allowNull: false
            },
            location: {
                type: DataTypes.STRING,
                allowNull: false,
                references: {
                    model: this.Location,
                    key: 'name'
                }
            },
            picture: {
                type: DataTypes.STRING,
                allowNull: false
            },
            price: {
                type: DataTypes.DECIMAL(10, 2), // or DataTypes.MONEY if supported by the database dialect
                allowNull: false,
            },
            description: {
                type: DataTypes.STRING,
                allowNull: false
            },
            description_html: {
                type: DataTypes.STRING,
                allowNull: false
            }
        }, {
            // Other model options go here
            createdAt: false,
            updatedAt: false
        });

        this.Location = this.sequelize.define('locations', {
            // Model attributes are defined here
            id: {
                type: DataTypes.NUMBER,
                allowNull: false
            },
            name: {
                type: DataTypes.STRING,
                primaryKey: true,
                allowNull: false
            },
            picture: {
                type: DataTypes.STRING,
                allowNull: false
            },
            coordinates_lat: {
                type: DataTypes.REAL,
                allowNull: false
            },
            coordinates_lng: {
                type: DataTypes.REAL,
                allowNull: false
            },
            description: {
                type: DataTypes.STRING,
                allowNull: false
            },
            description_html: {
                type: DataTypes.STRING,
                allowNull: false
            }
        }, {
            // Other model options go here
            createdAt: false,
            updatedAt: false
        });
        //this.generateNewSessionID('foo@bars.de');
        //this.deleteSessionID('foo@bars.de', '3257c493-a974-45ac-aaf0-0f3a17cab6ef');
        //this.validateLogin('t@est.de', 'myPw');
        //this.getUserinfos('mattes.kraus@uni-konstanz.de');

        this.Orders = this.sequelize.define('orders', {
            // Model attributes are defined here
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            email: {
                type: DataTypes.STRING,
                allowNull: false,
                validate: {
                    isEmail: {
                        msg: 'Please enter a valid email address'
                    }
                },
                set(value: string) {
                    this.setDataValue('email', value.toLowerCase()); // Convert email to lowercase
                },
            },
            event_id: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            date: {
                type: DataTypes.DATEONLY,
                allowNull: false
            },
            num_infant: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            num_child: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            num_adult: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            num_senior: {
                type: DataTypes.INTEGER,
                allowNull: false
            },
            num_reduced: {
                type: DataTypes.INTEGER,
                allowNull: false
            }
        }, {
            // Other model options go here
            createdAt: false,
            updatedAt: false
        });

        this.Comments = this.sequelize.define('comments', {
            id: {
                type: DataTypes.NUMBER,
                primaryKey: true,
                autoIncrement: true,
            },
            email: {
                type: DataTypes.STRING,
                references: {
                    model: this.User,
                    key: 'email'
                },
                allowNull: false,
            },
            comment: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            is_event: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
            },
            event_location_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            anonym: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
            },
            inreplyto: {
                type: DataTypes.NUMBER,
                allowNull: true,
                references: {
                    model: 'comments',
                    key: 'id',
                }
            },
            date: {
                type: DataTypes.DATE,
                allowNull: true
            },
        }, {
            // Other model options go here
            createdAt: false,
            updatedAt: false
        });

        this.Bewertungen = this.sequelize.define('bewertungen', {
            id: {
                type: DataTypes.NUMBER,
                primaryKey: true,
                autoIncrement: true,
            },
            email: {
                type: DataTypes.STRING,
                references: {
                    model: this.User,
                    key: 'email'
                },
                allowNull: false,
            },
            stars: {
                type: DataTypes.NUMBER,
                allowNull: false,
            },
            is_event: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
            },
            event_location_id: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            anonym: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
            },
        }, {
            // Other model options go here
            createdAt: false,
            updatedAt: false,
            tableName: 'bewertungen',
        });

        this.Vouchers = this.sequelize.define('vouchers', {
            id: {
                type: DataTypes.NUMBER,
                primaryKey: true,
                autoIncrement: true,
            },
            code: {
                type: DataTypes.STRING(255),
                allowNull: false,
            },
            flat_amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: true,
            },
            percentage_amount: {
                type: DataTypes.DECIMAL(5, 2),
                allowNull: true,
            },
            uses: {
                type: DataTypes.INTEGER,
                allowNull: true,
                validate: {
                    min: 0,
                },
            },
        }, {
            // Other model options go here
            createdAt: false,
            updatedAt: false,
            tableName: 'vouchers',
        });

        this.Event.hasMany(this.Bewertungen, {
            foreignKey: 'event_location_id',
            sourceKey: 'id',
            scope: {
                is_event: true
            }
        });

        this.Bewertungen.belongsTo(this.Event, {
            foreignKey: 'event_location_id',
            targetKey: 'id',
            scope: {
                is_event: true
            }
        });


        this.initDb();
    }

    public async getCommentbyId(is_event: boolean, event_location_id: number): Promise<any> {
        try {
          const comments = await this.Comments.findAll({
            where: {
              is_event: is_event,
              event_location_id: event_location_id,
            },
          });
      
          // Fetch commenters' names using the emails from the comments
          const commentersEmails = comments.map((comment: any) => comment.email);
          const commenters = await this.User.findAll({
            where: {
              email: commentersEmails,
            },
          });
      
          // Merge the commenters' names with the comments
          const commentsWithNames = comments.map((comment: any) => {
            const commenter = commenters.find((user: any) => user.email === comment.email);
            return {
              ...comment.toJSON(),
              commenter_name: commenter ? (comment.anonym ? 'Anonym' : `${JSON.parse(JSON.stringify(commenter)).first_name} ${JSON.parse(JSON.stringify(commenter)).last_name}`) : 'Unknown',
            };
          });
      
          return commentsWithNames;
      
        } catch (error) {
          console.error('Anfrage an die DB fehlgeschlagen:', error);
        }
      }

    public async insertComment(email: string, comment: string, is_event: boolean, event_location_id: number, anonym: boolean, inreplyto: number | null): Promise<boolean> {
        if (!email) {
            return false;
        }
        const cur_date = new Date();
        const email_cf = email.toLowerCase();
        try {
            await this.Comments.create({
                email: email_cf,
                comment: comment,
                is_event: is_event,
                event_location_id: event_location_id,
                anonym: anonym,
                inreplyto: inreplyto,
                date: cur_date
            });
            return true;

        } catch (error) {
            console.error('Anfrage an die DB fehlgeschlagen:', error);
            return false;
        }
    }

    public async getBewertungen(is_event: boolean, event_location_id: number): Promise<any> {
        try {
            const ratings = await this.Bewertungen.findAll({
                where: {
                    is_event: is_event,
                    event_location_id: event_location_id,
                }
            });
            return ratings;

        } catch (error) {
            console.error('Anfrage an die DB fehlgeschlagen:', error);
        }
    }
    
    public getcommentsByEmail = async (req: Request, res: Response): Promise<void> => {
        try {
            const comments = await this.Comments.findAll({where: {email: req.cookies.email}});
            res.send(comments);
        } catch (error) {
            console.error('db konnte nicht erreicht werden:', error);
        }
    };

    public async insertBewertung(email: string, stars: number, is_event: boolean, event_location_id: number, anonym: boolean): Promise<boolean> {
        if (!email) {
            return false;
        }
        const email_cf = email.toLowerCase();
        try {
            // delete old ratings from this email for given event/loc because everybody is only allowed to rate once
            await this.Bewertungen.destroy({
                where: {
                    email: email_cf,
                    is_event: is_event,
                    event_location_id: event_location_id
                }
            });
            await this.Bewertungen.create({
                email: email_cf,
                stars: stars,
                is_event: is_event,
                event_location_id: event_location_id,
                anonym: anonym
            });
            return true;

        } catch (error) {
            console.error('Anfrage an die DB fehlgeschlagen:', error);
            return false;
        }
    }

    public getLocations = async (req: Request, res: Response) => {
        try {
            const locations = await this.Location.findAll();
            res.send(locations);
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }
    };

    public getEvents = async (req: Request, res: Response) => {
        try {
            const events = await this.Event.findAll();
            //console.log(events);
            res.send(events);
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }
    };

    public getEventsAndAvgStars = async (req: Request, res: Response) => {
        try {
            const events = await this.Event.findAll({
                attributes: [
                    'id',
                    'title',
                    'start_date',
                    'end_date',
                    'location',
                    'picture',
                    'price',
                    'description',
                    'description_html',
                    [
                        this.sequelize.fn('AVG', this.sequelize.col('bewertungens.stars')),
                        'stars'
                    ]
                ],
                include: [
                    {
                        model: this.Bewertungen,
                        as: 'bewertungens',
                        attributes: []
                    }
                ],
                group: ['events.id', 'events.title'],
                raw: true
            });
            res.send(events);
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }

    };

    // this should never be used!!!
    public getAllUsers = async (req: Request, res: Response) => {

        try {
            const user = await this.User.findAll();
            res.send(user);
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }
    };

    // public getUser = async (email: string) => {
    //     try {
    //         const count_of_tokens = await this.Session.count({
    //             where: {
    //                 [Op.or]: [{ email: email }, { session_id: session_id }]
    //             },
    //         });
    //         if (count_of_tokens === 1) {
    //             return true;
    //         } else {
    //             return false;
    //         }
    //     } catch (error) {
    //         console.log(error);
    //         return false;
    //     }
    // };

    /** generates a new SessionToken and stores it in the database
     *  if valid session to that user does not already exist.
     * 
     * @param email 
     * @returns 
     */
    public async generateNewSessionID(email: string): Promise<SessionToken> | null {
        if (!email) {
            return null;
        }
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
        if (!email) {
            return false;
        }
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

    /** check if a valid session exists to that user
     *  
     * 
     * @param email 
     * @param session_id 
     * @returns 
     */
    public async validateSessionID(email: string, session_id: string): Promise<boolean> {
        if (!email) {
            return false;
        }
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
        if (!email) {
            return false;
        }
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
     * zurück. Muss man sich noch anschauen [TODO]
     */
    public async insertUser(email: string, pw: string, f_name: string, l_name: string,
        street: string, house_number: number, city: string, postal_number: number): Promise<boolean> {
        // test
        console.log('insertUser 1: ' + pw);

        if (!email || !this.passwordChecker(pw)) {
            return false; // dont insert if password is invalid
        }

        const email_cf = email.toLowerCase();
        const hash = bcrypt.hashSync(pw, 10); // hash the password

        try {
            const out = await this.User.create({
                email: email_cf,
                password: hash,
                first_name: f_name,
                last_name: l_name,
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
     * Achtung: Eingabe wird nicht geprüft (z.B. pw länge)! 
     * Email eindeutigkeit wird von der db sicher gestellt, gibt dann false
     * zurück. Muss man sich noch anschauen [TODO]
     * 
     * Eingabeformat von user_infos:
     * {
     *    email: "t@est.de", //diese Zeile ist verpflichtend!! 
     *    l_name: "Doe",     // das hier wurde geändert
     *    house_number: 9      // das hier auch   
     * }
     */

    /**
     * Bsp. aufruf: await this.updateUser('t@ester.de', 'first_name', 'Julia'));
     * @param key spalte die geändert werden soll
     * @param data data die dort reinegschrieben werden soll
     * @returns true wenn update durchgeführt wurde. Bei 0 datensätzen bei where trzdm true. 
     */
    public async updateUserfield<T>(email: string, key: keyof T, data: any): Promise<boolean> {
        if (!email) {
            return false;
        }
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
        if (!email) {
            return null;
        }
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

    public async getPrice(id: number): Promise<number | null> {
        try {
            const event = await this.Event.findByPk(id);
            if (event) {
                return Number(event.toJSON().price);
            }
            return null;
        } catch (error) {
            console.log(error);
            return null;
        }
    }

    public async getLocationinfos(name: string): Promise<JSON> {
        try {
            const location = await this.Location.findByPk(name);
            return location.toJSON();
        } catch (error) {
            console.log(error);
            return null;
        }
    }

    public async getLocationinfosById(id: number): Promise<JSON> {
        try {
            const location = await this.Location.findOne({where : {id: id}});
            return location.toJSON();
        } catch (error) {
            console.log(error);
            return null;
        }
    }

    public async getEventinfos(id: number): Promise<JSON> {
        try {
            const event = await this.Event.findByPk(id);
            return event.toJSON();
        } catch (error) {
            console.log(error);
            return null;
        }
    }


    public async insertOrder(email: string, eventID: number, infant: number, child: number, adult: number, senior: number, reduced: number): Promise<boolean> {
        if (!email || !eventID) {
            console.log('inserting didn\'t work out because email or event is null');
            return false;
        }

        const email_cf = email.toLowerCase();
        const cur_date = new Date();
        try {
            const out = await this.Orders.create({
                email: email_cf,
                event_id: eventID,
                date: cur_date,
                num_infant: infant,
                num_child: child,
                num_adult: adult,
                num_senior: senior,
                num_reduced: reduced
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

    // returns a list of orders (JSON objects) based on the email of a user 
    public async getUserOrders(email: string): Promise<JSON[]> {
        try {
            const email_cf = email.toLowerCase();
            const orders = await this.Orders.findAll({
                where: {
                    email: {
                        [Op.eq]: email_cf,
                    },
                },
            });

            // Convert the Sequelize models to JSON objects
            const ordersData = orders.map((order: any) => order.toJSON());

            return ordersData;
        } catch (error) {
            console.error(error);
            throw new Error('Error retrieving orders.');
        }
    }

    // returns an event (JSON object) given the event_id
    public getEvent = async (event_id: number): Promise<JSON> => {
        try {
            const event = await this.Event.findByPk(event_id);
            if (!event) {
                throw new Error('Event not found.');
            }
            return event.toJSON();
        } catch (error) {
            console.error('Unable to query the database:', error);
            throw new Error('Error retrieving event.');
        }
    };

    public async getVoucher(code: string): Promise<JSON | null> {
        try {
            const voucher = await this.Vouchers.findOne({
                where: {
                    [Op.and]: [
                        Sequelize.where(
                            Sequelize.fn('LOWER', Sequelize.col('code')),
                            Sequelize.fn('LOWER', code)
                        ),
                        Sequelize.or(
                            { uses: { [Op.gt]: 0 } },
                            { uses: null }
                        )
                    ]
                }
            });

            if (voucher) {
                return voucher.toJSON();
            }

            return null;
        } catch (error) {
            console.log(error);
            return null;
        }
    }

    public async useVoucher(code: string): Promise<boolean> {
        try {
            const voucher = await this.Vouchers.findOne({
                where: { code: { [Op.iLike]: code } }
            }) as any;

            if (!voucher) {
                return false;
            }

            if (voucher.uses === 0) {
                return false; // uses already 0
            }

            if (voucher.uses !== null) {
                await this.Vouchers.update({ uses: voucher.uses - 1 }, { where: { id: voucher.id } });
            }

            return true;
        } catch (error) {
            console.log(error);
            return false;
        }
    }

    private initDb = async () => {
        // Bitte Doku durchlesen: https://sequelize.org/docs/v6/
        try {
            await this.sequelize.authenticate();
            console.log('Connection has been established successfully.');
        } catch (error) {
            console.error('Unable to connect to the database:', error);
        }
    };

}


/* --------------------- Hier endet db --------------------------------------------- */

