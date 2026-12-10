import { Op } from 'sequelize';
import bcrypt from 'bcryptjs';
import {
  Branch,
  Genre,
  Tag,
  Book,
  BookTag,
  User,
  Loan,
  Fine,
  Review
} from '../models/index.js';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Адміністратор' },
  { value: 'librarian', label: 'Бібліотекар філії' },
  { value: 'reader', label: 'Читач' }
];

const BOOK_STATUS_OPTIONS = [
  { value: 'available', label: 'Доступна' },
  { value: 'maintenance', label: 'На реставрації' },
  { value: 'hidden', label: 'Прихована' }
];

const LOAN_STATUS_OPTIONS = [
  { value: 'pending', label: 'Очікує видачі' },
  { value: 'confirmed', label: 'Видано' },
  { value: 'cancelled', label: 'Скасовано' },
  { value: 'completed', label: 'Повернено' }
];

const FINE_METHOD_OPTIONS = [
  { value: 'card', label: 'Картка' },
  { value: 'cash', label: 'Готівка' },
  { value: 'invoice', label: 'Рахунок' }
];

const FINE_STATUS_OPTIONS = [
  { value: 'pending', label: 'Не сплачено' },
  { value: 'paid', label: 'Сплачено' },
  { value: 'refunded', label: 'Скасовано' }
];

const RATING_OPTIONS = [1, 2, 3, 4, 5].map((value) => ({
  value: String(value),
  label: `${value} — ${'★'.repeat(value)}${'☆'.repeat(5 - value)}`
}));

async function isDuplicate(model, field, value, idField, id, extra = {}) {
  if (value === null || value === undefined || value === '') return false;
  const where = { ...extra, [field]: { [Op.like]: String(value) } };
  if (id) where[idField] = { [Op.ne]: id };
  return Boolean(await model.findOne({ where }));
}

