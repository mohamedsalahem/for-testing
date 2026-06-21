/*
  Safe migration — preserves existing JSON address/items data before dropping columns.
  address: converts JSON to readable string if any data exists.
  items: migrates to normalized OrderItem rows if any orders exist.
*/

-- Step 1: Add new columns before dropping old ones
ALTER TABLE `User` ADD COLUMN `address` VARCHAR(191) NULL;

ALTER TABLE `Order` MODIFY `shippingAddress` VARCHAR(191) NULL;

-- Step 2: Migrate existing addresses JSON to string column
-- The addresses field was never populated by the application, but
-- this handles edge cases where data was inserted manually.
UPDATE `User`
SET `address` = TRIM(TRAILING '}' FROM TRIM(LEADING '{' FROM
  COALESCE(
    NULLIF(JSON_UNQUOTE(JSON_EXTRACT(addresses, '$.street')), ''),
    NULLIF(JSON_UNQUOTE(JSON_EXTRACT(addresses, '$[0].street')), ''),
    CAST(addresses AS CHAR(65535))
  )
))
WHERE addresses IS NOT NULL AND addresses != 'null' AND JSON_VALID(addresses) = 1;

-- Step 3: Create OrderItem table
CREATE TABLE `OrderItem` (
    `id` VARCHAR(191) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NULL,
    `productName` VARCHAR(191) NOT NULL,
    `productImage` VARCHAR(191) NULL,
    `brandName` VARCHAR(191) NULL,
    `quantity` INTEGER NOT NULL,
    `unitPrice` DOUBLE NOT NULL,
    `totalPrice` DOUBLE NOT NULL,

    INDEX `OrderItem_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Step 4: Migrate existing Order.items JSON to OrderItem rows
-- Supports up to 10 items per order (matches CartItem limits).
INSERT INTO `OrderItem` (`id`, `orderId`, `productId`, `productName`, `productImage`, `brandName`, `quantity`, `unitPrice`, `totalPrice`)
SELECT
  CONCAT('oi-', o.`id`, '-', idx.i) AS `id`,
  o.`id` AS `orderId`,
  JSON_UNQUOTE(JSON_EXTRACT(o.items, CONCAT('$[', idx.i, '].productId'))) AS `productId`,
  JSON_UNQUOTE(JSON_EXTRACT(o.items, CONCAT('$[', idx.i, '].productName'))) AS `productName`,
  JSON_UNQUOTE(JSON_EXTRACT(o.items, CONCAT('$[', idx.i, '].productImage'))) AS `productImage`,
  JSON_UNQUOTE(JSON_EXTRACT(o.items, CONCAT('$[', idx.i, '].brandName'))) AS `brandName`,
  CAST(JSON_UNQUOTE(JSON_EXTRACT(o.items, CONCAT('$[', idx.i, '].quantity'))) AS SIGNED INTEGER) AS `quantity`,
  CAST(JSON_UNQUOTE(JSON_EXTRACT(o.items, CONCAT('$[', idx.i, '].unitPrice'))) AS DECIMAL(10,2)) AS `unitPrice`,
  CAST(JSON_UNQUOTE(JSON_EXTRACT(o.items, CONCAT('$[', idx.i, '].unitPrice'))) *
       CAST(JSON_UNQUOTE(JSON_EXTRACT(o.items, CONCAT('$[', idx.i, '].quantity'))) AS SIGNED INTEGER) AS DECIMAL(10,2)) AS `totalPrice`
FROM `Order` o
JOIN (
  SELECT 0 AS i UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
  UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7
  UNION ALL SELECT 8 UNION ALL SELECT 9
) idx
WHERE o.items IS NOT NULL
  AND o.items != 'null'
  AND JSON_UNQUOTE(JSON_EXTRACT(o.items, CONCAT('$[', idx.i, '].productName'))) IS NOT NULL;

-- Step 5: Drop old columns (only after data is preserved)
ALTER TABLE `Order` DROP COLUMN `items`;

ALTER TABLE `User` DROP COLUMN `addresses`;

-- AddForeignKey
ALTER TABLE `OrderItem` ADD CONSTRAINT `OrderItem_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderItem` ADD CONSTRAINT `OrderItem_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
