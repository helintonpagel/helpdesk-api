DROP DATABASE IF EXISTS helpdesk_db;

CREATE DATABASE IF NOT EXISTS helpdesk_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE helpdesk_db;

CREATE TABLE IF NOT EXISTS requesters (
  id INT AUTO_INCREMENT PRIMARY KEY,

  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  department VARCHAR(100) NOT NULL,

  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,

  active_email VARCHAR(255) AS (IF(deleted_at IS NULL, email, NULL)) VIRTUAL,
  CONSTRAINT uk_requesters_active_email UNIQUE (active_email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS technicians (
  id INT AUTO_INCREMENT PRIMARY KEY,

  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,

  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,

  active_email VARCHAR(255) AS (IF(deleted_at IS NULL, email, NULL)) VIRTUAL,
  CONSTRAINT uk_technicians_active_email UNIQUE (active_email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,

  name VARCHAR(100) NOT NULL,
  description VARCHAR(255) NOT NULL,

  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,

  requester_id INT NOT NULL,
  category_id INT NOT NULL,
  technician_id INT NULL,

  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  priority VARCHAR(20) NOT NULL,
  solution TEXT NULL,

  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL,

  CONSTRAINT fk_tickets_requesters
    FOREIGN KEY (requester_id)
    REFERENCES requesters(id) ON DELETE RESTRICT ON UPDATE CASCADE,

  CONSTRAINT fk_tickets_technicians
    FOREIGN KEY (technician_id)
    REFERENCES technicians(id) ON DELETE RESTRICT ON UPDATE CASCADE,

  CONSTRAINT fk_tickets_categories
    FOREIGN KEY (category_id)
    REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE,

  CONSTRAINT ck_tickets_status CHECK (status IN ('OPEN', 'IN_PROGRESS', 'CLOSED')),
  CONSTRAINT ck_tickets_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH'))
) ENGINE=InnoDB;

CREATE OR REPLACE VIEW vw_ticket_details AS
SELECT
  ticket.id,

  ticket.title,
  ticket.description,
  ticket.status,
  ticket.priority,
  ticket.solution,

  ticket.created_at,
  ticket.updated_at,
  ticket.deleted_at,

  category.id as category_id,
  category.name as category_name,
  category.description as category_description,

  requester.id as requester_id,
  requester.name as requester_name,
  requester.email as requester_email,
  requester.department as requester_department,

  technician.id as technician_id,
  technician.name as technician_name,
  technician.email as technician_email
FROM tickets AS ticket
INNER JOIN categories AS category ON ticket.category_id = category.id
INNER JOIN requesters AS requester ON ticket.requester_id = requester.id
LEFT JOIN technicians AS technician ON ticket.technician_id = technician.id;
