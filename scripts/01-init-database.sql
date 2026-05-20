
CREATE DATABASE IF NOT EXISTS immigration_letter_db;
USE immigration_letter_db;


DROP TABLE IF EXISTS surat_requests;
DROP TABLE IF EXISTS admins;


CREATE TABLE surat_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(255) NOT NULL,
  nip VARCHAR(20) NOT NULL UNIQUE,
  jabatan VARCHAR(255) NOT NULL,
  status ENUM('Pending', 'Disetujui', 'Ditolak') DEFAULT 'Pending',
  file_surat VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE admins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default admin user (username: admin, password: admin123)
-- Password hash: $2a$10$YR.HcqN4r6yd3K.F9X9B0u8k4K.Z8Z9K9K9K9K9K9K9K9K9K9K9K (bcrypt hash of 'admin123')
INSERT INTO admins (username, password) VALUES (
  'admin',
  '$2b$10$dXJ3SW6G7P50ecc3g23He.V4aYVFf4fNguziKj/5.3D7V9D.L1Ue'
);


CREATE INDEX idx_nip ON surat_requests(nip);
CREATE INDEX idx_tiket ON surat_requests(nomor_tiket);
CREATE INDEX idx_status ON surat_requests(status);
