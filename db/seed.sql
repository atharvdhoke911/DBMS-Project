-- Amenities
INSERT INTO amenities (name) VALUES 
('Free WiFi'), ('Air Conditioning'), ('Breakfast Included'), ('Pool Access'), ('Gym Access'), ('Ocean View');

-- Rooms
INSERT INTO rooms (name, description, capacity, price_per_night) VALUES
('Standard Room', 'Cozy room ideal for two guests.', 2, 2000.00),
('Deluxe Room', 'Spacious room with a great view.', 3, 3500.00),
('Suite', 'Luxurious suite perfect for families.', 4, 5000.00);

-- Room images
INSERT INTO room_images (room_id, image_url, alt_text) VALUES
(1, '/images/standard.jpg', 'Standard Room'),
(2, '/images/deluxe.jpg', 'Deluxe Room'),
(3, '/images/suite.webp', 'Suite');

-- Room amenities
INSERT INTO room_amenities (room_id, amenity_id)
SELECT 1, id FROM amenities WHERE name IN ('Free WiFi','Air Conditioning');
INSERT INTO room_amenities (room_id, amenity_id)
SELECT 2, id FROM amenities WHERE name IN ('Free WiFi','Air Conditioning','Breakfast Included');
INSERT INTO room_amenities (room_id, amenity_id)
SELECT 3, id FROM amenities WHERE name IN ('Free WiFi','Air Conditioning','Breakfast Included','Pool Access','Gym Access','Ocean View');

-- Additional dataset per brief
INSERT INTO rooms (name, description, capacity, price_per_night) VALUES
('Single Room', 'Perfect for solo travelers seeking comfort.', 1, 1200.00),
('Double Room', 'Ideal for couples with a scenic view.', 2, 2000.00),
('Family Room', 'Spacious room for families with modern amenities.', 4, 6000.00),
('Suite', 'A premium suite with luxury inclusions.', 3, 15000.00);

INSERT INTO room_images (room_id, image_url, alt_text)
SELECT r.id, '/images/deluxe.jpg', r.name FROM rooms r WHERE r.name IN ('Single Room','Double Room','Family Room','Suite');

INSERT INTO room_amenities (room_id, amenity_id)
SELECT (SELECT id FROM rooms WHERE name='Single Room'), id FROM amenities WHERE name IN ('Free WiFi','Breakfast Included');
INSERT INTO room_amenities (room_id, amenity_id)
SELECT (SELECT id FROM rooms WHERE name='Double Room'), id FROM amenities WHERE name IN ('Free WiFi','Breakfast Included','Ocean View');
INSERT INTO room_amenities (room_id, amenity_id)
SELECT (SELECT id FROM rooms WHERE name='Family Room'), id FROM amenities WHERE name IN ('Free WiFi','Breakfast Included','Pool Access');
INSERT INTO room_amenities (room_id, amenity_id)
SELECT (SELECT id FROM rooms WHERE name='Suite' ORDER BY id DESC LIMIT 1), id FROM amenities WHERE name IN ('Ocean View','Gym Access');

-- Reviews
INSERT INTO reviews (customer_name, rating, comment) VALUES
('Alice', 5, 'Amazing stay!'),
('Bob', 4, 'Very comfortable and clean.'),
('Charlie', 5, 'Exceptional service and great location.');


-- Offers
INSERT INTO offers (title, description, discount_percent, valid_from, valid_to, image_url) VALUES
('Summer Escape', 'Save on stays this summer.', 15, DATE_ADD(CURDATE(), INTERVAL -7 DAY), DATE_ADD(CURDATE(), INTERVAL 60 DAY), '/images/offer1.svg'),
('Weekend Special', 'Stay 2 nights, get 20% off.', 20, DATE_ADD(CURDATE(), INTERVAL -1 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), '/images/offer2.svg');


