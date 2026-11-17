CREATE TABLE IF NOT EXISTS turnos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  desde TEXT NOT NULL,
  hasta TEXT NOT NULL,
  orden INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reservas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT NOT NULL,
  turno_id INTEGER NOT NULL REFERENCES turnos(id) ON DELETE RESTRICT,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente','confirmada','bloqueada')),
  nombre TEXT, telefono TEXT, tipo_evento TEXT, invitados INTEGER,
  creado_en TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (fecha, turno_id)
);
INSERT INTO turnos (nombre, desde, hasta, orden) VALUES
  ('Mañana', '10:00', '15:00', 1),
  ('Tarde',  '16:00', '21:00', 2),
  ('Noche',  '22:00', '05:00', 3);
