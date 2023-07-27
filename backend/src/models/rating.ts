import { DataTypes, Model } from 'sequelize';
//import { Event } from './event'; // rating - event link is not used currently
import { sequelize } from '../database';


export interface RatingAttributes {
    id: number;
    email: string;
    stars: number;
    is_event: boolean;          // one rating model for events and locations 
    event_location_id: number;  // event or location id, dependent on is_event-flag above
    anonym: boolean;            // not used yet but nice to have if you would implement a feature with people who rated
}


export class Rating extends Model {
    
    /**
     * fetches all ratings to a specific event or location
     * @param is_event boolean
     * @param event_location_id number
     * @returns List of Rating
     */
    public async getBewertungen(is_event: boolean, event_location_id: number): Promise<Rating[]> {
        try {
            const ratings = await Rating.findAll({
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

    /**
     * inserts a rating to a specific event or location in the db
     * @param email 
     * @param stars number
     * @param is_event boolean
     * @param event_location_id 
     * @param anonym boolean
     * @returns true, if successful
     */
    public async insertBewertung(email: string, stars: number, is_event: boolean, event_location_id: number, anonym: boolean): Promise<boolean> {
        if (!email) {
            return false;
        }
        const email_cf = email.toLowerCase();
        try {
            // delete old ratings from this email for given event/loc because everybody is only allowed to rate once
            await Rating.destroy({
                where: {
                    email: email_cf,
                    is_event: is_event,
                    event_location_id: event_location_id
                }
            });
            await Rating.create({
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
}

Rating.init({
    id: {
        type: DataTypes.NUMBER,
        primaryKey: true,
        autoIncrement: true,
    },
    email: {
        type: DataTypes.STRING,
        references: {
            model: 'users',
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
    sequelize,
    tableName: 'bewertungen',
    modelName: 'bewertungen',
    createdAt: false,
    updatedAt: false,
});

// for some reason this does not work
// Rating.belongsTo(Event, {
//     foreignKey: 'event_location_id',
//     targetKey: 'id',
//     scope: {
//         is_event: true,
//     },
// });