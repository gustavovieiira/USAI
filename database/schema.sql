CREATE DATABASE IF NOT EXISTS condorent;
USE condorent;

CREATE TABLE condominiums (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    cnpj VARCHAR(18) NULL,
    address_line VARCHAR(255) NOT NULL,
    number VARCHAR(20) NOT NULL,
    district VARCHAR(120) NOT NULL,
    city VARCHAR(120) NOT NULL,
    state CHAR(2) NOT NULL,
    zipcode VARCHAR(10) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    condominium_id BIGINT NULL,
    username VARCHAR(80) NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NULL,
    apartment VARCHAR(20) NOT NULL,
    role ENUM('resident', 'manager', 'admin', 'platform_admin') NOT NULL DEFAULT 'resident',
    status ENUM('active', 'pending', 'blocked') NOT NULL DEFAULT 'pending',
    rating DECIMAL(3,2) NOT NULL DEFAULT 5.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_condominium
        FOREIGN KEY (condominium_id) REFERENCES condominiums(id)
        ON DELETE SET NULL
);

CREATE TABLE categories (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(80) NOT NULL UNIQUE,
    icon VARCHAR(50) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE items (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    condominium_id BIGINT NOT NULL,
    owner_id BIGINT NOT NULL,
    category_id BIGINT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    daily_price DECIMAL(10,2) NOT NULL,
    deposit_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status ENUM('available', 'unavailable', 'maintenance') NOT NULL DEFAULT 'available',
    condition_note VARCHAR(120) NULL,
    image_url MEDIUMTEXT NULL,
    deleted_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_items_condominium
        FOREIGN KEY (condominium_id) REFERENCES condominiums(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_items_owner
        FOREIGN KEY (owner_id) REFERENCES users(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_items_category
        FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE SET NULL
);

CREATE TABLE rentals (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    condominium_id BIGINT NOT NULL,
    item_id BIGINT NOT NULL,
    owner_id BIGINT NOT NULL,
    renter_id BIGINT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    platform_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status ENUM('requested', 'approved', 'paid', 'pickup_pending', 'rejected', 'active', 'completed', 'cancelled') NOT NULL DEFAULT 'requested',
    payment_received_at TIMESTAMP NULL,
    payout_status ENUM('pending', 'paid', 'rejected') NOT NULL DEFAULT 'pending',
    payout_paid_at TIMESTAMP NULL,
    payout_notes VARCHAR(255) NULL,
    pickup_notes VARCHAR(255) NULL,
    return_notes VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_rentals_condominium
        FOREIGN KEY (condominium_id) REFERENCES condominiums(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_rentals_item
        FOREIGN KEY (item_id) REFERENCES items(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_rentals_owner
        FOREIGN KEY (owner_id) REFERENCES users(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_rentals_renter
        FOREIGN KEY (renter_id) REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE reviews (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    rental_id BIGINT NOT NULL,
    reviewer_id BIGINT NOT NULL,
    reviewed_user_id BIGINT NOT NULL,
    score INT NOT NULL,
    comment VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reviews_rental
        FOREIGN KEY (rental_id) REFERENCES rentals(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_reviews_reviewer
        FOREIGN KEY (reviewer_id) REFERENCES users(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_reviews_reviewed_user
        FOREIGN KEY (reviewed_user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    CONSTRAINT chk_reviews_score CHECK (score BETWEEN 1 AND 5)
);

INSERT IGNORE INTO categories (name, icon) VALUES
('Ferramentas', 'hammer'),
('Limpeza', 'sparkles'),
('Lazer', 'bike'),
('Eventos', 'party-popper'),
('Bebes e criancas', 'baby'),
('Utensilios domesticos', 'utensils'),
('Eletronicos', 'smartphone'),
('Eletroportateis', 'plug'),
('Esporte e fitness', 'dumbbell'),
('Moda e acessorios', 'shirt'),
('Decoracao', 'lamp'),
('Jardinagem', 'leaf'),
('Pet', 'paw'),
('Automotivo', 'car'),
('Tecnologia', 'monitor'),
('Moveis pequenos', 'armchair'),
('Camping e viagem', 'tent'),
('Cozinha', 'chef-hat'),
('Estudo e escritorio', 'book-open'),
('Saude e bem-estar', 'heart-pulse');

INSERT IGNORE INTO condominiums (
    name,
    slug,
    cnpj,
    address_line,
    number,
    district,
    city,
    state,
    zipcode
) VALUES (
    'Condominio Jardim das Palmeiras',
    'jardim-das-palmeiras',
    '00.000.000/0001-00',
    'Rua das Palmeiras',
    '150',
    'Centro',
    'Sao Paulo',
    'SP',
    '01000-000'
);

INSERT IGNORE INTO users (
    condominium_id,
    username,
    full_name,
    email,
    password_hash,
    phone,
    apartment,
    role,
    status
) VALUES (
    NULL,
    'usai',
    'Usai Financeiro',
    'usai@usai.local',
    'condorentsalt123:fa1bbd224528726fc0d5e591b5f9b7a6483a6ddb4dd07e61e3ccbace876013bfe4c4e357e9fd065d98e462579fefe29bbbeb5a9890337beb0ec3daae1a1683d1',
    '(11) 90000-0001',
    'Financeiro USAI',
    'platform_admin',
    'active'
);

INSERT IGNORE INTO users (
    condominium_id,
    full_name,
    email,
    password_hash,
    phone,
    apartment,
    role,
    status
) VALUES (
    (SELECT id FROM condominiums WHERE slug = 'jardim-das-palmeiras'),
    'Sindico Padrao',
    'sindico@usai.local',
    'condorentsalt123:fa1bbd224528726fc0d5e591b5f9b7a6483a6ddb4dd07e61e3ccbace876013bfe4c4e357e9fd065d98e462579fefe29bbbeb5a9890337beb0ec3daae1a1683d1',
    '(11) 90000-0000',
    'Administracao',
    'admin',
    'active'
);

INSERT IGNORE INTO users (
    condominium_id,
    full_name,
    email,
    password_hash,
    phone,
    apartment,
    role,
    status
) VALUES
(
    (SELECT id FROM condominiums WHERE slug = 'jardim-das-palmeiras'),
    'Morador Padrao',
    'morador@usai.local',
    'condorentsalt123:fa1bbd224528726fc0d5e591b5f9b7a6483a6ddb4dd07e61e3ccbace876013bfe4c4e357e9fd065d98e462579fefe29bbbeb5a9890337beb0ec3daae1a1683d1',
    '(11) 98888-0001',
    'Bloco A - 101',
    'resident',
    'active'
);
