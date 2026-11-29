# Geo Shield Brazil

Crie uma aplicação web completa, moderna e responsiva para o projeto "GeoRisco Brasil" — uma plataforma geoespacial de monitoramento, prevenção e alertas de desastres ambientais integrada à Defesa Civil e a bancos de dados SQL.

---

### 🎨 1. IDENTIDADE VISUAL E LAYOUT (DESIGN SYSTEM)
- **Cabeçalho / Barra de Navegação**: Azul marinho escuro (#0A192F ou #0F172A) com texto em branco/ciano.
- **Fundo Geral do Site**: Branco limpo (#FFFFFF ou #F8FAFC) com cartões em cinza claro e bordas suaves.
- **Cores de Destaque**: Ciano (#06B6D4) para elementos de tecnologia/dados, Amarelo/Laranja (#F59E0B) para alertas médios e Vermelho (#EF4444) para emergências/evacuação.
- **Tipografia**: Sans-serif moderna (Inter ou Roboto), focando em legibilidade de dados e dados numéricos legíveis.

---

### 🧭 2. ESTRUTURA DO MENU SUPERIOR (NAVBAR FIXA)
- **Logo**: GeoRisco Brasil (com ícone estilizado de mapa geoespacial/radar).
- **Links de Navegação**:
  1. Início (Hero Banner)
  2. Quem Somos (Propósito Institucional)
  3. Mapeamento de Riscos (Mapa Interativo)
  4. Histórico de Desastres (Dados Reais & Custos)
  5. Simulação 3D (Modelo Interativo WebGL)
  6. Mídia & Vídeos (Conscientização)
  7. Conhecer Mais (Arquitetura & Conexão SQL)
  8. Central de Alertas (Telemetria IoT)
  9. FAQ & Contato

---

### 🧱 3. SEÇÕES DETALHADAS DO SITE

#### A. Hero Section & Introdução
- **Título**: "GeoRisco Brasil: Inteligência Geoespacial para Salvar Vidas e Prevenir Tragédias Climáticas."
- **Subtítulo**: "Plataforma integrada de telemetria IoT, mapeamento de áreas vulneráveis e emissão automatizada de alertas de emergência."
- **Botoes de Ação (CTA)**: "Explorar Mapa de Riscos" (Primário) e "Conhecer Arquitetura SQL" (Secundário).

#### B. Seção "Quem Somos" e Intuito Institucional
- **Missão**: Reduzir o impacto de eventos climáticos extremos no Brasil unificando dados fragmentados em um banco geoespacial centralizado.
- **Visão & Triplo Impacto ESG**:
  - **Social**: Preservação de vidas e evacuação preventiva de famílias em áreas de risco.
  - **Ambiental**: Monitoramento de encostas, bacias hidrográficas e índices pluviométricos.
  - **Econômico**: Otimização de recursos públicos e redução do custo de reconstrução pós-desastre.
- **Parceria**: Suporte direto às ações operacionais da Defesa Civil e órgãos municipais.

#### C. Painel de Mapeamento Geoespacial Interativo (Áreas de Risco no Brasil)
- **Componente**: Mapa digital (Leaflet.js / Mapbox GL JS) integrado com coordenadas do Brasil.
- **Filtros por Tipo de Risco**:
  - 🏞️ **Risco de Deslizamento de Encosta** (ex: Serra do Mar, Petrópolis, Morros do Recife).
  - 🌊 **Risco de Enchente e Alagamento** (ex: Vale do Itajaí, Bacia do Rio Taquari/RS, Zonas Urbanas de SP/RJ).
- **Recursos Visuais**:
  - Polígonos de zonas vulneráveis (`AreaRisco`) coloridos por severidade (Baixo - Verde, Médio - Amarelo, Alto - Vermelho).
  - Marcadores de pontos com sensores IoT (`Sensor`): Pluviômetros, Réguas Fluviométricas e Acelerômetros de solo.

#### D. Histórico de Desastres Reais no Brasil (Tabela & Cards de Impacto)
- **Painel Interativo**: Tabela com filtros de pesquisa contendo eventos históricos registrados no país, apresentando obrigatoriamente: **Data**, **Localidade**, **Tipo de Evento**, **Danos Humanos/Materiais**, **Volume Pluviométrico** e **Custo Total de Reconstrução**.
- **Exemplos de Dados Reais a Exibir**:
  1. *Maio/2024 - Rio Grande do Sul (Vale do Taquari/POA)*: Enchentes históricas | 183 mortos, 600 mil desalojados | Danos e Reconstrução estimados em R$ 97 Bilhões.
  2. *Fevereiro/2023 - São Sebastião / Litoral Norte SP*: Deslizamentos e chuvas recordes (683mm em 24h) | 65 mortos | Reconstrução estimada em R$ 600 Milhões.
  3. *Fevereiro/2022 - Petrópolis RJ*: Enxurradas e deslizamentos no Morro da Oficina | 241 mortos | Reconstrução estimada em R$ 1,5 Bilhão.
  4. *Novembro/2008 - Vale do Itajaí SC*: Enchentes e deslizamentos | 135 mortos, 80 mil desabrigados | Reconstrução estimada em R$ 1,2 Bilhão.

#### E. Área de Interatividade 3D (Simulador de Terreno)
- **Componente**: Visualizador 3D em Three.js / WebGL mostrando uma maquete topográfica interativa de morro e leito de rio.
- **Controles do Usuário**:
  - Slider de **Intensidade de Chuva (mm/h)**.
  - Botão para alternar **Saturação do Solo** e acionar **Simulação de Deslizamento**.
  - Botão para simular **Elevação do Nível do Rio** e inundação da planície urbana.

#### F. Galeria de Vídeos & Mídia de Impacto
- **Objetivo**: Conscientização pública e exibição do impacto real dos desastres.
- **Conteúdo**: Seção estilo grid de vídeos com thumbnails responsivas, relatos de sobreviventes, reportagens de cobertura e orientações de evacuação da Defesa Civil.

#### G. Seção "Conhecer Mais" (Arquitetura Técnica & Banco SQL)
- **Compatibilidade Universal SQL**: Explicação detalhada de como a API desenvolvida em Java (Spring Boot + Spring Data JPA + Hibernate Spatial) desacopla o frontend do banco de dados.
- **SGBDs Suportados**: Conexão simples via alteração de driver/dialeto com Oracle Autonomous Database (Oracle Spatial), PostgreSQL (PostGIS), MySQL ou Microsoft SQL Server.
- **Pipeline de Dados**: Transmissão em tempo real de payloads JSON via REST API e emissão de alertas instantâneos via WebSockets / Server-Sent Events (SSE).

#### H. Central de Alertas e Telemetria
- **Painel de Notificações**: Cards dinâmicos exibindo os status de alertas ativos emitidos pela Defesa Civil (Níveis: Atenção, Alerta, Emergência, Evacuação Immediate).

#### I. FAQ & Seção de Contato
- **Acordeão de FAQ**:
  - Como os sensores IoT transmitem os dados para o banco?
  - Como um município pode integrar seu banco de dados SQL existente à API GeoRisco Brasil?
  - Qual a precisão das zonas poligonais mapeadas no sistema?
  - Como a população recebe os avisos de evacuação da Defesa Civil?
- **Formulário de Interação**: Campos para nome, e-mail, órgão/instituição e mensagem.

---

### 💻 4. REQUISITOS TÉCNICOS DE DESENVOLVIMENTO
- Utilizar HTML5 semântico, CSS3 (Tailwind CSS recomendado) e JavaScript ES6+.
- Integração com Leaflet.js para mapeamento e Three.js para o componente 3D.
- Código desacoplado pronto para consumir rotas REST JSON da API Spring Boot.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://geo-shield-brazil.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9c8f90f1-d1f0-5850-8e53-217eb7e1625a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
