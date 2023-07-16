import { DataTypes, Sequelize, Model, BuildOptions } from 'sequelize';
import { sequelize } from '../database';


export interface LocationAttributes {
    id: number;
    name: string;
    picture: string;
    coordinates_lat: number;
    coordinates_lng: number;
    description: string;
    description_html: string;
}


export class Location extends Model {
    // functions
    public async getLocations() {
        try {
            const locations = await Location.findAll();
            return locations;
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }
    }

    public async getLocationinfos(name: string): Promise<JSON> {
        try {
            const location = await Location.findByPk(name);
            return location.toJSON();
        } catch (error) {
            console.log(error);
            return null;
        }
    }
}

Location.init({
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
    sequelize,
    modelName: 'locations',
    createdAt: false,
    updatedAt: false,
});