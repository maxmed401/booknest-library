-- BookNest — структура БД для drawSQL (MySQL/MariaDB)
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE `book_tags` (
  `BookID` int(11) NOT NULL,
  `TagID` int(11) NOT NULL,
  PRIMARY KEY (`BookID`,`TagID`),
  KEY `fk_book_tags_tag` (`TagID`),
  CONSTRAINT `fk_book_tags_book` FOREIGN KEY (`BookID`) REFERENCES `books` (`BookID`) ON DELETE CASCADE,
  CONSTRAINT `fk_book_tags_tag` FOREIGN KEY (`TagID`) REFERENCES `tags` (`TagID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `books` (
  `BookID` int(11) NOT NULL AUTO_INCREMENT,
  `BranchID` int(11) NOT NULL,
  `GenreID` int(11) NOT NULL,
  `Title` varchar(150) NOT NULL,
  `Copies` int(11) NOT NULL CHECK (`Copies` between 1 and 100),
  `PricePerDay` decimal(10,2) NOT NULL CHECK (`PricePerDay` >= 0),
  `Shelf` varchar(20) DEFAULT NULL,
  `Status` varchar(20) NOT NULL DEFAULT 'available' CHECK (`Status` in ('available','maintenance','hidden')),
  `Annotation` text DEFAULT NULL,
  `CreatedAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`BookID`),
  KEY `idx_books_branch` (`BranchID`),
  KEY `idx_books_genre` (`GenreID`),
  CONSTRAINT `fk_books_branch` FOREIGN KEY (`BranchID`) REFERENCES `branches` (`BranchID`) ON DELETE CASCADE,
  CONSTRAINT `fk_books_genre` FOREIGN KEY (`GenreID`) REFERENCES `genres` (`GenreID`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `branches` (
  `BranchID` int(11) NOT NULL AUTO_INCREMENT,
  `Name` varchar(150) NOT NULL,
  `City` varchar(100) NOT NULL,
  `Address` varchar(255) NOT NULL,
  `Phone` varchar(20) DEFAULT NULL,
  `Description` text DEFAULT NULL,
  `IsActive` tinyint(1) NOT NULL DEFAULT 1,
  `CreatedAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`BranchID`),
  KEY `idx_branches_city` (`City`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `fines` (
  `FineID` int(11) NOT NULL AUTO_INCREMENT,
  `LoanID` int(11) NOT NULL,
  `Amount` decimal(10,2) NOT NULL CHECK (`Amount` > 0),
  `Method` varchar(20) NOT NULL CHECK (`Method` in ('card','cash','invoice')),
  `Status` varchar(20) NOT NULL DEFAULT 'pending' CHECK (`Status` in ('pending','paid','refunded')),
  `PaidAt` datetime DEFAULT NULL,
  `CreatedAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`FineID`),
  UNIQUE KEY `LoanID` (`LoanID`),
  CONSTRAINT `fk_fines_loan` FOREIGN KEY (`LoanID`) REFERENCES `loans` (`LoanID`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `genres` (
  `GenreID` int(11) NOT NULL AUTO_INCREMENT,
  `GenreName` varchar(100) NOT NULL,
  `Description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`GenreID`),
  UNIQUE KEY `GenreName` (`GenreName`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `loans` (
  `LoanID` int(11) NOT NULL AUTO_INCREMENT,
  `UserID` int(11) NOT NULL,
  `BookID` int(11) NOT NULL,
  `LoanDate` datetime NOT NULL,
  `DueDate` datetime NOT NULL,
  `Status` varchar(20) NOT NULL DEFAULT 'pending' CHECK (`Status` in ('pending','confirmed','cancelled','completed')),
  `RentalFee` decimal(10,2) NOT NULL DEFAULT 0.00 CHECK (`RentalFee` >= 0),
  `Comment` text DEFAULT NULL,
  `CreatedAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`LoanID`),
  KEY `idx_loans_user` (`UserID`),
  KEY `idx_loans_book` (`BookID`),
  KEY `idx_loans_loan_date` (`LoanDate`),
  CONSTRAINT `fk_loans_book` FOREIGN KEY (`BookID`) REFERENCES `books` (`BookID`) ON DELETE CASCADE,
  CONSTRAINT `fk_loans_user` FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`) ON DELETE CASCADE,
  CONSTRAINT `CONSTRAINT_1` CHECK (`DueDate` > `LoanDate`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `reviews` (
  `ReviewID` int(11) NOT NULL AUTO_INCREMENT,
  `UserID` int(11) NOT NULL,
  `BookID` int(11) NOT NULL,
  `Rating` int(11) NOT NULL CHECK (`Rating` between 1 and 5),
  `Comment` text DEFAULT NULL,
  `CreatedAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`ReviewID`),
  UNIQUE KEY `UserID` (`UserID`,`BookID`),
  KEY `fk_reviews_book` (`BookID`),
  CONSTRAINT `fk_reviews_book` FOREIGN KEY (`BookID`) REFERENCES `books` (`BookID`) ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`UserID`) REFERENCES `users` (`UserID`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tags` (
  `TagID` int(11) NOT NULL AUTO_INCREMENT,
  `TagName` varchar(100) NOT NULL,
  `Description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`TagID`),
  UNIQUE KEY `TagName` (`TagName`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `users` (
  `UserID` int(11) NOT NULL AUTO_INCREMENT,
  `BranchID` int(11) DEFAULT NULL,
  `FullName` varchar(255) NOT NULL,
  `Email` varchar(150) NOT NULL,
  `PasswordHash` varchar(255) NOT NULL,
  `Role` varchar(20) NOT NULL DEFAULT 'reader' CHECK (`Role` in ('admin','librarian','reader')),
  `Phone` varchar(20) DEFAULT NULL,
  `CreatedAt` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`UserID`),
  UNIQUE KEY `Email` (`Email`),
  KEY `fk_users_branch` (`BranchID`),
  KEY `idx_users_role` (`Role`),
  CONSTRAINT `fk_users_branch` FOREIGN KEY (`BranchID`) REFERENCES `branches` (`BranchID`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
