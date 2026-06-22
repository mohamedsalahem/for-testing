-- Add email verification fields to User
ALTER TABLE `User` ADD COLUMN `emailVerified` BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE `User` ADD COLUMN `emailVerificationToken` VARCHAR(255) NULL;
CREATE UNIQUE INDEX User_emailVerificationToken_key ON `User`(`emailVerificationToken`);

-- Add account lockout fields to User
ALTER TABLE `User` ADD COLUMN `loginAttempts` INT NOT NULL DEFAULT 0;
ALTER TABLE `User` ADD COLUMN `lockUntil` DATETIME NULL;

-- Add soft delete fields to Product and Order
ALTER TABLE `Product` ADD COLUMN `deletedAt` DATETIME NULL;
ALTER TABLE `Order` ADD COLUMN `deletedAt` DATETIME NULL;

-- Create AuditLog table
CREATE TABLE `AuditLog` (
  `id` VARCHAR(255) NOT NULL,
  `userId` VARCHAR(255) NULL,
  `action` VARCHAR(255) NOT NULL,
  `entity` VARCHAR(255) NOT NULL,
  `entityId` VARCHAR(255) NULL,
  `metadata` TEXT NULL,
  `ip` VARCHAR(45) NULL,
  `createdAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `AuditLog_userId_idx` (`userId`),
  INDEX `AuditLog_entity_entityId_idx` (`entity`, `entityId`),
  INDEX `AuditLog_createdAt_idx` (`createdAt`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
