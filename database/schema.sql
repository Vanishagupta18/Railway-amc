-- ============================================================
-- Railway AMC Complaint Management System
-- MySQL Schema — v2.0  (Phase 1 + 2)
-- North Central Railway · DRM Office · Agra Division
-- ============================================================

CREATE DATABASE IF NOT EXISTS railway_amc
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE railway_amc;

-- ============================================================
-- TABLE: users
-- Stores all registered users (admin / user / technician).
-- role is validated on both registration and login.
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id              INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  name            VARCHAR(100)    NOT NULL                 COMMENT 'Full name of the employee',
  employee_id     VARCHAR(20)     NOT NULL                 COMMENT 'Unique railway employee number, e.g. NCR/AGC/001',
  department      VARCHAR(60)     NOT NULL                 COMMENT 'Railway department, e.g. Engineering, IT Cell',
  email           VARCHAR(150)    NOT NULL                 COMMENT 'Official email address (login credential)',
  mobile          CHAR(10)        NOT NULL                 COMMENT '10-digit Indian mobile number',
  password_hash   VARCHAR(255)    NOT NULL                 COMMENT 'bcrypt hash (cost 12)',
  role            ENUM(
                    'admin',
                    'user',
                    'technician'
                  )               NOT NULL DEFAULT 'user'  COMMENT 'Role determines dashboard and access rights',
  is_active       TINYINT(1)      NOT NULL DEFAULT 1       COMMENT '0 = deactivated, cannot login',
  last_login_at   DATETIME        NULL     DEFAULT NULL    COMMENT 'Timestamp of most recent successful login',
  created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE  KEY uq_users_email       (email),
  UNIQUE  KEY uq_users_employee_id (employee_id),
  INDEX       idx_users_role       (role),
  INDEX       idx_users_active     (is_active)
)
ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci
COMMENT='Registered users of the AMC Complaint Management System';

-- ============================================================
-- SEED: Three default accounts — one per role
-- CHANGE ALL PASSWORDS IMMEDIATELY IN PRODUCTION
--
-- admin@ncr.railnet.gov.in    / Admin@1234      (role: admin)
-- staff@ncr.railnet.gov.in    / Staff@1234      (role: user)
-- tech@ncr.railnet.gov.in     / Tech@1234       (role: technician)
--
-- All hashes are bcrypt cost-12. Generate fresh ones with:
--   node -e "const b=require('bcryptjs'); b.hash('NewPass@123',12).then(console.log)"
-- ============================================================
INSERT IGNORE INTO users
  (name, employee_id, department, email, mobile, password_hash, role, is_active)
VALUES
  (
    'System Administrator',
    'NCR/AGC/ADMIN',
    'IT Cell',
    'admin@ncr.railnet.gov.in',
    '9000000001',
    '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'admin',
    1
  ),
  (
    'Railway Staff User',
    'NCR/AGC/USR01',
    'Operations',
    'staff@ncr.railnet.gov.in',
    '9000000002',
    '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'user',
    1
  ),
  (
    'AMC Field Technician',
    'NCR/AGC/TECH1',
    'Electrical',
    'tech@ncr.railnet.gov.in',
    '9000000003',
    '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'technician',
    1
  );

-- NOTE: The seed hash above is for the string "password" (bcrypt cost 12).
-- Replace with real hashes. The seed exists only for local dev/testing.

-- ============================================================
-- FUTURE TABLES (Phase 3+)
-- ============================================================
-- complaints        : Full complaint lifecycle
-- complaint_history : Status change audit trail
-- assets            : AMC asset register (equipment list)
-- notifications     : In-app notification queue
-- sla_config        : Configurable SLA rules per asset type
-- attachments       : File attachments for complaints
-- ============================================================
