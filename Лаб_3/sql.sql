-- ============================================================
-- BookNest — бібліотечна платформа
-- Лабораторна робота 1. Схема бази даних MySQL / MariaDB
-- Студент: Кулинич Дмитро Андрійович, група КН-2528Б
-- ============================================================

SET NAMES utf8mb4;
SET time_zone = '+02:00';

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS fines;
DROP TABLE IF EXISTS loans;
DROP TABLE IF EXISTS book_tags;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS tags;
DROP TABLE IF EXISTS genres;
DROP TABLE IF EXISTS branches;
SET FOREIGN_KEY_CHECKS = 1;

-- Довідник філій бібліотеки
CREATE TABLE branches (
    BranchID     INT AUTO_INCREMENT PRIMARY KEY,
    Name         VARCHAR(150) NOT NULL,
    City         VARCHAR(100) NOT NULL,
    Address      VARCHAR(255) NOT NULL,
    Phone        VARCHAR(20),
    Description  TEXT,
    IsActive     BOOLEAN NOT NULL DEFAULT TRUE,
    CreatedAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Довідник жанрів
CREATE TABLE genres (
    GenreID      INT AUTO_INCREMENT PRIMARY KEY,
    GenreName    VARCHAR(100) NOT NULL UNIQUE,
    Description  VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Довідник тегів (категорій) книги
CREATE TABLE tags (
    TagID        INT AUTO_INCREMENT PRIMARY KEY,
    TagName      VARCHAR(100) NOT NULL UNIQUE,
    Description  VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Книги, які можна видавати
CREATE TABLE books (
    BookID       INT AUTO_INCREMENT PRIMARY KEY,
    BranchID     INT NOT NULL,
    GenreID      INT NOT NULL,
    Title        VARCHAR(150) NOT NULL,
    Copies       INT NOT NULL CHECK (Copies BETWEEN 1 AND 100),
    PricePerDay  DECIMAL(10,2) NOT NULL CHECK (PricePerDay >= 0),
    Shelf        VARCHAR(20),
    Status       VARCHAR(20) NOT NULL DEFAULT 'available'
                 CHECK (Status IN ('available', 'maintenance', 'hidden')),
    Annotation   TEXT,
    CreatedAt    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_books_branch FOREIGN KEY (BranchID) REFERENCES branches(BranchID) ON DELETE CASCADE,
    CONSTRAINT fk_books_genre FOREIGN KEY (GenreID) REFERENCES genres(GenreID) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Користувачі системи та їхні ролі
CREATE TABLE users (
    UserID        INT AUTO_INCREMENT PRIMARY KEY,
    BranchID      INT NULL,
    FullName      VARCHAR(255) NOT NULL,
    Email         VARCHAR(150) NOT NULL UNIQUE,
    PasswordHash  VARCHAR(255) NOT NULL,
    Role          VARCHAR(20) NOT NULL DEFAULT 'reader'
                  CHECK (Role IN ('admin', 'librarian', 'reader')),
    Phone         VARCHAR(20),
    CreatedAt     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_branch FOREIGN KEY (BranchID) REFERENCES branches(BranchID) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Зв'язок багато-до-багатьох: книга — тег
CREATE TABLE book_tags (
    BookID  INT NOT NULL,
    TagID   INT NOT NULL,
    PRIMARY KEY (BookID, TagID),
    CONSTRAINT fk_book_tags_book FOREIGN KEY (BookID) REFERENCES books(BookID) ON DELETE CASCADE,
    CONSTRAINT fk_book_tags_tag FOREIGN KEY (TagID) REFERENCES tags(TagID) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Видача книг читачам
CREATE TABLE loans (
    LoanID     INT AUTO_INCREMENT PRIMARY KEY,
    UserID     INT NOT NULL,
    BookID     INT NOT NULL,
    LoanDate   DATETIME NOT NULL,
    DueDate    DATETIME NOT NULL,
    Status     VARCHAR(20) NOT NULL DEFAULT 'pending'
               CHECK (Status IN ('pending', 'confirmed', 'cancelled', 'completed')),
    RentalFee  DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (RentalFee >= 0),
    Comment    TEXT,
    CreatedAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_loans_user FOREIGN KEY (UserID) REFERENCES users(UserID) ON DELETE CASCADE,
    CONSTRAINT fk_loans_book FOREIGN KEY (BookID) REFERENCES books(BookID) ON DELETE CASCADE,
    CHECK (DueDate > LoanDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Штраф за видачу (один-до-одного)
CREATE TABLE fines (
    FineID     INT AUTO_INCREMENT PRIMARY KEY,
    LoanID     INT NOT NULL UNIQUE,
    Amount     DECIMAL(10,2) NOT NULL CHECK (Amount > 0),
    Method     VARCHAR(20) NOT NULL CHECK (Method IN ('card', 'cash', 'invoice')),
    Status     VARCHAR(20) NOT NULL DEFAULT 'pending'
               CHECK (Status IN ('pending', 'paid', 'refunded')),
    PaidAt     DATETIME,
    CreatedAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fines_loan FOREIGN KEY (LoanID) REFERENCES loans(LoanID) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Рецензії читачів про книги
CREATE TABLE reviews (
    ReviewID   INT AUTO_INCREMENT PRIMARY KEY,
    UserID     INT NOT NULL,
    BookID     INT NOT NULL,
    Rating     INT NOT NULL CHECK (Rating BETWEEN 1 AND 5),
    Comment    TEXT,
    CreatedAt  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reviews_user FOREIGN KEY (UserID) REFERENCES users(UserID) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_book FOREIGN KEY (BookID) REFERENCES books(BookID) ON DELETE CASCADE,
    UNIQUE (UserID, BookID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_books_branch ON books(BranchID);
CREATE INDEX idx_books_genre ON books(GenreID);
CREATE INDEX idx_loans_user ON loans(UserID);
CREATE INDEX idx_loans_book ON loans(BookID);
CREATE INDEX idx_loans_loan_date ON loans(LoanDate);
CREATE INDEX idx_users_role ON users(Role);
CREATE INDEX idx_branches_city ON branches(City);

-- ============================================================
-- Початкові дані
-- ============================================================

INSERT INTO branches (Name, City, Address, Phone, Description) VALUES
('Бібліотека «Поділ»', 'Київ', 'вул. Нижній Вал, 15', '+380442001501',
 'Двоповерхова філія у центрі Подолу з читальною залою та дитячим куточком.'),
('Бібліотека «Центр»', 'Львів', 'просп. Свободи, 28', '+380322001502',
 'Філія поруч із площею Ринок, орієнтована на студентів і науковців.');

INSERT INTO genres (GenreName, Description) VALUES
('Роман', 'Велика прозова форма: класична та сучасна'),
('Детектив', 'Розслідування, таємниці та логічні загадки'),
('Фантастика', 'Наукова фантастика, фентезі та антиутопія'),
('Поезія', 'Поетичні збірки та окремі твори'),
('Історична проза', 'Романи й повісті на історичному матеріалі'),
('Науково-популярне', 'Доступні видання про науку, історію та суспільство');

INSERT INTO tags (TagName, Description) VALUES
('Паперова книга', 'Фізичний примірник у фонді філії'),
('Електронна копія', 'Доступна електронна версія видання'),
('Аудіокнига', 'Аудіоверсія для прослуховування'),
('Нове надходження', 'Книга надійшла протягом останнього місяця'),
('Для дітей', 'Видання для молодших читачів'),
('Bookcrossing', 'Можна обміняти або залишити іншому читачеві');

INSERT INTO books
  (BranchID, GenreID, Title, Copies, PricePerDay, Shelf, Status, Annotation) VALUES
(1, 1, 'Тіні забутих предків', 8, 10.00, 'A-1', 'available',
 'Повість Михайла Коцюбинського про життя гуцулів, кохання Івана та Марічки.'),
(1, 1, 'Місто', 6, 12.00, 'A-2', 'available',
 'Роман Валер’яна Підмогильного про молодого письменника Степана Радченка в Києві 1920-х.'),
(1, 5, 'Собор', 4, 15.00, 'B-1', 'available',
 'Історичний роман Олеся Гончара про духовні цінності та пам’ять поколінь.'),
(1, 4, 'Маруся Чурай', 5, 12.00, 'C-1', 'available',
 'Історичний роман у віршах Ліни Костенко про легендарну співачку з Полтави.'),
(2, 3, '1984', 7, 14.00, 'D-1', 'available',
 'Антиутопія Джорджа Орвелла про тотальний контроль і ціну свободи.'),
(2, 3, 'Гаррі Поттер і філософський камінь', 10, 18.00, 'D-2', 'available',
 'Перша книга серії Дж. К. Ролінґ про юного чарівника та школу Гоґвортс.'),
(2, 6, 'Коротка історія України', 3, 20.00, 'E-1', 'hidden',
 'Науково-популярний огляд ключових подій української історії.'),
(2, 3, 'Дюна', 5, 16.00, 'D-3', 'maintenance',
 'Фантастичний роман Френка Герберта про пустельну планету Арракіс; триває заміна примірника.');

INSERT INTO book_tags (BookID, TagID) VALUES
(1, 1), (1, 4), (1, 6),
(2, 1), (2, 2), (2, 5),
(3, 1), (3, 2), (3, 4),
(4, 1), (4, 3), (4, 4),
(5, 1), (5, 2), (5, 3), (5, 4),
(6, 1), (6, 4), (6, 5),
(7, 1), (7, 2), (7, 5),
(8, 1), (8, 2), (8, 3), (8, 6);

-- Паролі: admin123, librarian123, reader123 (bcrypt, 10 раундів)
INSERT INTO users (BranchID, FullName, Email, PasswordHash, Role, Phone) VALUES
(NULL, 'Адміністратор BookNest', 'admin@booknest.ua',
 '$2b$10$vq/SpIm0sdx/9AGKQ0zh7.HngOOCtkZ.0V9bSeHltHzGfSFlLw62u', 'admin', '+380671110001'),
(1, 'Ковальчук Олена Ігорівна', 'librarian@booknest.ua',
 '$2b$10$DHFyYbisFuJSemA/Rzf0dOIpsuKoeUNfLmiCR0lxCziu1s4wJYeAm', 'librarian', '+380671110002'),
(2, 'Гриценко Ігор Васильович', 'librarian2@booknest.ua',
 '$2b$10$DHFyYbisFuJSemA/Rzf0dOIpsuKoeUNfLmiCR0lxCziu1s4wJYeAm', 'librarian', '+380671110003'),
(NULL, 'Кулинич Дмитро Андрійович', 'reader@booknest.ua',
 '$2b$10$REYoPo.7/zThbc6JsaWiT.gXcQWY9rrSz5Y6E3dCmJUINhPkF7a3q', 'reader', '+380671110004'),
(NULL, 'Бондар Соломія Олегівна', 'solomiia@example.com',
 '$2b$10$REYoPo.7/zThbc6JsaWiT.gXcQWY9rrSz5Y6E3dCmJUINhPkF7a3q', 'reader', '+380671110005');

INSERT INTO loans
  (UserID, BookID, LoanDate, DueDate, Status, RentalFee, Comment) VALUES
(4, 2, '2026-12-05 10:00:00', '2026-12-08 10:00:00', 'confirmed', 36.00, 'Для підготовки до семінару'),
(4, 1, '2026-12-06 09:00:00', '2026-12-09 09:00:00', 'pending', 30.00, 'Читання вдома'),
(5, 6, '2026-12-05 14:00:00', '2026-12-12 14:00:00', 'confirmed', 126.00, 'Для дитини'),
(4, 4, '2026-12-12 10:00:00', '2026-12-19 10:00:00', 'confirmed', 84.00, 'Поезія для навчального проєкту'),
(5, 5, '2026-12-08 09:00:00', '2026-12-11 09:00:00', 'cancelled', 42.00, 'Плани змінилися'),
(4, 2, '2026-11-20 10:00:00', '2026-11-23 10:00:00', 'completed', 36.00, 'Книжковий клуб'),
(5, 1, '2026-11-25 12:00:00', '2026-11-29 12:00:00', 'completed', 40.00, 'Підготовка презентації');

INSERT INTO fines (LoanID, Amount, Method, Status, PaidAt) VALUES
(1, 30.00, 'card', 'paid', '2026-12-08 09:15:00'),
(3, 18.00, 'card', 'paid', '2026-12-12 10:40:00'),
(4, 84.00, 'invoice', 'pending', NULL),
(6, 15.00, 'card', 'paid', '2026-11-23 11:05:00'),
(7, 20.00, 'cash', 'paid', '2026-11-29 15:10:00');

INSERT INTO reviews (UserID, BookID, Rating, Comment) VALUES
(4, 2, 5, 'Чудове видання з ґрунтовною передмовою. Рекомендую для курсу української літератури.'),
(5, 6, 4, 'Дитині сподобалося, але чекали книгу кілька днів. Загалом усе добре.'),
(4, 1, 5, 'Класика, яку варто перечитувати. У філії є кілька примірників.');
