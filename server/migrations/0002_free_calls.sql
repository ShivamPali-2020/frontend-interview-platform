-- Finds the free calls of a day without reading the whole table.
CREATE INDEX usage_call ON usage (day) WHERE kind = 'call';
