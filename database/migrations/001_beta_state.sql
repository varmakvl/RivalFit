-- The single-athlete beta stores its aggregate in one atomic SQLite row.
CREATE TABLE beta_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  document TEXT NOT NULL CHECK (
    json_valid(document) AND json_type(document, '$.version') IS 'integer'
    AND json_extract(document, '$.version') = 1
    AND json_type(document, '$.name') IS 'text'
    AND json_type(document, '$.plan') IS 'text'
    AND json_type(document, '$.friends') IS 'array'
    AND json_type(document, '$.activities') IS 'array'
    AND json_type(document, '$.challenges') IS 'array'
  ),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;
