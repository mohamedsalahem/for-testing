-- Add unique constraint to prevent duplicate wishlist items per user
CREATE UNIQUE INDEX WishlistItem_userId_productId_key ON WishlistItem(userId, productId);

-- Add unique constraint to prevent duplicate cart items (same product, size, color in same cart)
CREATE UNIQUE INDEX CartItem_cartId_productId_size_color_key ON CartItem(cartId, productId, size, color);
