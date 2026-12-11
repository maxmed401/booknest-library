/*M!999999\- enable the sandbox mode */ 

SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT;
SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS;
SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION;
SET NAMES utf8mb4;
SET @OLD_TIME_ZONE=@@TIME_ZONE;
SET TIME_ZONE='+00:00';
SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;
DROP TABLE IF EXISTS `book_tags`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `book_tags` (
  `BookID` int(11) NOT NULL,
  `TagID` int(11) NOT NULL,
  PRIMARY KEY (`BookID`,`TagID`),
  KEY `fk_book_tags_tag` (`TagID`),
  CONSTRAINT `fk_book_tags_book` FOREIGN KEY (`BookID`) REFERENCES `books` (`BookID`) ON DELETE CASCADE,
  CONSTRAINT `fk_book_tags_tag` FOREIGN KEY (`TagID`) REFERENCES `tags` (`TagID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `book_tags` WRITE;
ALTER TABLE `book_tags` DISABLE KEYS;
INSERT INTO `book_tags` VALUES
(1,1),
(2,1),
(3,1),
(4,1),
(5,1),
(6,1),
(7,1),
(8,1),
(2,2),
(3,2),
(5,2),
(7,2),
(8,2),
(4,3),
(5,3),
(8,3),
(1,4),
(3,4),
(4,4),
(5,4),
(6,4),
(2,5),
(6,5),
(7,5),
(1,6),
(8,6);
ALTER TABLE `book_tags` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `books`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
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
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `books` WRITE;
ALTER TABLE `books` DISABLE KEYS;
INSERT INTO `books` VALUES
(1,1,1,'Тіні забутих предків',8,10.00,'A-1','available','Повість Михайла Коцюбинського про життя гуцулів, кохання Івана та Марічки.','2026-12-10 15:44:11'),
(2,1,1,'Місто',6,12.00,'A-2','available','Роман Валер’яна Підмогильного про молодого письменника Степана Радченка в Києві 1920-х.','2026-12-10 15:44:11'),
(3,1,5,'Собор',4,15.00,'B-1','available','Історичний роман Олеся Гончара про духовні цінності та пам’ять поколінь.','2026-12-10 15:44:11'),
(4,1,4,'Маруся Чурай',5,12.00,'C-1','available','Історичний роман у віршах Ліни Костенко про легендарну співачку з Полтави.','2026-12-10 15:44:11'),
(5,2,3,'1984',7,14.00,'D-1','available','Антиутопія Джорджа Орвелла про тотальний контроль і ціну свободи.','2026-12-10 15:44:11'),
(6,2,3,'Гаррі Поттер і філософський камінь',10,18.00,'D-2','available','Перша книга серії Дж. К. Ролінґ про юного чарівника та школу Гоґвортс.','2026-12-10 15:44:11'),
(7,2,6,'Коротка історія України',3,20.00,'E-1','hidden','Науково-популярний огляд ключових подій української історії.','2026-12-10 15:44:11'),
(8,2,3,'Дюна',5,16.00,'D-3','maintenance','Фантастичний роман Френка Герберта про пустельну планету Арракіс; триває заміна примірника.','2026-12-10 15:44:11');
ALTER TABLE `books` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `branches`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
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
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `branches` WRITE;
ALTER TABLE `branches` DISABLE KEYS;
INSERT INTO `branches` VALUES
(1,'Бібліотека «Поділ»','Київ','вул. Нижній Вал, 15','+380442001501','Двоповерхова філія у центрі Подолу з читальною залою та дитячим куточком.',1,'2026-12-10 15:44:11'),
(2,'Бібліотека «Центр»','Львів','просп. Свободи, 28','+380322001502','Філія поруч із площею Ринок, орієнтована на студентів і науковців.',1,'2026-12-10 15:44:11');
ALTER TABLE `branches` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `fines`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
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
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `fines` WRITE;
ALTER TABLE `fines` DISABLE KEYS;
INSERT INTO `fines` VALUES
(1,1,30.00,'card','paid','2026-12-08 09:15:00','2026-12-10 15:44:11'),
(2,3,18.00,'card','paid','2026-12-12 10:40:00','2026-12-10 15:44:11'),
(3,4,84.00,'invoice','pending',NULL,'2026-12-10 15:44:11'),
(4,6,15.00,'card','paid','2026-11-23 11:05:00','2026-12-10 15:44:11'),
(5,7,20.00,'cash','paid','2026-11-29 15:10:00','2026-12-10 15:44:11');
ALTER TABLE `fines` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `genres`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `genres` (
  `GenreID` int(11) NOT NULL AUTO_INCREMENT,
  `GenreName` varchar(100) NOT NULL,
  `Description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`GenreID`),
  UNIQUE KEY `GenreName` (`GenreName`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `genres` WRITE;
ALTER TABLE `genres` DISABLE KEYS;
INSERT INTO `genres` VALUES
(1,'Роман','Велика прозова форма: класична та сучасна'),
(2,'Детектив','Розслідування, таємниці та логічні загадки'),
(3,'Фантастика','Наукова фантастика, фентезі та антиутопія'),
(4,'Поезія','Поетичні збірки та окремі твори'),
(5,'Історична проза','Романи й повісті на історичному матеріалі'),
(6,'Науково-популярне','Доступні видання про науку, історію та суспільство');
ALTER TABLE `genres` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `loans`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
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
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `loans` WRITE;
ALTER TABLE `loans` DISABLE KEYS;
INSERT INTO `loans` VALUES
(1,4,2,'2026-12-05 10:00:00','2026-12-08 10:00:00','confirmed',36.00,'Для підготовки до семінару','2026-12-10 15:44:11'),
(2,4,1,'2026-12-06 09:00:00','2026-12-09 09:00:00','pending',30.00,'Читання вдома','2026-12-10 15:44:11'),
(3,5,6,'2026-12-05 14:00:00','2026-12-12 14:00:00','confirmed',126.00,'Для дитини','2026-12-10 15:44:11'),
(4,4,4,'2026-12-12 10:00:00','2026-12-19 10:00:00','confirmed',84.00,'Поезія для навчального проєкту','2026-12-10 15:44:11'),
(5,5,5,'2026-12-08 09:00:00','2026-12-11 09:00:00','cancelled',42.00,'Плани змінилися','2026-12-10 15:44:11'),
(6,4,2,'2026-11-20 10:00:00','2026-11-23 10:00:00','completed',36.00,'Книжковий клуб','2026-12-10 15:44:11'),
(7,5,1,'2026-11-25 12:00:00','2026-11-29 12:00:00','completed',40.00,'Підготовка презентації','2026-12-10 15:44:11');
ALTER TABLE `loans` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `reviews`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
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
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `reviews` WRITE;
ALTER TABLE `reviews` DISABLE KEYS;
INSERT INTO `reviews` VALUES
(1,4,2,5,'Чудове видання з ґрунтовною передмовою. Рекомендую для курсу української літератури.','2026-12-10 15:44:11'),
(2,5,6,4,'Дитині сподобалося, але чекали книгу кілька днів. Загалом усе добре.','2026-12-10 15:44:11'),
(3,4,1,5,'Класика, яку варто перечитувати. У філії є кілька примірників.','2026-12-10 15:44:11');
ALTER TABLE `reviews` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `tags`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
CREATE TABLE `tags` (
  `TagID` int(11) NOT NULL AUTO_INCREMENT,
  `TagName` varchar(100) NOT NULL,
  `Description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`TagID`),
  UNIQUE KEY `TagName` (`TagName`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `tags` WRITE;
ALTER TABLE `tags` DISABLE KEYS;
INSERT INTO `tags` VALUES
(1,'Паперова книга','Фізичний примірник у фонді філії'),
(2,'Електронна копія','Доступна електронна версія видання'),
(3,'Аудіокнига','Аудіоверсія для прослуховування'),
(4,'Нове надходження','Книга надійшла протягом останнього місяця'),
(5,'Для дітей','Видання для молодших читачів'),
(6,'Bookcrossing','Можна обміняти або залишити іншому читачеві');
ALTER TABLE `tags` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
DROP TABLE IF EXISTS `users`;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8mb4;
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
SET character_set_client = @saved_cs_client;

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `users` WRITE;
ALTER TABLE `users` DISABLE KEYS;
INSERT INTO `users` VALUES
(1,NULL,'Адміністратор BookNest','admin@booknest.ua','$2b$10$vq/SpIm0sdx/9AGKQ0zh7.HngOOCtkZ.0V9bSeHltHzGfSFlLw62u','admin','+380671110001','2026-12-10 15:44:11'),
(2,1,'Ковальчук Олена Ігорівна','librarian@booknest.ua','$2b$10$DHFyYbisFuJSemA/Rzf0dOIpsuKoeUNfLmiCR0lxCziu1s4wJYeAm','librarian','+380671110002','2026-12-10 15:44:11'),
(3,2,'Гриценко Ігор Васильович','librarian2@booknest.ua','$2b$10$DHFyYbisFuJSemA/Rzf0dOIpsuKoeUNfLmiCR0lxCziu1s4wJYeAm','librarian','+380671110003','2026-12-10 15:44:11'),
(4,NULL,'Кулинич Дмитро Андрійович','reader@booknest.ua','$2b$10$REYoPo.7/zThbc6JsaWiT.gXcQWY9rrSz5Y6E3dCmJUINhPkF7a3q','reader','+380671110004','2026-12-10 15:44:11'),
(5,NULL,'Бондар Соломія Олегівна','solomiia@example.com','$2b$10$REYoPo.7/zThbc6JsaWiT.gXcQWY9rrSz5Y6E3dCmJUINhPkF7a3q','reader','+380671110005','2026-12-10 15:44:11');
ALTER TABLE `users` ENABLE KEYS;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
SET TIME_ZONE=@OLD_TIME_ZONE;

SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT;
SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS;
SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

