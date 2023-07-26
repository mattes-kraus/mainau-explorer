import { DataTypes, Op, Model, where } from 'sequelize';
import { sequelize } from '../database';
import { Where } from 'sequelize/types/utils';
import { User } from './user';


export interface CommentAttributes {
    id: number;
    email: string;
    comment: string;
    is_event: boolean;          // one rating model for events and locations 
    event_location_id: number;  // event or location id, dependent on is_event-flag above
    anonym: boolean;
    in_reply_to?: number;       // not used yet but nice, if you want to implement a forum-feature
    date?: Date;
}


export class Comment extends Model {

    /**
     * fetches all comments to a specific event or location
     * @param is_event boolean
     * @param event_location_id number
     * @returns List of Comment
     */
    public async getComments(is_event: boolean, event_location_id: number) {
        try {
            const comments = await Comment.findAll({
                where: {
                    is_event: is_event,
                    event_location_id: event_location_id,
                },
            });
            return comments;
        } catch (error) {
            console.error('Anfrage an die DB fehlgeschlagen:', error);
        }
    }

    /**
     * inserts a comment to an event or location in the db
     * @param email 
     * @param comment string
     * @param is_event boolean
     * @param event_location_id number
     * @param anonym boolean
     * @param in_reply_to 
     * @returns true, if successful
     */
    public async insertComment(email: string, comment: string, is_event: boolean, event_location_id: number, anonym: boolean, in_reply_to: number | null): Promise<boolean> {
        if (!email) {
            return false;
        }
        const cur_date = new Date();
        const email_cf = email.toLowerCase();
        try {
            await Comment.create({
                email: email_cf,
                comment: comment,
                is_event: is_event,
                event_location_id: event_location_id,
                anonym: anonym,
                in_reply_to: in_reply_to,
                date: cur_date
            });
            return true;

        } catch (error) {
            console.error('Anfrage an die DB fehlgeschlagen:', error);
            return false;
        }
    }

    public async getCommentbyId(is_event: boolean, event_location_id: number) {
        try {
            const comments = await Comment.findAll({
                where: {
                    is_event: is_event,
                    event_location_id: event_location_id,
                },
            });

            // Fetch commenters' names using the emails from the comments
            const commentersEmails = comments.map((comment: any) => comment.email);
            const commenters = await User.findAll({
                where: {
                    email: commentersEmails,
                },
            });

            // Merge the commenters' names with the comments
            const commentsWithNames = comments.map((comment: any) => {
                const commenter = commenters.find((user: any) => user.email === comment.email);
                return {
                    ...comment.toJSON(),
                    commenter_name: commenter ? (comment.anonym ? 'Anonym' : `${commenter.get().first_name} ${commenter.get().last_name}`) : 'Unknown',
                };
            });

            return commentsWithNames;

        } catch (error) {
            console.error('Anfrage an die DB fehlgeschlagen:', error);
        }
    }

    public async getcommentsByEmail(email: string) {
        if (!email) {
            return null;
        }
        const email_cf = email.toLowerCase();

        try {
            const comments = await Comment.findAll({ where: { email: email_cf } });
            return comments;
        } catch (error) {
            console.error('db konnte nicht erreicht werden:', error);
            return null;
        }
    }

}



Comment.init({
    id: {
        type: DataTypes.NUMBER,
        primaryKey: true,
        autoIncrement: true,
    },
    email: {
        type: DataTypes.STRING,
        references: {
            model: 'locations',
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
    in_reply_to: {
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
    sequelize, // We need to pass the connection instance
    modelName: 'comments', // name
    createdAt: false,
    updatedAt: false
});