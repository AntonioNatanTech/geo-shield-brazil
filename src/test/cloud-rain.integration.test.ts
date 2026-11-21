// Runs against the project's actual persisted SQL rule using the read-only CLI.
import { execFileSync } from 'node:child_process';
import { expect, it } from 'vitest';

it('emits emergency at 40 mm/h for rain gauges only', () => {
  const query = (sql: string) => JSON.parse(execFileSync('lovable', ['supabase', 'query', sql, '--json'], { encoding: 'utf8' })).rows;
  // The read-only diagnostic role cannot execute application functions. Read the
  // actual SQL body and evaluate it against concrete inputs without privileged access.
  const [{ body }] = query("SELECT prosrc AS body FROM pg_proc WHERE oid='public.chuva_exige_emergencia(text,text,numeric)'::regprocedure");
  const expression = body.trim().replace(/^SELECT\s+/i, '').replace(/;$/, '');
  const rows = query(`SELECT ${expression} AS emergency FROM (VALUES
    ('Pluviômetro','mm/h',39.99), ('Pluviômetro','mm/h',40),
    ('Pluviômetro','mm/h',80), ('Régua de Nível','mm/h',40),
    ('Acelerômetro','mm/h',40), ('Pluviômetro','cm/h',40)
  ) AS inputs(tipo,unidade,valor)`);
  expect(rows.map((r: { emergency: boolean }) => r.emergency)).toEqual([false,true,true,false,false,false]);
}, 30000);