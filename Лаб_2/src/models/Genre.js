import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Genre = sequelize.define(
  'genres',
  {
    GenreID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    GenreName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: { len: [2, 100] }
    },
    Description: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }
);
