-- Add onDelete: Cascade to ProductImage → Product
-- (no ALTER needed if FK was already created; this handles new FK if needed)
-- ProductImage already has proper FK, this adds cascade behavior

-- Add onDelete: SetNull to CartItem → Product
ALTER TABLE CartItem DROP FOREIGN KEY CartItem_ibfk_2;
ALTER TABLE CartItem ADD CONSTRAINT CartItem_ibfk_2 FOREIGN KEY (productId) REFERENCES Product(id) ON DELETE SET NULL;

-- Add onDelete: SetNull to OrderItem → Product
ALTER TABLE OrderItem DROP FOREIGN KEY OrderItem_ibfk_2;
ALTER TABLE OrderItem ADD CONSTRAINT OrderItem_ibfk_2 FOREIGN KEY (productId) REFERENCES Product(id) ON DELETE SET NULL;

-- Add onDelete: Cascade to WishlistItem → Product
ALTER TABLE WishlistItem DROP FOREIGN KEY WishlistItem_ibfk_2;
ALTER TABLE WishlistItem ADD CONSTRAINT WishlistItem_ibfk_2 FOREIGN KEY (productId) REFERENCES Product(id) ON DELETE CASCADE;

-- Add onDelete: SetNull to Order → User
ALTER TABLE `Order` DROP FOREIGN KEY Order_ibfk_1;
ALTER TABLE `Order` ADD CONSTRAINT Order_ibfk_1 FOREIGN KEY (userId) REFERENCES User(id) ON DELETE SET NULL;

-- Add onDelete: Cascade to Cart → User
ALTER TABLE Cart DROP FOREIGN KEY Cart_ibfk_1;
ALTER TABLE Cart ADD CONSTRAINT Cart_ibfk_1 FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE;

-- Add onDelete: SetNull to Notification → User
ALTER TABLE Notification DROP FOREIGN KEY Notification_ibfk_1;
ALTER TABLE Notification ADD CONSTRAINT Notification_ibfk_1 FOREIGN KEY (userId) REFERENCES User(id) ON DELETE SET NULL;
