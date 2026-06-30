-- AlterTable: Add publicId column to ProductImage
ALTER TABLE `ProductImage` ADD COLUMN `publicId` VARCHAR(500) NOT NULL DEFAULT '';
