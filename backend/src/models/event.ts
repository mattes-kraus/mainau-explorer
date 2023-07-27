import { DataTypes, Model } from 'sequelize';
import { Rating } from './rating';
import { sequelize } from '../database';


export interface EventAttributes {
    id: number;
    title: string;
    start_date: Date;
    end_date: Date;
    location: string;
    picture: string;
    price: number;
    description: string;
    description_html: string;
}

export class Event extends Model {
    // functions

    /**
     *  fetches all events
     * @returns events
     */
    public async getEvents(): Promise<Event[]> {
        try {
            const events = await Event.findAll();
            //console.log(events);
            return events;
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }
    }

    /**
     * fetches all events and their ratings
     * @returns events with ratings
     */
    public async getEventsAndAvgStars(): Promise<Event[]> {
        try {
            const events = await Event.findAll({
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
                        model: Rating,
                        as: 'bewertungens',
                        attributes: []
                    }
                ],
                group: ['events.id', 'events.title'],
                raw: true
            });
            return events;
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }
    }

    /**
     * fetches the price of a specific event, if it exists
     * @param id 
     * @returns number | null
     */
    public async getPrice(id: number): Promise<number | null> {
        try {
            const event = await Event.findByPk(id);
            if (event) {
                return Number(event.toJSON().price);
            }
            return null;
        } catch (error) {
            console.log(error);
            return null;
        }
    }

    /**
     * returns all stored info to a specific event
     * @param id 
     * @returns Event
     */
    public async getEventinfos(id: number): Promise<Event> {
        try {
            const event = await Event.findByPk(id);
            return event;   //.toJSON();
        } catch (error) {
            console.log(error);
            return null;
        }
    }

    /**
     * returns all stored info in JSON to a specific event
     * @param event_id 
     * @returns JSON
     */
    public async getEvent(event_id: number): Promise<JSON> {
        try {
            const event = await Event.findByPk(event_id);
            if (!event) {
                throw new Error('Event not found.');
            }
            return event.toJSON();
        } catch (error) {
            console.error('Unable to query the database:', error);
            throw new Error('Error retrieving event.');
        }
    }
}

Event.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    end_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    location: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
            model: 'locations',
            key: 'name',
        },
    },
    picture: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    price: {
        type: DataTypes.DECIMAL(10, 2), // or DataTypes.MONEY if supported by the database dialect
        allowNull: false,
    },
    description: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description_html: {
        type: DataTypes.STRING,
        allowNull: false,
    },
}, {
    sequelize,
    modelName: 'events',
    createdAt: false,
    updatedAt: false,
});

Event.hasMany(Rating, {
    foreignKey: 'event_location_id',
    sourceKey: 'id',
    scope: {
        is_event: true
    }
});