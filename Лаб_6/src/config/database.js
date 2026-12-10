import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const common = {
  dialect: 'mysql',
  logging: false,
  timezone: '+02:00',
  define: {
    timestamps: false,
    freezeTableName: true,
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci'
  }
};

export const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, common)
  : new Sequelize(
      process.env.DB_NAME || 'library',
      process.env.DB_USER || 'root',
      process.env.DB_PASSWORD || '',
      {
        ...common,
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT) || 3306
      }
    );
