import { DataTypes, Op, Model } from 'sequelize';
import { sequelize } from '../database';


export interface OrderAttributes {
    id: number;
    email: string;
    event_id: number;
    date: Date;
    num_infant: number;
    num_child: number;
    num_adult: number;
    num_senior: number;
    num_reduced: number;
}


export class Order extends Model {

    /**
     * inserts a new order in the db
     * @param email 
     * @param event_ID 
     * @param infant 
     * @param child 
     * @param adult 
     * @param senior 
     * @param reduced 
     * @returns true, if successful
     */
    public async insertOrder(email: string, event_ID: number, infant: number, child: number, adult: number, senior: number, reduced: number): Promise<boolean> {
        if (!email || !event_ID) {
            console.log('inserting didn\'t work out because email or event is null');
            return false;
        }

        const email_cf = email.toLowerCase();
        const cur_date = new Date();
        try {
            const out = await Order.create({
                email: email_cf,
                event_id: event_ID,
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

    /**
     * returns a list of orders based on the email of a user 
     * @param email 
     * @returns List of Order
     */
    public async getUserOrders(email: string): Promise<Order[]> {
        try {
            const email_cf = email.toLowerCase();
            const orders = await Order.findAll({
                where: {
                    email: {
                        [Op.eq]: email_cf,
                    },
                },
            });

            // Convert the Sequelize models to JSON objects
            //const ordersData = orders.map((order: any) => order.toJSON());
            return orders;
            //return ordersData;
        } catch (error) {
            console.error(error);
            return null;
        }
    }
}

Order.init({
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
    sequelize,
    modelName: 'orders',
    createdAt: false,
    updatedAt: false,
});