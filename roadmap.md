# GeoRisco Brasil — Roadmap

## Current request: protected administration
- [x] Add invitation-based administrator authentication and role checks.
- [x] Build protected create/edit forms for regions, risk areas, sensors and alerts.
- [x] Connect writes to Cloud with administrator-only permissions.
- [x] Verify signed-out, unauthorized and administrator flows end to end.

## Completed: connect the uploaded SQL model
- [x] Create spatial model, safe public reads and rain-alert trigger.
- [x] Import the uploaded sample rows and preserve historical events.
- [x] Connect map, sensor readings, history and alerts to Cloud.
- [x] Verify database rules and browser flows.

- [ ] Design system (navy header, cyan/amber/red, Inter)
- [ ] Header/footer + 9 pages (Início, Quem Somos, Mapeamento, Histórico, Simulação 3D, Mídia, Arquitetura SQL, Alertas, FAQ & Contato)
- [ ] Interactive Leaflet map with risk polygons + IoT sensors
- [ ] Disaster history table with filters
- [ ] 3D terrain simulator (rain, saturation/landslide, river flood) — with MANY houses on hill and plain
- [ ] Alerts center with live telemetry
- [ ] API client ready for Spring Boot REST/SSE
- [ ] Tests for business rules
- [ ] Add more historic events to Histórico (Brumadinho, Mariana, Recife 2022, etc.) — new type: rompimento de barragem
- [ ] Brief 2: 3D sim — per-building risk colors (green/yellow/red), streets, bridges, trees, cars, click popover (code name, soil status, risk, max rain, evacuation route), auto landslide at critical saturation, river level slider
- [ ] Brief 2: green = #10B981, white page bg with #F8FAFC cards
- [ ] Brief 2: Arquitetura — data model AreaRisco, Sensor, LeituraSensor, AlertaDefesaCivil, HistoricoDesastre

## Completed: media player and instant sign-up
- [x] Turn on automatic e-mail confirmation for new accounts.
- [x] Real YouTube videos per theme playing in a built-in player on Mídia.
