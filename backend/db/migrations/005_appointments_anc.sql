ALTER TABLE users
  DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE users
  ADD CONSTRAINT users_role_check CHECK (role IN ('user', 'health_worker', 'admin'));

CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  health_worker_id UUID REFERENCES users(id) ON DELETE SET NULL,
  pregnancy_id UUID REFERENCES pregnancies(id) ON DELETE SET NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  purpose VARCHAR(255) NOT NULL,
  notes TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS anc_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  mother_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  health_worker_id UUID REFERENCES users(id) ON DELETE SET NULL,
  visit_date DATE NOT NULL,
  gestational_week INTEGER CHECK (gestational_week BETWEEN 1 AND 45),
  findings TEXT,
  next_visit_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointments_mother ON appointments(mother_id, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_appointments_worker ON appointments(health_worker_id, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_anc_visits_mother ON anc_visits(mother_id, visit_date);
