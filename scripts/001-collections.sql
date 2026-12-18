CREATE TABLE IF NOT EXISTS public.collections (
  collected_at timestamptz PRIMARY KEY,
  payload text NOT NULL,
  digest text NOT NULL CHECK (digest = encode(sha256(convert_to(payload, 'UTF8')), 'hex')),
  CHECK ((payload::jsonb #>> '{run,mode}') IN ('full','incremental')),
  CHECK ((payload::jsonb #>> '{run,collectedAt}')::timestamptz = collected_at),
  CHECK (jsonb_array_length(payload::jsonb -> 'proposals') > 0)
);
GRANT SELECT, INSERT ON public.collections TO vereador;
