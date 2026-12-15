ALTER TABLE verifiche_edizioni ADD COLUMN bozza INTEGER NOT NULL DEFAULT 0
  CHECK (bozza IN (0, 1) AND (bozza = 0 OR stato = 'chiusa'));
