/**
 * Hier wollen wir später alle Datenbank-Requests abhandeln
 */

import { DataTypes, Sequelize } from 'sequelize';
import { Request, Response } from 'express';

export class MyDatabase{
    sequelize: Sequelize;
    Event;
    Location;

    constructor() {
        this.sequelize = new Sequelize('postgres://admin:CHOOSE_A_PASSWORD@localhost:5432/postgres');

        this.Event = this.sequelize.define('events', {
            // Model attributes are defined here
            title: {
            type: DataTypes.STRING,
            allowNull: false
            },
            start_date: {
            type: DataTypes.DATEONLY,
            allowNull: false
            },
            picture: {
            type: DataTypes.STRING,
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
        
        this.Location = this.sequelize.define('locations', {
            // Model attributes are defined here
            name: {
            type: DataTypes.STRING,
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

        this.initDb();
    }

    public getLocations = async(req: Request, res: Response) => {
        try{
            const locations = await this.Location.findAll();
            console.log('All locations:', JSON.stringify(locations, null, 2));
            res.send(locations);
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }
    };
    
    //   app.get('/api/events', async (req, res) => {
    //     res.json(await Event.findAll());
    //   });
    
    
    private initDb = async () => {
        // Bitte Doku durchlesen: https://sequelize.org/docs/v6/
        try {
            await this.sequelize.authenticate();
            console.log('Connection has been established successfully.');
            console.log((await this.Event.findAll()).length);
            console.log((await this.Location.findAll()).length);
    
        } catch (error) {
            console.error('Unable to connect to the database:', error);
        }
    };
}

/* --------------------- Hier endet db --------------------------------------------- */

