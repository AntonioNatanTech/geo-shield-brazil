# 🌍 GeoRisco Brasil (Geo Shield Brazil)

![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-06B6D4?style=for-the-badge)
![Frontend](https://img.shields.io/badge/Frontend-HTML5%20%7C%20Tailwind%20%7C%20JS-0F172A?style=for-the-badge)
![Backend](https://img.shields.io/badge/Backend-Java%20Spring%20Boot-EF4444?style=for-the-badge)
![Database](https://img.shields.io/badge/Database-Oracle%20Spatial%20%7C%20PostGIS-F59E0B?style=for-the-badge)

🔗 **Acesse a aplicação:** [geo-shield-brazil.lovable.app](https://geo-shield-brazil.lovable.app)

---

## 📌 Visão Geral do Projeto

O **GeoRisco Brasil** é uma plataforma web geoespacial voltada ao monitoramento ambiental, prevenção de desastres naturais e emissão de alertas preventivos. O sistema foi projetado para integrar dados de telemetria em tempo real, mapeamento de áreas vulneráveis e bancos de dados relacionais/espaciais, oferecendo suporte técnico à tomada de decisão da Defesa Civil e de órgãos municipais.

---

## 🎯 Propósito Institucional e Impacto

A plataforma busca mitigar os efeitos de eventos climáticos extremos no Brasil ao centralizar dados ambientais que normalmente ficam dispersos entre diferentes órgãos. A proposta atua sob três frentes principais:

* 🤝 **Impacto Social:** Apoio à preservação de vidas por meio da identificação antecipada de riscos e comunicação rápida para evacuação preventiva de moradores em áreas vulneráveis.
* 🌱 **Impacto Ambiental:** Acompanhamento contínuo da estabilidade de encostas, comportamento de bacias hidrográficas e índices pluviométricos.
* 📊 **Impacto Econômico:** Otimização do emprego de recursos públicos em ações preventivas, reduzindo os custos elevados de reconstrução pós-desastre.

---

## 🛠️ Funcionalidades da Plataforma

### 🗺️ Mapeamento Geoespacial Interativo
Painel cartográfico desenvolvido com **Leaflet.js / Mapbox GL JS** integrado às coordenadas do território nacional. Permite filtrar e visualizar:
* ⚠️ **Áreas de Risco (`AreaRisco`):** Polígonos demarcando zonas suscetíveis a deslizamentos de encosta (Serra do Mar, Petrópolis, morros do Recife) e enchentes/alagamentos (Vale do Itajaí, Bacia do Rio Taquari e centros urbanos), classificados por grau de severidade (`Baixo`, `Médio` e `Alto`).
* 📡 **Rede de Sensores IoT (`Sensor`):** Marcadores georreferenciados representando estações de monitoramento em campo, incluindo pluviômetros, réguas fluviométricas e acelerômetros de solo.

### 📅 Histórico de Desastres no Brasil
Módulo de consulta com filtros interativos reunindo registros históricos de ocorrências climáticas graves no país. Cada registro exibe data, localidade, tipologia do desastre, impacto humano, volume pluviométrico acumulado e estimativa de custos de reconstrução:

| Data | Localidade | Evento | Impacto Humano | Custo Estimado |
| :--- | :--- | :--- | :--- | :--- |
| **Maio/2024** | Rio Grande do Sul (Vale do Taquari / POA) | Enchentes severas | 183 óbitos • ~600 mil desalojados | R$ 97 bilhões |
| **Fev/2023** | São Sebastião / Litoral Norte (SP) | Chuvas recordes (683 mm/24h) e deslizamentos | 65 óbitos | R$ 600 milhões |
| **Fev/2022** | Petrópolis (RJ) | Enxurradas e deslizamentos (Morro da Oficina) | 241 óbitos | R$ 1,5 bilhão |
| **Nov/2008** | Vale do Itajaí (SC) | Enchentes e movimentos de massa | 135 óbitos • 80 mil desabrigados | R$ 1,2 bilhão |

### 🧊 Simulador Topográfico 3D
Ambiente interativo construído com **Three.js / WebGL** que apresenta uma maquete topográfica representando encostas e leito fluvial. O usuário pode manipular parâmetros ambientais para observar o comportamento do terreno:
* 🌦️ Controle deslizante de intensidade pluviométrica (`mm/h`).
* 🪨 Simulação de saturação do solo e deflagração de deslizamento de encosta.
* 🌊 Simulação de elevação do nível do rio e avanço da inundação sobre a planície urbana.

### 🚨 Central de Alertas e Telemetria
Painel de monitoramento dinâmico que organiza as ocorrências ativas de acordo com os protocolos de resposta da Defesa Civil, categorizados em quatro estágios operacionais:
1. 🟢 **Atenção**
2. 🟡 **Alerta**
3. 🟠 **Emergência**
4. 🔴 **Evacuação Imediata**

### 🎥 Conscientização, Mídia e Atendimento
* 🎬 **Galeria de Mídia:** Acervo organizado com materiais informativos, registros jornalísticos, relatos e orientações oficiais de segurança e evacuação.
* ❓ **Perguntas Frequentes (FAQ) e Contato:** Seção dedicada ao esclarecimento técnico sobre a transmissão dos dados IoT, precisão do mapeamento e integração municipal, acompanhada de formulário de contato institucional.

---

## ⚙️ Arquitetura Técnica e Banco de Dados

A aplicação segue uma arquitetura desacoplada entre interface e camada de persistência
