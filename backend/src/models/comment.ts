import { DataTypes, Sequelize, Model, BuildOptions } from 'sequelize';
import { sequelize } from '../database';


// export interface CommentAttributes {
//     id: number;
//     email: string;
//     comment: string;
//     is_event: boolean;
//     event_location_id: number;
//     anonym: boolean;
//     inreplyto?: number;
//     date?: Date;
// }


export class Comment extends Model { 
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

      public async insertComment(email: string, comment: string, is_event: boolean, event_location_id: number, anonym: boolean, inreplyto: number | null): Promise<boolean> {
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
                inreplyto: inreplyto,
                date: cur_date
            });
            return true;

        } catch (error) {
            console.error('Anfrage an die DB fehlgeschlagen:', error);
            return false;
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
    sequelize, // We need to pass the connection instance
    modelName: 'comments', // name
    createdAt: false,
    updatedAt: false
});