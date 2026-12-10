import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

export const Loan = sequelize.define(
  'loans',
  {
    LoanID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    UserID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    BookID: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    LoanDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    DueDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    Status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'pending',
      validate: { isIn: [['pending', 'confirmed', 'cancelled', 'completed']] }
    },
    RentalFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 }
    },
    Comment: {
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
    indexes: [{ fields: ['UserID'] }, { fields: ['BookID'] }, { fields: ['LoanDate'] }]
  }
);
