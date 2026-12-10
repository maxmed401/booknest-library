import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Tag = sequelize.define(
  'tags',
  {
    TagID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    TagName: {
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
