import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../database';
import bcrypt from 'bcrypt';


export interface UserAttributes {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    street: string;
    house_number: string;
    city: string;
    postal_number: number;
}


export class User extends Model {
    /**
     * checks if a password is valid by length
     * @param pw 
     * @returns boolean
     */
    public passwordChecker(pw: string): boolean {
        return pw.length >= 8;
    }

    /**
     * checks if the login credetials of a user are valid
     * @param email 
     * @param password 
     * @returns boolean
     */
    public async validateLogin(email: string, password: string): Promise<boolean> {
        if (!email) {
            return false;
        }
        const email_cf = email.toLowerCase();
        // check database for combination of email and password
        try {
            const user = await User.findOne({ where: { email: email_cf } });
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
     * insert a new user in the database, if its password is valid
     * @param email 
     * @param pw string
     * @param f_name 
     * @param l_name 
     * @param street 
     * @param house_number string
     * @param city 
     * @param postal_number 
     * @returns true, if successful
     */
    public async insertUser(email: string, pw: string, f_name: string, l_name: string,
        street: string, house_number: string, city: string, postal_number: number): Promise<boolean> {

        if (!email || !this.passwordChecker(pw)) {
            return false; // dont insert if password is invalid
        }

        const email_cf = email.toLowerCase();
        const hash = bcrypt.hashSync(pw, 10); // hash the password

        try {
            const out = await User.create({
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
     * Eingabeformat von user_infos:
     * {
     *    email: "t@est.de", //diese Zeile ist verpflichtend!! 
     *    l_name: "Doe",     // das hier wurde geändert
     *    house_number: "9"      // das hier auch   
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
            if (!this.passwordChecker(data)) {
                return false; // dont update if password is invalid
            }
            const hash = bcrypt.hashSync(data, 10); // hash the password
            updateObj = { [key]: hash };
        } else {
            updateObj = { [key]: data }; // Verwende die eckigen Klammern, um die Property-Dynamik zu ermöglichen
        }
        try {
            await User.update(updateObj, { where: { email: email_cf } });
            return true;
        } catch (error) {
            console.error('Error updating user:', error);
            return false;
        }
    }

    /**
     * JSON File auf null prüfen! wenn alles gut -> return JSON file
     * mit allen user properties also street, city, email, ...
     */
    public async getUserinfos(email: string):Promise<JSON> {
        if (!email) {
            return null;
        }
        const email_cf = email.toLowerCase();
        try {
            const user = await User.findByPk(email_cf, { attributes: { exclude: ['password'] } });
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
}

User.init({
    email: {
        type: DataTypes.STRING,
        primaryKey: true,
        validate: {
            isEmail: {
                msg: 'Please enter a valid email address',
            },
        },
        set(value: string) {
            this.setDataValue('email', value.toLowerCase()); // Convert email to lowercase
        },
    },
    password: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    first_name: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            len: [1, 50],
        },
    },
    last_name: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            len: [1, 50],
        },
    },
    street: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            len: [1, 50],
        },
    },
    house_number: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            isAlphanumeric: true,
        },
    },
    city: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            len: [1, 50],
        },
    },
    postal_number: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            isInt: true,
            min: 1,
            max: 99999,
        },
    },
}, {
    sequelize,
    modelName: 'users',
    createdAt: false,
    updatedAt: false,
});