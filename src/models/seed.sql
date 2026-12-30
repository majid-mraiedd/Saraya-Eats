-- The starting menu
INSERT OR IGNORE INTO categories (name) VALUES ('Food'), ('Snacks'), ('Drinks');

INSERT INTO products (name, description, price, category, image_url, variants) VALUES
    ('Mafroom Sandwich', 'Traditional Mafroom sandwich on fresh bread', 6.0, 'Food', 'uploads/mafroom.png', NULL),
    ('Tuna Toast Sandwich', 'Toasted sandwich with premium tuna and toppings', 5.0, 'Food', 'uploads/tuna.png', NULL),
    ('Buryosh', 'Freshly baked buryosh pastry', 5.0, 'Food', 'uploads/buryosh.png', NULL),
    ('Donut', 'Soft and delicious glazed donut', 6.0, 'Food', 'uploads/donut.png', NULL),
    ('Cookies', 'Freshly baked chocolate chip cookies', 5.0, 'Snacks', 'uploads/cookies.png', NULL),
    ('Maltezers', 'Crispy malt centers covered in chocolate', 6.0, 'Snacks', 'uploads/maltesers.png', NULL),
    ('Coffee', 'Premium selection of hot brewed coffee', 4.0, 'Drinks', 'uploads/coffee.png', '["Arabic Coffee (Gahwa)","Turkish Coffee","Espresso","Double Espresso","Americano","Cappuccino","Caffè Latte","Flat White","Caramel Macchiato","French Press"]'),
    ('Tea', 'Selection of traditional and specialty teas', 4.0, 'Drinks', 'uploads/tea.png', '["Traditional Red Tea","Moroccan Green Tea","Mint Infusion","Earl Grey"]'),
    ('Green', 'Refreshing natural stevia-sweetened beverage', 4.0, 'Drinks', 'uploads/green.png', '["Cola","Normal","Lemon","Orange"]'),
    ('Water', 'Chilled mineral water', 1.0, 'Drinks', 'uploads/water.png', NULL);
