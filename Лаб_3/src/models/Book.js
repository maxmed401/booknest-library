import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Book = sequelize.define(
  'books',
  {
    BookID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    BranchID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    GenreID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    Title: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: { len: [3, 150] }
    },
    Copies: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 100 }
    },
    PricePerDay: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0 }
    },
    Status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'available',
      validate: { isIn: [['available', 'maintenance', 'hidden']] }
    },
    Annotation: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    CreatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    indexes: [{ fields: ['BranchID'] }, { fields: ['GenreID'] }]
  }
);
