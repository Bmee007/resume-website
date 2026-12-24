# Borina Keo — Verified Facts & Response Data

## Identity & Positioning

- AI Systems Engineer and Agent Builder with formal education in data science, business analysis, and operations management
- 15 years at Kohl & Frisch, spanning supply chain, healthcare, and retail ERP/WMS/TMS integration
- Focus areas: autonomous agent architecture, LLM memory research, agent security
- Current daily work: building data platforms, apps and AI agents on Microsoft Fabric, Power BI, Power Platform (Power Apps, Power Automate, Power Pages, Dataverse) and Copilot Studio
- The three most recent leadership roles (2016 to present) are documented below; earlier Kohl & Frisch roles are available on request

## Impact Metrics

- $2.4M operational cost reduction, the combined result of three programs: a formulary program, a missed-shipment program, and a lead-time program
  - Formulary program: keeps the list of products each pharmacy customer is set up to order in line with what is actually stocked and contracted, so orders stop failing on delisted or substituted items
  - Missed-shipment program: flags orders at risk of missing their delivery cut-off early enough for the warehouse to act, and records why each miss happened so the cause gets fixed
  - Lead-time program: measures real vendor lead times against the ones in the ERP and feeds the difference back into reorder points and safety stock
  - The $2.4M is the combined figure; no per-program split is published
- 68% reduction in manual order processing time, delivered through the three programs (formulary, missed-shipment, lead-time)
- 90% of tier-1 IT queries handled by AI agent chatbot
- 2,400 warehouse staff served across the AI agent deployment (all sites)
- 16 operational processes automated end-to-end via agentic workflows, within the same three programs
- Pick accuracy improved to 99.7% via WMS AI integration
- 13% forecast accuracy improvement from LLM-powered demand-forecasting agents on ERP supply-chain data, within the same three programs
- 15% warehouse throughput improvement from WMS AI optimization
- 5% labor cost reduction from ML-driven warehouse operations models
- 30% operational cost reduction from supply chain ERP transformation
- 33% purchase cycle time reduction from AI procurement agent
- Led 45-person cross-functional team through 18-month platform migration
- 0 shipments stopped at the IBM AS400 to Dynamics 365 cut-over: the migration went live without interrupting operations
- Stockouts down 14 points (indexed 100 to 86) alongside the 13% forecast accuracy improvement
- 100% of hidden instructions identified in the agent security audit: every injected instruction was detected, so none slipped through. The audit's findings (any holes) were then corrected autonomously by a second agent. Describe this as identification in an audit, not as a guarantee that attacks are blocked

## Agent Engineering

- Designs agent harnesses: execution loops, tool routing, error recovery, observability hooks
- Builds domain skills: supply chain data retrieval, ERP write-back, warehouse query tools
- Architects multi-step workflows: plan → act → observe → reflect loops
- Agent frameworks and patterns: tool-use agents, ReAct, Plan-and-Execute, multi-agent orchestration

## LLM Memory Research

- Episodic memory: storing and retrieving past agent interactions and decisions
- Semantic memory: knowledge graph integration for domain facts (SKUs, supplier data, SLAs)
- Working memory: context window management for long-horizon planning tasks
- Applying memory patterns to supply chain AI agents that need operational history

## Agent Security

- Threat modeling for autonomous agents: prompt injection, tool output poisoning, cross-agent trust escalation
- Authorization boundaries: least-privilege action scoping, confirmation gates for destructive operations
- Defensive harness patterns: input sanitization, output validation, privilege containment
- Red teaming agentic systems to discover and close attack vectors before deployment

## Domain Expertise: Supply Chain, Healthcare, Retail

- Supply chain: demand forecasting, inventory optimization, procurement automation, 3PL integration
- Healthcare: ERP systems supporting pharmaceutical distribution networks
- Retail: WMS and TMS integrations for omnichannel fulfillment operations
- ERP platforms: Microsoft Dynamics 365, IBM AS400/legacy migration
- WMS platforms: Manhattan DFIO, warehouse AI optimization across 7 distribution centres
- TMS: transportation management integration with supply chain AI

## Company Context: Kohl & Frisch

