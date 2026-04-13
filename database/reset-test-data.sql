USE condorent;

DELETE FROM reviews;
DELETE FROM rentals;
DELETE FROM chat_messages;
DELETE FROM chat_threads;
DELETE FROM items;

DELETE FROM users
WHERE email NOT IN ('sindico@usai.local', 'morador@usai.local');

UPDATE users
SET
    full_name = 'Sindico Padrao',
    password_hash = 'condorentsalt123:fa1bbd224528726fc0d5e591b5f9b7a6483a6ddb4dd07e61e3ccbace876013bfe4c4e357e9fd065d98e462579fefe29bbbeb5a9890337beb0ec3daae1a1683d1',
    phone = '(11) 90000-0000',
    apartment = 'Administracao',
    role = 'admin',
    status = 'active',
    rating = 5.00
WHERE email = 'sindico@usai.local';

INSERT INTO users (
    condominium_id,
    full_name,
    email,
    password_hash,
    phone,
    apartment,
    role,
    status
)
SELECT
    c.id,
    'Morador Padrao',
    'morador@usai.local',
    'condorentsalt123:fa1bbd224528726fc0d5e591b5f9b7a6483a6ddb4dd07e61e3ccbace876013bfe4c4e357e9fd065d98e462579fefe29bbbeb5a9890337beb0ec3daae1a1683d1',
    '(11) 98888-0001',
    'Bloco A - 101',
    'resident',
    'active'
FROM condominiums c
WHERE c.slug = 'jardim-das-palmeiras'
  AND NOT EXISTS (
      SELECT 1
      FROM users u
      WHERE u.email = 'morador@usai.local'
  );

UPDATE users
SET
    full_name = 'Morador Padrao',
    password_hash = 'condorentsalt123:fa1bbd224528726fc0d5e591b5f9b7a6483a6ddb4dd07e61e3ccbace876013bfe4c4e357e9fd065d98e462579fefe29bbbeb5a9890337beb0ec3daae1a1683d1',
    phone = '(11) 98888-0001',
    apartment = 'Bloco A - 101',
    role = 'resident',
    status = 'active',
    rating = 5.00
WHERE email = 'morador@usai.local';

ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE items AUTO_INCREMENT = 1;
ALTER TABLE rentals AUTO_INCREMENT = 1;
ALTER TABLE reviews AUTO_INCREMENT = 1;
