CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;

CREATE TABLE public.regiao (id SERIAL PRIMARY KEY, nome VARCHAR(100) NOT NULL, cep_base VARCHAR(10), populacao_estimada INT);
CREATE TABLE public.arearisco (id SERIAL PRIMARY KEY, regiao_id INT REFERENCES public.regiao(id) ON DELETE CASCADE, nome_localidade VARCHAR(100) NOT NULL, tipo_risco VARCHAR(50) NOT NULL, nivel_vulnerabilidade VARCHAR(20) NOT NULL, geometria extensions.geometry(POLYGON, 4326));
CREATE TABLE public.sensor (id SERIAL PRIMARY KEY, area_risco_id INT REFERENCES public.arearisco(id) ON DELETE CASCADE, codigo_sensor VARCHAR(50) UNIQUE NOT NULL, tipo_sensor VARCHAR(50) NOT NULL, status_operacao VARCHAR(20) DEFAULT 'Ativo', localizacao extensions.geometry(POINT, 4326));
CREATE TABLE public.leiturasensor (id BIGSERIAL PRIMARY KEY, sensor_id INT REFERENCES public.sensor(id) ON DELETE CASCADE, data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP, valor_registrado NUMERIC(10,2) NOT NULL, unidade_medida VARCHAR(20) NOT NULL);
CREATE TABLE public.alertadefesacivil (id SERIAL PRIMARY KEY, area_risco_id INT REFERENCES public.arearisco(id) ON DELETE CASCADE, nivel_alerta VARCHAR(20) NOT NULL, data_emissao TIMESTAMP DEFAULT CURRENT_TIMESTAMP, status_resolucao VARCHAR(30) DEFAULT 'Ativo', mensagem VARCHAR(255) NOT NULL);
CREATE TABLE public.historicodesastre (id SERIAL PRIMARY KEY, area_risco_id INT REFERENCES public.arearisco(id) ON DELETE CASCADE, data_ocorrencia DATE NOT NULL, descricao TEXT NOT NULL, danos_estimados NUMERIC(15,2), severidade VARCHAR(20) NOT NULL);

CREATE INDEX idx_area_risco_geom ON public.arearisco USING GIST(geometria);
CREATE INDEX idx_sensor_geom ON public.sensor USING GIST(localizacao);
CREATE INDEX idx_leitura_sensor_data ON public.leiturasensor(sensor_id, data_hora DESC);

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['regiao','arearisco','sensor','leiturasensor','alertadefesacivil','historicodesastre'] LOOP
    EXECUTE format('GRANT SELECT ON public.%I TO anon, authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Leitura pública" ON public.%I FOR SELECT TO anon, authenticated USING (true)', t);
  END LOOP;
END $$;
GRANT USAGE ON SCHEMA extensions TO anon, authenticated;

-- Map-friendly views with coordinates as GeoJSON
CREATE VIEW public.v_area_risco WITH (security_invoker = true) AS
  SELECT a.id, a.nome_localidade, a.tipo_risco, a.nivel_vulnerabilidade, r.nome AS regiao, r.populacao_estimada,
    extensions.ST_AsGeoJSON(a.geometria)::json AS geojson,
    extensions.ST_Y(extensions.ST_Centroid(a.geometria)) AS centro_lat, extensions.ST_X(extensions.ST_Centroid(a.geometria)) AS centro_lng
  FROM public.arearisco a LEFT JOIN public.regiao r ON r.id = a.regiao_id;
CREATE VIEW public.v_sensor WITH (security_invoker = true) AS
  SELECT s.id, s.area_risco_id, s.codigo_sensor, s.tipo_sensor, s.status_operacao,
    extensions.ST_Y(s.localizacao) AS lat, extensions.ST_X(s.localizacao) AS lng,
    l.valor_registrado, l.unidade_medida, l.data_hora
  FROM public.sensor s LEFT JOIN LATERAL (SELECT valor_registrado, unidade_medida, data_hora FROM public.leiturasensor WHERE sensor_id = s.id ORDER BY data_hora DESC LIMIT 1) l ON true;