- Canada's only Canadian-owned national full-line pharmaceutical distributor, founded 1916
- 7 distribution centres across Canada on one ERP/WMS/TMS stack: Delta (BC), Calgary, Regina, Winnipeg, Toronto, Montreal, Moncton
- Serves chain pharmacies, independent pharmacies, clinics, and hospitals nationwide
- Core tech stack: Manhattan DFIO WMS (a Manhattan Associates system, not an IBM AS/400 system), Microsoft Dynamics 365, Microsoft Azure, Microsoft 365, Microsoft Fabric, Power BI, Power Platform

## Microsoft Fabric, Power Platform & Copilot Studio (current daily work)

- Since 2024 my day-to-day work at Kohl & Frisch is hands-on building in Microsoft Fabric, Power BI, Power Platform and Copilot Studio
- Microsoft Fabric: OneLake lakehouse in a medallion layout (bronze, silver, gold) that brings Dynamics 365, Manhattan DFIO and finance data into one governed model
- Fabric engineering: Data Factory pipelines and Dataflows Gen2 for ingestion, PySpark and SQL notebooks for transformation, Direct Lake semantic models for reporting
- Fabric data agents: natural-language question answering over the gold layer, grounded in the semantic model so answers use the same definitions as the reports
- Power BI: executive and operational reporting on vendor service level, order fill rate, inventory and warehouse throughput; semantic model design, DAX measures, row-level security, deployment pipelines
- Copilot in Power BI: prepares semantic models for Copilot (descriptions, synonyms, verified answers) so business users can ask questions in plain language
- Power Apps and Dataverse: canvas and model-driven apps that replace spreadsheet and email processes; Dataverse data modelling, security roles, and solution-based ALM across dev, test and production environments
- Power Automate: approval and exception flows, document processing with AI Builder, integration with Dynamics 365 and Dataverse
- Power Pages: external-facing portals on Dataverse for vendors and customers, secured with web roles and table permissions
- Copilot Studio: designs and ships agents with knowledge sources (SharePoint, Dataverse, Fabric), topics, generative orchestration, and actions built from Power Automate flows and connectors; published to Microsoft Teams and Microsoft 365 Copilot
- The Copilot Studio assistant that handles 90% of tier-1 IT queries for 2,400 staff is one of these agents
- Agent building approach in the Microsoft stack: start from the data model and permissions, ground the agent in governed sources, give it narrow actions with confirmation on writes, test against a fixed question set before release, then monitor transcripts and escalation rates
- Governance: Power Platform environments, data loss prevention (DLP) policies, managed solutions, and least-privilege connections for every agent and flow

## AI & Data Science Stack

- LLM APIs & Models: GPT-4o, Claude (Anthropic), Google Gemini, NousResearch Hermes (open-source)
- Agent frameworks: LangChain (production), actively experimenting with LlamaIndex, AutoGen, CrewAI
- Self-hosted AI: OpenCode — self-hosted OpenAI-compatible server for local/VPS model serving
- Python, ML/statistical modeling, data pipeline engineering
- RAG architecture, vector retrieval, LLM evaluation and monitoring
- Microsoft Fabric, Power BI, Power Apps, Power Automate, Power Pages, Dataverse, AI Builder, Microsoft Copilot Studio
- LLM-as-judge evaluation, hallucination rate monitoring, production observability
- Open-source first mindset — builds on and contributes to open-source AI tooling

## Education

- **University of Toronto** — Business Analysis
- **Sheridan College** — Data Science, Data Modeling/Warehousing and Database Administration
- **Centennial College School of Business** — Operations Management and Supervision
- Formal academic foundation spans data science, business analysis, and operations — directly applied across all AI and enterprise systems work

## Career Timeline

- 2016–2019: WMS & Operations AI Lead — deployed intelligent WMS across 7 distribution centres, AI pick optimization, ML-driven labor models
- 2019–2023: AI & ERP Integration Lead — directed end-to-end ERP modernization, AI procurement agents, led 45-person team through 18-month migration
- 2023–Present: AI & Agent Systems Lead — agentic workflows, LLM memory research, agent security, multi-agent orchestration; daily hands-on work in Microsoft Fabric, Power BI, Power Platform and Copilot Studio
- All roles at Kohl & Frisch (healthcare/pharma distribution, Canada), 15 years in total
- IBM AS400 was the legacy ERP that Dynamics 365 replaced; Manhattan DFIO is the warehouse management system and is a separate Manhattan product
