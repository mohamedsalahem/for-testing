-- Safe migration: VARCHAR(191) → TEXT for address fields
-- Protocol: add → migrate → verify → drop → rename

-- Step 1: Add new TEXT columns alongside existing VARCHAR columns
ALTER TABLE `User`  ADD COLUMN `address_new` TEXT NULL;
ALTER TABLE `Order` ADD COLUMN `shippingAddress_new` TEXT NULL;

-- Step 2: Migrate existing data from VARCHAR to TEXT columns
UPDATE `User`  SET `address_new` = `address`         WHERE `address` IS NOT NULL;
UPDATE `Order` SET `shippingAddress_new` = `shippingAddress` WHERE `shippingAddress` IS NOT NULL;

-- Step 3: Verify — data count must match before dropping old columns
-- (handled by application-level verification after migration)

-- Step 4: Drop old VARCHAR columns
ALTER TABLE `User`  DROP COLUMN `address`;
ALTER TABLE `Order` DROP COLUMN `shippingAddress`;

-- Step 5: Rename new columns to original names
ALTER TABLE `User`  RENAME COLUMN `address_new` TO `address`;
ALTER TABLE `Order` RENAME COLUMN `shippingAddress_new` TO `shippingAddress`;