export const resources = {
  branches: {
    roles: ['admin'],
    key: 'branches',
    model: Branch,
    idField: 'BranchID',
    labelField: 'Name',
    title: 'Філії',
    singular: 'філію',
    description: 'Філії бібліотеки, адреси та контакти',
    icon: '◆',
    order: [['BranchID', 'ASC']],
    listColumns: [
      { field: 'BranchID', label: 'ID', type: 'id' },
      { field: 'Name', label: 'Назва' },
      { field: 'City', label: 'Місто' },
      { field: 'Address', label: 'Адреса' },
      { field: 'Phone', label: 'Телефон' },
      { field: 'IsActive', label: 'Активна', type: 'boolean' }
    ],
    fields: [
      { name: 'Name', label: 'Назва філії', type: 'text', rules: ['required', 'len:3,150'] },
      { name: 'City', label: 'Місто', type: 'text', rules: ['required', 'len:2,100'] },
      { name: 'Address', label: 'Адреса', type: 'text', rules: ['required', 'len:5,255'] },
      { name: 'Phone', label: 'Телефон', type: 'text', rules: ['phone'], help: 'Формат: +380441234567' },
      { name: 'Description', label: 'Опис', type: 'textarea', rules: ['len:0,1000'], full: true },
      { name: 'IsActive', label: 'Філія активна', type: 'checkbox', help: 'Неактивні філії не показуються читачам' }
    ],
    defaults: { IsActive: true },
    async beforeDelete(instance) {
      const count = await Book.count({ where: { BranchID: instance.BranchID } });
      if (count > 0) {
        return `Неможливо видалити філію: до неї прив’язано книг — ${count}.`;
      }
      return null;
    }
  },

  'genres': {
    roles: ['admin'],
    key: 'genres',
    model: Genre,
    idField: 'GenreID',
    labelField: 'GenreName',
    title: 'Жанри',
    singular: 'жанр',
    description: 'Класифікація книг',
    icon: '▣',
    order: [['GenreID', 'ASC']],
    listColumns: [
      { field: 'GenreID', label: 'ID', type: 'id' },
      { field: 'GenreName', label: 'Назва' },
      { field: 'Description', label: 'Опис' }
    ],
    fields: [
      { name: 'GenreName', label: 'Назва жанру', type: 'text', rules: ['required', 'len:2,100'] },
      { name: 'Description', label: 'Опис', type: 'textarea', rules: ['len:0,255'], full: true }
    ],
    async validate(values, { id }) {
      const errors = {};
      if (await isDuplicate(Genre, 'GenreName', values.GenreName, 'GenreID', id)) {
        errors.GenreName = 'Жанр з такою назвою вже існує';
      }
      return errors;
    },
    async beforeDelete(instance) {
      const count = await Book.count({ where: { GenreID: instance.GenreID } });
      if (count > 0) {
        return `Неможливо видалити жанр: він використовується у ${count} книгах.`;
      }
      return null;
    }
  },

  tags: {
    roles: ['admin'],
    key: 'tags',
    model: Tag,
    idField: 'TagID',
    labelField: 'TagName',
    title: 'Теги',
    singular: 'тег',
    description: 'Категорії та формати видань',
    icon: '✦',
    order: [['TagID', 'ASC']],
    listColumns: [
      { field: 'TagID', label: 'ID', type: 'id' },
      { field: 'TagName', label: 'Назва' },
      { field: 'Description', label: 'Опис' }
    ],
    fields: [
      { name: 'TagName', label: 'Назва тега', type: 'text', rules: ['required', 'len:2,100'] },
      { name: 'Description', label: 'Опис', type: 'textarea', rules: ['len:0,255'], full: true }
    ],
    async validate(values, { id }) {
      const errors = {};
      if (await isDuplicate(Tag, 'TagName', values.TagName, 'TagID', id)) {
        errors.TagName = 'Такий тег уже є в довіднику';
      }
      return errors;
    },
    async beforeDelete(instance) {
      const count = await BookTag.count({ where: { TagID: instance.TagID } });
      if (count > 0) {
        return `Неможливо видалити тег: він призначений ${count} книгам.`;
      }
      return null;
    }
  },

  books: {
    key: 'books',
    model: Book,
    idField: 'BookID',
    labelField: 'Title',
    title: 'Книги',
    singular: 'книгу',
    description: 'Книги, доступні для видачі',
    icon: '▤',
    order: [['BookID', 'ASC']],
    listColumns: [
      { field: 'BookID', label: 'ID', type: 'id' },
      { field: 'Title', label: 'Назва' },
      { field: 'BranchID', label: 'Філія', ref: 'branches' },
      { field: 'GenreID', label: 'Жанр', ref: 'genres' },
      { field: 'Copies', label: 'Прим.', type: 'number' },
      { field: 'PricePerDay', label: 'Ціна/день', type: 'money' },
      { field: 'Status', label: 'Статус', type: 'status' }
    ],
    fields: [
      { name: 'Title', label: 'Назва книги', type: 'text', rules: ['required', 'len:3,150'] },
      {
        name: 'BranchID',
        label: 'Філія',
        type: 'select',
        rules: ['required', 'int'],
        options: async ({ user } = {}) => {
          const where = user && user.Role === 'librarian' ? { BranchID: user.BranchID } : {};
          const items = await Branch.findAll({ where, order: [['Name', 'ASC']] });
          return items.map((item) => ({ value: String(item.BranchID), label: `${item.Name} (${item.City})` }));
        }
      },
      {
        name: 'GenreID',
        label: 'Жанр',
        type: 'select',
        rules: ['required', 'int'],
        options: async () => {
          const items = await Genre.findAll({ order: [['GenreName', 'ASC']] });
          return items.map((item) => ({ value: String(item.GenreID), label: item.GenreName }));
        }
      },
      { name: 'Copies', label: 'Кількість примірників', type: 'number', rules: ['required', 'int', 'min:1', 'max:100'] },
      { name: 'PricePerDay', label: 'Ціна за день, грн', type: 'number', rules: ['required', 'num', 'min:0', 'max:100000'] },
      {
        name: 'Status',
        label: 'Статус',
        type: 'select',
        rules: ['required', 'in:available|maintenance|hidden'],
        options: BOOK_STATUS_OPTIONS
      },
      { name: 'Shelf', label: 'Полиця', type: 'text', rules: ['len:1,20'], help: 'Наприклад, A-3' },
      { name: 'Annotation', label: 'Анотація', type: 'textarea', rules: ['len:0,2000'], full: true },
      {
        name: 'TagIDs',
        label: 'Теги',
        type: 'multiselect',
        full: true,
        help: 'Позначте формати та категорії видання',
        options: async () => {
          const items = await Tag.findAll({ order: [['TagName', 'ASC']] });
          return items.map((item) => ({ value: String(item.TagID), label: item.TagName }));
        }
      }
    ],
    defaults: { Status: 'available', Copies: 5, PricePerDay: 12 },
    async defaultsFor(user) {
      return user && user.Role === 'librarian' ? { BranchID: user.BranchID } : {};
    },
    async prepareForUser(values, user) {
      if (user && user.Role === 'librarian') {
        values.BranchID = user.BranchID;
      }
    },
    async scopeWhere(user) {
      return user && user.Role === 'librarian' ? { BranchID: user.BranchID } : {};
    },
    async canManage(user, instance) {
      return user.Role === 'admin' || Number(instance.BranchID) === Number(user.BranchID);
    },
    async beforeDelete(instance) {
      const count = await Loan.count({ where: { BookID: instance.BookID } });
      if (count > 0) {
        return `Неможливо видалити книгу: для неї є ${count} видач.`;
      }
      return null;
    },
    async validate(values, { id }) {
      const errors = {};
      if (values.BranchID && !(await Branch.findByPk(values.BranchID))) {
        errors.BranchID = 'Обраної філії не існує';
      }
      if (values.GenreID && !(await Genre.findByPk(values.GenreID))) {
        errors.GenreID = 'Обраного жанру не існує';
      }
      if (await isDuplicate(Book, 'Title', values.Title, 'BookID', id, { BranchID: values.BranchID })) {
        errors.Title = 'У цій філії вже є книга із такою назвою';
      }
      return errors;
    },
    async loadExtra(instance) {
      const tags = await instance.getTags();
      return { TagIDs: tags.map((item) => item.TagID) };
    },
    async afterSave(instance, values) {
      await instance.setTags(values.TagIDs || []);
    }
  },

  users: {
    roles: ['admin'],
    key: 'users',
    model: User,
    idField: 'UserID',
    labelField: 'FullName',
    title: 'Користувачі',
    singular: 'користувача',
    description: 'Облікові записи, ролі та доступи',
    icon: '●',
    order: [['UserID', 'ASC']],
    listColumns: [
      { field: 'UserID', label: 'ID', type: 'id' },
      { field: 'FullName', label: 'ПІБ' },
      { field: 'Email', label: 'Email' },
      { field: 'Role', label: 'Роль', type: 'role' },
      { field: 'BranchID', label: 'Філія', ref: 'branches' },
      { field: 'Phone', label: 'Телефон' }
    ],
    fields: [
      { name: 'FullName', label: 'ПІБ', type: 'text', rules: ['required', 'len:5,255'] },
      { name: 'Email', label: 'Email', type: 'email', rules: ['required', 'email'] },
      { name: 'Password', label: 'Пароль', type: 'password', help: 'Мінімум 8 символів; під час редагування залиште порожнім, щоб не змінювати', redisplay: false },
      { name: 'Role', label: 'Роль', type: 'select', rules: ['required', 'in:admin|librarian|reader'], options: ROLE_OPTIONS },
      {
        name: 'BranchID',
        label: 'Філія бібліотекаря',
        type: 'select',
        help: 'Обов’язково для ролі «Бібліотекар»',
        options: async () => {
          const items = await Branch.findAll({ order: [['Name', 'ASC']] });
          return [{ value: '', label: '— не призначено —' }, ...items.map((item) => ({ value: String(item.BranchID), label: item.Name }))];
        }
      },
      { name: 'Phone', label: 'Телефон', type: 'text', rules: ['phone'] }
    ],
    defaults: { Role: 'reader' },
    async validate(values, { id }) {
      const errors = {};
      if (await isDuplicate(User, 'Email', values.Email, 'UserID', id)) {
        errors.Email = 'Користувач із такою поштою вже зареєстрований';
      }
      if (values.Role === 'librarian' && !values.BranchID) {
        errors.BranchID = 'Для бібліотекаря потрібно вказати філію';
      }
      if (!id && !values.Password) {
        errors.Password = 'Пароль є обов’язковим для нового користувача';
      }
      if (values.Password && String(values.Password).length < 8) {
        errors.Password = 'Пароль має містити щонайменше 8 символів';
      }
      return errors;
    },
    async beforeSave(modelValues, values) {
      if (values.Password) {
        modelValues.PasswordHash = await bcrypt.hash(values.Password, 10);
      }
      if (values.Role !== 'librarian') {
        modelValues.BranchID = null;
      }
      return modelValues;
    },
    async beforeDelete(instance, user) {
      if (instance.UserID === user.UserID) {
        return 'Не можна видалити власний обліковий запис.';
      }
      const count = await Loan.count({ where: { UserID: instance.UserID } });
      if (count > 0) {
        return `Неможливо видалити користувача: у нього є ${count} видач.`;
      }
      return null;
    }
  },

  loans: {
    key: 'loans',
    model: Loan,
    idField: 'LoanID',
    labelField: 'LoanID',
    title: 'Видачі',
    singular: 'видачу',
    description: 'Видачі книг читачам',
    icon: '▦',
    order: [['LoanDate', 'DESC']],
    listColumns: [
      { field: 'LoanID', label: '№', type: 'id' },
      { field: 'UserID', label: 'Читач', ref: 'users' },
      { field: 'BookID', label: 'Книга', ref: 'books' },
      { field: 'LoanDate', label: 'Дата видачі', type: 'datetime' },
      { field: 'DueDate', label: 'Дата повернення', type: 'datetime' },
      { field: 'Status', label: 'Статус', type: 'status' },
      { field: 'RentalFee', label: 'Вартість', type: 'money' }
    ],
    fields: [
      {
        name: 'UserID',
        label: 'Читач',
        type: 'select',
        rules: ['required', 'int'],
        options: async () => {
          const items = await User.findAll({ order: [['FullName', 'ASC']] });
          return items.map((item) => ({ value: String(item.UserID), label: `${item.FullName} (${item.Email})` }));
        }
      },
      {
        name: 'BookID',
        label: 'Книга',
        type: 'select',
        rules: ['required', 'int'],
        options: async ({ user } = {}) => {
          const where = user && user.Role === 'librarian' ? { BranchID: user.BranchID } : {};
          const items = await Book.findAll({
            where,
            include: [{ model: Branch, as: 'Branch' }],
            order: [['Title', 'ASC']]
          });
          return items.map((item) => ({
            value: String(item.BookID),
            label: `${item.Title} — ${item.Branch ? item.Branch.Name : 'без філії'}`
          }));
        }
      },
      { name: 'LoanDate', label: 'Дата видачі', type: 'datetime-local', rules: ['required', 'date'] },
      { name: 'DueDate', label: 'Дата повернення', type: 'datetime-local', rules: ['required', 'date'] },
      {
        name: 'Status',
        label: 'Статус',
        type: 'select',
        rules: ['required', 'in:pending|confirmed|cancelled|completed'],
        options: LOAN_STATUS_OPTIONS
      },
      { name: 'Comment', label: 'Коментар', type: 'textarea', rules: ['len:0,1000'], full: true }
    ],
    defaults: { Status: 'pending' },
    async scopeWhere(user) {
      if (!user || user.Role !== 'librarian') return {};
      const books = await Book.findAll({
        where: { BranchID: user.BranchID },
        attributes: ['BookID']
      });
      return { BookID: { [Op.in]: books.map((item) => item.BookID) } };
    },
    async canManage(user, instance) {
      if (user.Role === 'admin') return true;
      const book = await Book.findByPk(instance.BookID);
      return Boolean(book) && Number(book.BranchID) === Number(user.BranchID);
    },
    async validate(values, { id, user }) {
      const errors = {};

      if (values.LoanDate && values.DueDate) {
        const start = new Date(values.LoanDate);
        const end = new Date(values.DueDate);
        if (end <= start) {
          errors.DueDate = 'Дата повернення має бути пізніше дати видачі';
        } else {
          const book = await Book.findByPk(values.BookID);
          if (!book) {
            errors.BookID = 'Обраної книги не існує';
          } else if (user && user.Role === 'librarian' && Number(book.BranchID) !== Number(user.BranchID)) {
            errors.BookID = 'Бібліотекар може видавати лише книги своєї філії';
          } else {
            const conflict = await Loan.findOne({
              where: {
                BookID: values.BookID,
                ...(id ? { LoanID: { [Op.ne]: id } } : {}),
                Status: { [Op.in]: ['pending', 'confirmed'] },
                LoanDate: { [Op.lt]: end },
                DueDate: { [Op.gt]: start }
              }
            });
            if (conflict) {
              errors.LoanDate = 'Ця книга вже видана на обраний період';
            }
          }
        }
      }

      if (values.UserID && !(await User.findByPk(values.UserID))) {
        errors.UserID = 'Обраного користувача не існує';
      }

      return errors;
    },
    async beforeSave(modelValues, values) {
      if (modelValues.BookID && modelValues.LoanDate && modelValues.DueDate) {
        const book = await Book.findByPk(modelValues.BookID);
        const days = (new Date(modelValues.DueDate) - new Date(modelValues.LoanDate)) / 86400000;
        if (book && days > 0) {
          modelValues.RentalFee = Math.round(days * Number(book.PricePerDay) * 100) / 100;
        }
      }
      return modelValues;
    }
  },

  fines: {
    roles: ['admin'],
    key: 'fines',
    model: Fine,
    idField: 'FineID',
    labelField: 'FineID',
    title: 'Штрафи',
    singular: 'штраф',
    description: 'Штрафи за прострочення та пошкодження книг',
    icon: '₴',
    order: [['FineID', 'ASC']],
    listColumns: [
      { field: 'FineID', label: 'ID', type: 'id' },
      { field: 'LoanID', label: 'Видача', ref: 'loans', prefix: '#' },
      { field: 'Amount', label: 'Сума', type: 'money' },
      { field: 'Method', label: 'Спосіб', type: 'status' },
      { field: 'Status', label: 'Статус', type: 'status' },
      { field: 'PaidAt', label: 'Сплачено', type: 'datetime' }
    ],
    fields: [
      {
        name: 'LoanID',
        label: 'Видача',
        type: 'select',
        rules: ['required', 'int'],
        options: async () => {
          const items = await Loan.findAll({
            include: [
              { model: User, as: 'User' },
              { model: Book, as: 'Book' }
            ],
            order: [['LoanDate', 'DESC']]
          });
          return items.map((item) => ({
            value: String(item.LoanID),
            label: `#${item.LoanID} — ${item.User ? item.User.FullName : '—'}, ${item.Book ? item.Book.Title : '—'}`
          }));
        }
      },
      { name: 'Amount', label: 'Сума, грн', type: 'number', rules: ['required', 'num', 'min:0.01', 'max:1000000'] },
      { name: 'Method', label: 'Спосіб сплати', type: 'select', rules: ['required', 'in:card|cash|invoice'], options: FINE_METHOD_OPTIONS },
      { name: 'Status', label: 'Статус', type: 'select', rules: ['required', 'in:pending|paid|refunded'], options: FINE_STATUS_OPTIONS },
      { name: 'PaidAt', label: 'Дата сплати', type: 'datetime-local', help: 'Заповнюється автоматично для сплачених штрафів' }
    ],
    defaults: { Method: 'card', Status: 'pending' },
    async validate(values, { id }) {
      const errors = {};
      if (values.LoanID && !(await Loan.findByPk(values.LoanID))) {
        errors.LoanID = 'Обраної видачі не існує';
      }
      if (values.LoanID) {
        const existing = await Fine.findOne({
          where: { LoanID: values.LoanID, ...(id ? { FineID: { [Op.ne]: id } } : {}) }
        });
        if (existing) {
          errors.LoanID = 'Для цієї видачі вже створено штраф';
        }
      }
      if (values.Status === 'paid' && !values.PaidAt) {
        // значення буде встановлене у beforeSave
      }
      return errors;
    },
    async beforeSave(modelValues, values) {
      if (modelValues.Status === 'paid' && !modelValues.PaidAt) {
        modelValues.PaidAt = new Date();
      }
      if (modelValues.Status !== 'paid' && !values.PaidAt) {
        modelValues.PaidAt = null;
      }
      return modelValues;
    }
  },

  reviews: {
    roles: ['admin'],
    key: 'reviews',
    model: Review,
    idField: 'ReviewID',
    labelField: 'ReviewID',
    title: 'Рецензії',
    singular: 'рецензію',
    description: 'Оцінки та коментарі читачів',
    icon: '★',
    order: [['CreatedAt', 'DESC']],
    listColumns: [
      { field: 'ReviewID', label: 'ID', type: 'id' },
      { field: 'UserID', label: 'Автор', ref: 'users' },
      { field: 'BookID', label: 'Книга', ref: 'books' },
      { field: 'Rating', label: 'Оцінка', type: 'rating' },
      { field: 'Comment', label: 'Коментар' },
      { field: 'CreatedAt', label: 'Створено', type: 'date' }
    ],
    fields: [
      {
        name: 'UserID',
        label: 'Автор',
        type: 'select',
        rules: ['required', 'int'],
        options: async () => {
          const items = await User.findAll({ order: [['FullName', 'ASC']] });
          return items.map((item) => ({ value: String(item.UserID), label: `${item.FullName} (${item.Email})` }));
        }
      },
      {
        name: 'BookID',
        label: 'Книга',
        type: 'select',
        rules: ['required', 'int'],
        options: async () => {
          const items = await Book.findAll({ order: [['Title', 'ASC']] });
          return items.map((item) => ({ value: String(item.BookID), label: item.Title }));
        }
      },
      {
        name: 'Rating',
        label: 'Оцінка',
        type: 'select',
        rules: ['required', 'int', 'min:1', 'max:5'],
        options: RATING_OPTIONS
      },
      { name: 'Comment', label: 'Коментар', type: 'textarea', rules: ['len:0,1000'], full: true }
    ],
    defaults: { Rating: '5' },
    async validate(values, { id }) {
      const errors = {};
      const existing = await Review.findOne({
        where: {
          UserID: values.UserID,
          BookID: values.BookID,
          ...(id ? { ReviewID: { [Op.ne]: id } } : {})
        }
      });
      if (existing) {
        errors.BookID = 'Цей користувач уже залишив рецензію про цю книгу';
      }
      return errors;
    }
  }
};

export const resourceList = Object.values(resources);

export function getResource(key) {
  return resources[key] || null;
}
