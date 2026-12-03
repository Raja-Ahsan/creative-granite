-- Run this on the LIVE creativegranite database if `php artisan migrate` is not available.
-- Safe to re-run: skips columns that already exist.

-- service_guides heading tags
SET @db := DATABASE();

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `title_heading_tag` VARCHAR(10) NULL DEFAULT ''h1'' AFTER `title`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'title_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `process_heading_tag` VARCHAR(10) NULL DEFAULT ''h2'' AFTER `process_heading`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'process_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `work_heading_tag` VARCHAR(10) NULL DEFAULT ''h2'' AFTER `work_heading`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'work_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `materials_heading_tag` VARCHAR(10) NULL DEFAULT ''h2'' AFTER `materials_heading`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'materials_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `additional_heading_tag` VARCHAR(10) NULL DEFAULT ''h2'' AFTER `additional_heading`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'additional_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `advantages_heading_tag` VARCHAR(10) NULL DEFAULT ''h2'' AFTER `advantages_heading`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'advantages_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `faq_heading_tag` VARCHAR(10) NULL DEFAULT ''h2'' AFTER `faq_heading`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'faq_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `cta_heading_tag` VARCHAR(10) NULL DEFAULT ''h2'' AFTER `cta_heading`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'cta_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- service_guides eyebrow tags
SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `process_eyebrow_tag` VARCHAR(10) NULL DEFAULT ''span'' AFTER `process_eyebrow`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'process_eyebrow_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `work_eyebrow_tag` VARCHAR(10) NULL DEFAULT ''span'' AFTER `work_eyebrow`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'work_eyebrow_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `materials_eyebrow_tag` VARCHAR(10) NULL DEFAULT ''span'' AFTER `materials_eyebrow`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'materials_eyebrow_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `service_guides` ADD COLUMN `additional_eyebrow_tag` VARCHAR(10) NULL DEFAULT ''span'' AFTER `additional_eyebrow`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'service_guides' AND COLUMN_NAME = 'additional_eyebrow_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- materials tags
SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `materials` ADD COLUMN `why_choose_heading_tag` VARCHAR(10) NULL DEFAULT ''h2'' AFTER `why_choose_heading`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'materials' AND COLUMN_NAME = 'why_choose_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `materials` ADD COLUMN `cta_heading_tag` VARCHAR(10) NULL DEFAULT ''h2'' AFTER `cta_heading`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'materials' AND COLUMN_NAME = 'cta_heading_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql := (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `materials` ADD COLUMN `cta_eyebrow_tag` VARCHAR(10) NULL DEFAULT ''span'' AFTER `cta_eyebrow`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @db AND TABLE_NAME = 'materials' AND COLUMN_NAME = 'cta_eyebrow_tag'
);
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
