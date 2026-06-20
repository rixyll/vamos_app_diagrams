PRAGMA foreign_keys = ON;

-- Lookup table for Excel file types
CREATE TABLE file_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    excel_file_type TEXT NOT NULL UNIQUE
);

-- Main file metadata
CREATE TABLE file_info (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL,

    file_abs_path TEXT NOT NULL,
    nickname TEXT NOT NULL,
    currency TEXT NOT NULL,
    file_type_id INTEGER NOT NULL,
    is_shared BOOLEAN NOT NULL,

    FOREIGN KEY (owner_id)
        REFERENCES users(id),

    FOREIGN KEY (file_type_id)
        REFERENCES file_types(id)
);

-- Available column labels
CREATE TABLE column_labels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    column_label TEXT NOT NULL UNIQUE
);

-- File-specific column mappings
CREATE TABLE file_columns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_info_id INTEGER NOT NULL,
    column_number INTEGER NOT NULL,
    column_label_id INTEGER NOT NULL,

    FOREIGN KEY (file_info_id)
        REFERENCES file_info(id),

    FOREIGN KEY (column_label_id)
        REFERENCES column_labels(id),

    UNIQUE(file_info_id, column_number),
    UNIQUE(file_info_id, column_label_id)
);

CREATE INDEX idx_file_info_file_type
    ON file_info(file_type_id);

CREATE INDEX idx_file_columns_file_info
    ON file_columns(file_info_id);

CREATE INDEX idx_file_columns_column_label
    ON file_columns(column_label_id);


-- CREATE TABLE users (to be implemented)

-- CREATE TABLE jobs (to be implemented)