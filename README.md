🌍 GeoRisco Brasil (Geo Shield Brazil)
Aplicação disponível em: https://geo-shield-brazil.lovable.app

📌 Visão Geral do Projeto
O GeoRisco Brasil é uma plataforma web geoespacial voltada ao monitoramento ambiental, prevenção de desastres naturais e emissão de alertas preventivos. O sistema foi projetado para integrar dados de telemetria em tempo real, mapeamento de áreas vulneráveis e bancos de dados relacionais/espaciais, oferecendo suporte técnico à tomada de decisão da Defesa Civil e de órgãos municipais.

🎯 1. Propósito Institucional e Impacto
A plataforma busca mitigar os efeitos de eventos climáticos extremos no Brasil ao centralizar dados ambientais que normalmente ficam dispersos entre diferentes órgãos. A proposta atua sob três frentes principais:

🤝 Impacto Social: Apoio à preservação de vidas por meio da identificação antecipada de riscos e comunicação rápida para evacuação preventiva de moradores em áreas vulneráveis.

🌱 Impacto Ambiental: Acompanhamento contínuo da estabilidade de encostas, comportamento de bacias hidrográficas e índices pluviométricos.

📊 Impacto Econômico: Otimização do emprego de recursos públicos em ações preventivas, reduzindo os custos elevados de reconstrução pós-desastre.

🛠️ 2. Funcionalidades da Plataforma
🗺️ Mapeamento Geoespacial Interativo
Painel cartográfico desenvolvido com Leaflet.js / Mapbox GL JS integrado às coordenadas do território nacional. Permite filtrar e visualizar:

⚠️ Áreas de Risco (AreaRisco): Polígonos demarcando zonas suscetíveis a deslizamentos de encosta (como Serra do Mar, Petrópolis e morros do Recife) e enchentes/alagamentos (como Vale do Itajaí, Bacia do Rio Taquari e centros urbanos), classificados por grau de severidade (baixo, médio e alto).

📡 Rede de Sensores IoT (Sensor): Marcadores georreferenciados representando estações de monitoramento em campo, incluindo pluviômetros, réguas fluviométricas e acelerômetros de solo.

📅 Histórico de Desastres no Brasil
Módulo de consulta com filtros interativos reunindo registros históricos de ocorrências climáticas graves no país. Cada registro exibe data, localidade, tipologia do desastre, impacto humano, volume pluviométrico acumulado e estimativa de custos de reconstrução, incluindo eventos de referência como:

🌊 Maio/2024 – Rio Grande do Sul (Vale do Taquari / Região Metropolitana de POA): Enchentes severas (183 óbitos, cerca de 600 mil desalojados e prejuízos estimados em R$ 97 bilhões).

🌧️ Fevereiro/2023 – São Sebastião / Litoral Norte (SP): Precipitação recorde de 683 mm em 24 horas seguida de deslizamentos (65 óbitos e reconstrução estimada em R$ 600 milhões).

⛰️ Fevereiro/2022 – Petrópolis (RJ): Enxurradas e deslizamentos na região do Morro da Oficina (241 óbitos e impacto estimado em R$ 1,5 bilhão).

🌀 Novembro/2008 – Vale do Itajaí (SC): Enchentes e movimentos de massa (135 óbitos, 80 mil desabrigados e custo estimado em R$ 1,2 bilhão).

🧊 Simulador Topográfico 3D
Ambiente interativo construído com Three.js / WebGL que apresenta uma maquete topográfica representando encostas e leito fluvial. O usuário pode manipular parâmetros ambientais para observar o comportamento do terreno:

🌦️ Controle deslizante de intensidade pluviométrica (mm/h).

🪨 Simulação de saturação do solo e deflagração de deslizamento de encosta.

🌊 Simulação de elevação do nível do rio e avanço da inundação sobre a planície urbana.

🚨 Central de Alertas e Telemetria
Painel de monitoramento dinâmico que organiza as ocorrências ativas de acordo com os protocolos de resposta da Defesa Civil, categorizados em quatro estágios operacionais: Atenção, Alerta, Emergência e Evacuação Imediata.

🎥 Conscientização, Mídia e Atendimento
🎬 Galeria de Mídia: Acervo organizado com materiais informativos, registros jornalísticos, relatos e orientações oficiais de segurança e evacuação.

❓ Perguntas Frequentes (FAQ) e Contato: Seção dedicada ao esclarecimento técnico sobre a transmissão dos dados IoT, precisão do mapeamento e integração municipal, acompanhada de formulário de contato institucional.

⚙️ 3. Arquitetura Técnica e Banco de Dados
A aplicação segue uma arquitetura desacoplada entre interface e camada de persistência, facilitando a manutenção e a escalabilidade:

💻 Frontend: Desenvolvido com HTML5 semântico, Tailwind CSS e JavaScript (ES6+), utilizando Leaflet.js para visualização cartográfica e Three.js para renderização 3D.

🔌 Backend e Integração SQL: Estruturado para consumir uma API REST desenvolvida em Java (Spring Boot, Spring Data JPA e Hibernate Spatial), responsável por processar payloads JSON e distribuir atualizações em tempo real via WebSockets / Server-Sent Events (SSE).

🗄️ Compatibilidade com Bancos de Dados: O uso de mapeamento objeto-relacional espacial permite conectar a aplicação a diferentes SGBDs corporativos apenas ajustando o driver e o dialeto de conexão, oferecendo suporte nativo a Oracle Autonomous Database (Oracle Spatial), PostgreSQL (PostGIS), MySQL e Microsoft SQL Server.

🎨 4. Identidade Visual e Usabilidade
A interface foi estruturada com foco em legibilidade de dados numéricos e rápida identificação visual de criticidade:

🎨 Paleta de Cores: Cabeçalho institucional em azul-marinho escuro (#0A192F / #0F172A), fundo claro (#FFFFFF / #F8FAFC) para leitura confortável e cores semânticas para status operacional — ciano (#06B6D4) para indicadores técnicos, âmbar (#F59E0B) para alertas moderados e vermelho (#EF4444) para situações críticas.

🧭 Navegação: Menu superior fixo garantindo acesso direto a todos os módulos (Início, Quem Somos, Mapeamento de Riscos, Histórico, Simulação 3D, Mídia, Arquitetura SQL, Central de Alertas e Contato).
cd <repository-name>
npm i
npm run dev
```
