import { DataTypes, Sequelize, Model, Op } from 'sequelize';
import { sequelize } from '../database';


export interface VoucherAttributes {
    id: number;
    code: string;
    flat_amount?: number;
    percentage_amount?: number;
    uses?: number;
}

export class Voucher extends Model {
    /**
     * fetches a voucher as JSON if it exists
     * @param code 
     * @returns JOSON | null
     */
    public async getVoucher(code: string): Promise<JSON | null> {
        try {
            const voucher = await Voucher.findOne({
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

    /**
     * removes a use from a voucher, if the voucher has limited uses
     * @param code 
     * @returns true, if successful
     */
    public async useVoucher(code: string): Promise<boolean> {
        try {
            const voucher = await Voucher.findOne({
                where: { code: { [Op.iLike]: code } }
            });
            
            if (!voucher) {
                return false;
            }

            if (voucher.get().uses === 0) {
                return false; // uses already 0
            }

            if (voucher.get().uses !== null) {
                await Voucher.update({ uses: voucher.get().uses - 1 }, { where: { id: voucher.get().id } });
            }

            return true;
        } catch (error) {
            console.log(error);
            return false;
        }
    }
}

Voucher.init({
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
    sequelize,
    tableName: 'vouchers',
    modelName: 'vouchers',
    createdAt: false,
    updatedAt: false,
});