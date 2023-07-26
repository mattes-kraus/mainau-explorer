import { DataTypes, Model } from 'sequelize';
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
    
    /**
     * fetches all locations from the db
     * @returns List of Location
     */
    public async getLocations(): Promise<Location[]> {
        try {
            const locations = await Location.findAll();
            return locations;
        } catch (error) {
            console.error('Unable to query to the database:', error);
        }
    }

    /**
     * retrives a specific location by name as JSON
     * @param name 
     * @returns JSON
     */
    public async getLocationinfos(name: string): Promise<Location> {
        try {
            const location = await Location.findByPk(name);
            return location;
        } catch (error) {
            console.log(error);
            return null;
        }
    }

    public async getLocationinfosById(id: number): Promise<Location> {
        try {
            const location = await Location.findOne({where : {id: id}});
            return location;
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