GRANT SELECT ON public.v_area_risco, public.v_sensor TO anon, authenticated, service_role;

INSERT INTO public.regiao (nome, cep_base, populacao_estimada) VALUES ('Região Serrana RJ','25600-000',300000),('Vale do Taquari RS','95900-000',85000),('Litoral Norte SP','11600-000',90000);
INSERT INTO public.arearisco (regiao_id, nome_localidade, tipo_risco, nivel_vulnerabilidade, geometria) VALUES
 (1,'Morro da Oficina (Petrópolis)','Deslizamento','Crítico', extensions.ST_GeomFromText('POLYGON((-43.178 -22.505, -43.175 -22.505, -43.175 -22.508, -43.178 -22.508, -43.178 -22.505))',4326)),
 (2,'Rio Taquari (Lajeado)','Enchente','Alto', extensions.ST_GeomFromText('POLYGON((-51.96 -29.46, -51.95 -29.46, -51.95 -29.47, -51.96 -29.47, -51.96 -29.46))',4326)),
 (3,'Serra do Mar (São Sebastião)','Deslizamento','Crítico', extensions.ST_GeomFromText('POLYGON((-45.40 -23.75, -45.38 -23.75, -45.38 -23.78, -45.40 -23.78, -45.40 -23.75))',4326));
INSERT INTO public.sensor (area_risco_id, codigo_sensor, tipo_sensor, localizacao) VALUES
 (1,'PLUV-PETRO-01','Pluviômetro', extensions.ST_GeomFromText('POINT(-43.1765 -22.5065)',4326)),
 (2,'REGUA-LAJ-01','Régua de Nível', extensions.ST_GeomFromText('POINT(-51.955 -29.465)',4326)),
 (3,'ACEL-SSEO-01','Acelerômetro', extensions.ST_GeomFromText('POINT(-45.390 -23.765)',4326));
INSERT INTO public.leiturasensor (sensor_id, valor_registrado, unidade_medida) VALUES (1, 52.0, 'mm/h'), (2, 2140.0, 'cm'), (3, 7.8, 'mm/s²');
INSERT INTO public.alertadefesacivil (area_risco_id, nivel_alerta, mensagem) VALUES
 (1,'Evacuação','Acumulado crítico e movimentação de solo detectada. Dirija-se ao ponto de apoio.'),
 (2,'Alerta','Rio Taquari acima da cota de inundação (subindo 18 cm/h).'),
 (3,'Atenção','Pluviômetro registra 46 mm/h na Serra do Mar.');
INSERT INTO public.historicodesastre (area_risco_id, data_ocorrencia, descricao, danos_estimados, severidade) VALUES
 (1,'2022-02-15','Enxurradas e deslizamentos no Morro da Oficina: 241 mortos.',1500000000,'Crítico'),
 (2,'2024-05-01','Enchentes históricas no Rio Grande do Sul: 183 mortos, 600 mil desalojados.',97000000000,'Crítico'),
 (3,'2023-02-19','Deslizamentos com 683 mm em 24 h: 65 mortos.',600000000,'Crítico');

-- Automatic alert: only rain gauges at >= 40 mm/h
CREATE OR REPLACE FUNCTION public.fn_checar_limite_sensor() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_area_id INT; v_tipo TEXT;
BEGIN
  SELECT area_risco_id, tipo_sensor INTO v_area_id, v_tipo FROM public.sensor WHERE id = NEW.sensor_id;
  IF v_tipo ILIKE 'pluvi%' AND NEW.unidade_medida = 'mm/h' AND NEW.valor_registrado >= 40.0 THEN
    INSERT INTO public.alertadefesacivil (area_risco_id, nivel_alerta, mensagem)
    VALUES (v_area_id, 'Emergência', 'Acumulado crítico detectado! Risco iminente de desastre.');
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.fn_checar_limite_sensor() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_alerta_automatico AFTER INSERT ON public.leiturasensor FOR EACH ROW EXECUTE FUNCTION public.fn_checar_limite_sensor();

ALTER PUBLICATION supabase_realtime ADD TABLE public.alertadefesacivil;