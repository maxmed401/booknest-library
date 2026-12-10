import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const BookTag = sequelize.define(
  'book_tags',
  {
    BookID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
    },
    TagID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
    }
  },
  {
    indexes: [{ fields: ['TagID'] }]
  }
);
