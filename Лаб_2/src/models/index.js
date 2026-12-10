import { sequelize } from '../config/database.js';
import { Branch } from './Branch.js';
import { Genre } from './Genre.js';
import { Tag } from './Tag.js';
import { Book } from './Book.js';
import { BookTag } from './BookTag.js';
import { User } from './User.js';
import { Loan } from './Loan.js';
import { Fine } from './Fine.js';
import { Review } from './Review.js';

/* Філії та книги */
Branch.hasMany(Book, { foreignKey: 'BranchID', as: 'Books' });
Book.belongsTo(Branch, { foreignKey: 'BranchID', as: 'Branch' });

Genre.hasMany(Book, { foreignKey: 'GenreID', as: 'Books' });
Book.belongsTo(Genre, { foreignKey: 'GenreID', as: 'Genre' });

/* Теги книги (багато-до-багатьох) */
Book.belongsToMany(Tag, {
  through: BookTag,
  foreignKey: 'BookID',
  otherKey: 'TagID',
  as: 'Tags'
});
Tag.belongsToMany(Book, {
  through: BookTag,
  foreignKey: 'TagID',
  otherKey: 'BookID',
  as: 'Books'
});

/* Бібліотекар закріплений за філією */
Branch.hasMany(User, { foreignKey: 'BranchID', as: 'Librarians' });
User.belongsTo(Branch, { foreignKey: 'BranchID', as: 'LibrarianBranch' });

/* Видачі */
User.hasMany(Loan, { foreignKey: 'UserID', as: 'Loans' });
Loan.belongsTo(User, { foreignKey: 'UserID', as: 'User' });

Book.hasMany(Loan, { foreignKey: 'BookID', as: 'Loans' });
Loan.belongsTo(Book, { foreignKey: 'BookID', as: 'Book' });

/* Штраф видача */
Loan.hasOne(Fine, { foreignKey: 'LoanID', as: 'Fine' });
Fine.belongsTo(Loan, { foreignKey: 'LoanID', as: 'Loan' });

/* Рецензії */
User.hasMany(Review, { foreignKey: 'UserID', as: 'Reviews' });
Review.belongsTo(User, { foreignKey: 'UserID', as: 'User' });

Book.hasMany(Review, { foreignKey: 'BookID', as: 'Reviews' });
Review.belongsTo(Book, { foreignKey: 'BookID', as: 'Book' });

export {
  sequelize,
  Branch,
  Genre,
  Tag,
  Book,
  BookTag,
  User,
  Loan,
  Fine,
  Review
};
