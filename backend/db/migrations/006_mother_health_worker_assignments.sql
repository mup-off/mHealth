CREATE TABLE IF NOT EXISTS mother_health_workers (
  mother_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  health_worker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_mother_health_workers_worker
  ON mother_health_workers(health_worker_id);
