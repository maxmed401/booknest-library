-- Бібліотека — каталог книг (тема з таблиці)
-- MySQL/MariaDB, структура для drawSQL
-- Кулинич Дмитро Андрійович, КН-2528Б
-- Головна таблиця: books; M:N: book_authors, book_genres

CREATE TABLE authors (
  AuthorID   INT AUTO_INCREMENT PRIMARY KEY,
  FullName   VARCHAR(150) NOT NULL,
  Country    VARCHAR(80),
  BirthYear  SMALLINT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE genres (
  GenreID     INT AUTO_INCREMENT PRIMARY KEY,
  Name        VARCHAR(80) NOT NULL UNIQUE,
  Description VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categories (
  CategoryID INT AUTO_INCREMENT PRIMARY KEY,
  Name       VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE publishers (
  PublisherID INT AUTO_INCREMENT PRIMARY KEY,
  Name        VARCHAR(150) NOT NULL,
  City        VARCHAR(80),
  Address     VARCHAR(200)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE books (
  BookID      INT AUTO_INCREMENT PRIMARY KEY,
  Title       VARCHAR(200) NOT NULL,
  PublisherID INT,
  CategoryID  INT,
  Year        SMALLINT,
  ISBN        VARCHAR(20) UNIQUE,
  Pages       INT,
  Price       DECIMAL(10,2),
  Description TEXT,
  CONSTRAINT fk_books_publisher FOREIGN KEY (PublisherID) REFERENCES publishers (PublisherID),
  CONSTRAINT fk_books_category  FOREIGN KEY (CategoryID)  REFERENCES categories (CategoryID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE book_authors (
  BookID   INT NOT NULL,
  AuthorID INT NOT NULL,
  PRIMARY KEY (BookID, AuthorID),
  CONSTRAINT fk_ba_book   FOREIGN KEY (BookID)   REFERENCES books (BookID)   ON DELETE CASCADE,
  CONSTRAINT fk_ba_author FOREIGN KEY (AuthorID) REFERENCES authors (AuthorID) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE book_genres (
  BookID  INT NOT NULL,
  GenreID INT NOT NULL,
  PRIMARY KEY (BookID, GenreID),
  CONSTRAINT fk_bg_book  FOREIGN KEY (BookID)  REFERENCES books (BookID)  ON DELETE CASCADE,
  CONSTRAINT fk_bg_genre FOREIGN KEY (GenreID) REFERENCES genres (GenreID) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE users (
  UserID       INT AUTO_INCREMENT PRIMARY KEY,
  Login        VARCHAR(50) NOT NULL UNIQUE,
  PasswordHash VARCHAR(255) NOT NULL,
  Role         ENUM('admin','librarian','reader') NOT NULL DEFAULT 'reader',
  CreatedAt    DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
