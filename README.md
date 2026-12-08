<div align="center">

<img src="RECURSOS/presentation/assets/logo.png" alt="Sanghelios" width="600">

**Predictive Intelligence for Blood Banks**

Forecasting blood shortages at Hospital General de Medellín 14 days in
advance and turning those predictions into AI-powered blood donation campaigns.

![Python](https://img.shields.io/badge/Python-3.13-1F2937?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.136-BF1212)
![Gemini](https://img.shields.io/badge/Gemini-2.5_Flash-1F2937)
![MapLibre](https://img.shields.io/badge/MapLibre-3D_Map-1F2937)
![uv](https://img.shields.io/badge/deps-uv-4c0707)

</div>

---

The system's **pressure** (demand − supply, 7-day moving average) is
compared against a threshold τ. If the model predicts a blood shortage
14 days ahead, the AI assistant designs a donation campaign, generates
its promotional flyer, and displays it on the map.

<div align="center">

[![Static Demo](https://img.shields.io/badge/🌐_Try_the_demo-static-BF1212?style=for-the-badge)](https://josgarciave.github.io/Sanghelios/demo/)
&nbsp;
[![Interactive Report](https://img.shields.io/badge/Interactive_Report-VIEW-007EC6?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://josgarciave.github.io/Sanghelios/reports/reporte_final.html)
[![Reporte en español](https://img.shields.io/badge/Reporte-Espa%C3%B1ol-007EC6?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://josgarciave.github.io/Sanghelios/reports/reporte_final_es.html)
[![YouTube Presentation](https://img.shields.io/badge/Watch_the_presentation-YouTube-1F2937?style=for-the-badge&logo=youtube&logoColor=FF0000)](https://www.youtube.com/watch?v=7mOG2cgMJ0c)

<sub>The full live demo is no longer available. The static demo runs on GitHub Pages with a snapshot of the data:
the dashboard, the map and the team page work, but the AI campaign assistant and flyer generation need the
server, so run the project locally to use them.</sub>


</div>

## Table of Contents

- [Modules](#modules)
- [Open Data](#open-data)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Documentation](#documentation)
- [Team](#team)

## Modules

<table>
  <tr>
    <td align="center" colspan="2">
      <img src="RECURSOS/screenshots/inicio.png" alt="Home" width="92%"><br>
      <b>Home</b><br><sub>Blood bank status at a glance</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="RECURSOS/screenshots/dashboard.png" alt="Dashboard"><br>
      <b>Dashboard</b><br><sub>Current inventory, pressure vs. τ, and 14-day shortage risk</sub>
    </td>
    <td align="center" width="50%">
      <img src="RECURSOS/screenshots/mapa.png" alt="3D Map"><br>
      <b>3D Map</b><br><sub>Active campaigns, promotional flyers, and geographic sources of demand</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="RECURSOS/screenshots/campana.png" alt="Campaign Studio"><br>
      <b>Campaign Studio</b><br><sub>The AI assistant proposes donation campaigns and generates promotional flyers</sub>
    </td>
    <td align="center" width="50%">
      <img src="RECURSOS/screenshots/puedo_donar.png" alt="Can I Donate?"><br>
      <b>Can I Donate?</b><br><sub>Donor eligibility assessment and nearby donation sites</sub>
    </td>
  </tr>
</table>

## Open Data

| Dataset ([datos.gov.co](https://www.datos.gov.co) · HGM) | Records | Role |
|---|--:|---|
| [Blood Bank](https://www.datos.gov.co/Salud-y-Protecci-n-Social/Banco-de-sangre-Hospital-General-de-Medell-n/65is-zhxx/about_data) | 35,840 | Supply: blood donations |
| [Patient Population](https://www.datos.gov.co/Salud-y-Protecci-n-Social/Poblaci-n-atendida-en-el-Hospital-General-de-Medel/xm8g-qeac/about_data) | 221,203 | Demand: hospital admissions |
| [Mortality Records](https://www.datos.gov.co/Salud-y-Protecci-n-Social/Defunciones-ocurridas-en-en-el-Hospital-General-de/hwwv-mhse/about_data) | 5,094 | Demand: blood-related deaths |

## Getting Started

```bash
uv sync                                       # Install dependencies
uv run python scripts/build_db_and_model.py   # One-time model and database setup
uv run uvicorn src.app:app --port 8000         # http://localhost:8000
uv run python scripts/build_static_demo.py     # Optional: rebuild the static demo in demo/
```

Environment variables in `.env`: `GEMINI_API_KEY` is required for
the AI campaign assistant and location search functionality.

## Project Structure

```
Sanghelios/
├── RECURSOS/        Visual assets · Manim presentation · screenshots
├── docs/            Methodology · impact · validation · API · architecture
├── data/            raw · processed · realtime · sanghelios.db
├── notebooks/       01_EDA → 02_limpieza → 03_descriptivo → 04_modelo → 05_reportes
├── src/             Web application · agents/ · data_pipeline/ · features/ · train · inference
├── models/          predictive/escasez_model.pkl
├── reports/         Figures · automated report · reporte_final.html
├── tests/           Unit tests · integration tests · bias tests
├── config/          Configuration and hyperparameters
└── deployments/     Docker · Kubernetes · serverless
```

## Documentation

- [Methodological Framework](docs/marco_metodologico.md)
- [Public Impact Assessment](docs/public_impact_assessment.md)
- [Validation Guide](docs/validación_guide.md)
- [Architecture](docs/architecture/README.md)
- [API Specification](docs/api_spec.md)
- [Conclusions](docs/conclusiones.md)

## Team

| Name | Role | Academic Background |
|---|---|---|
| **Jerónimo Hoyos** | AI Engineer | Systems and Computer Engineering · Universidad Nacional de Colombia, Medellín |
| **Daniel Arango** | Software Engineer | Systems Engineering · Universidad EAFIT |
| **Jose Miguel García** | Data Scientist | Statistics · Universidad Nacional de Colombia, Medellín |
| **Valentina Muñoz** | Designer | Administrative Engineering · Universidad Nacional de Colombia, Medellín |

<div align="center">
<sub>Hospital General de Medellín · Blood Bank · 2026</sub>
</div>
