# SMC-Net Dispatch

**Stuttgart Multi-Modal Consolidation Network: route planning and carbon-reporting dashboard**

A single-file web app (`index.html`) used to plan consolidated last-mile delivery routes for Stuttgart SMEs from one micro-consolidation hub, and to estimate the CO₂e of those routes. It was built as the operational tool behind the SMC-Net business plan (Production & Operations Management, PG POM 2026, team *Fast and Curious*).

> Live demo: https://ealins.github.io/SMC-Net_Dispatch/

---

## What SMC-Net is

Small shops in Stuttgart receive many small, irregular deliveries from many suppliers. They cannot justify their own fleet, driver or route planner, and hub space in the city is scarce. SMC-Net is a shared micro-hub that sorts and consolidates these deliveries into planned low-emission routes, served by cargo e-bikes and an e-van. It does not compete with DHL or Hermes. It targets SMEs with irregular, fragile, low-volume, same-city or scheduled deliveries.

| Item | Launch setup |
|---|---|
| Hub | 48.7756 °N, 9.1783 °E (central Stuttgart) |
| Fleet | 3 motor cargo e-bikes + 1 e-van |
| Staff | 4 riders/drivers + 2 hub staff (dispatch, sorting) |
| Working day | 7.5 h per resource, about 7.5 min service time per stop |
| Planning capacity | about 122 deliveries per day (daytime) |
| Target market | 213 SMEs screened inside the service buffer; 43 active in year 1 (20% adoption) |

## What this dashboard does

- **Planner:** place delivery stops on a MapLibre map, assign them to vehicles (motor e-bike or e-van), and generate routes from the hub.
- **Routing:** uses the HERE Routing API for road routes and falls back to OSRM, then to a distance estimate, if HERE is unavailable. E-bike routes avoid controlled-access highways.
- **Operations overview and resource plan:** checks route time against the 7.5 h daily limit per resource, using modeled speeds of 15 km/h (e-bike) and 28 km/h (e-van) when needed.
- **Carbon report (GLEC / ISO 14083):** a calculator for well-to-wheel emissions of the electric fleet versus a diesel-van baseline. It covers vehicle energy, energy emission factors, hub operation, data quality and assurance notes, and factor traceability.
- **Multi-trip planning:** every load stays within vehicle capacity. Vehicles return to the hub to reload, and the extra km and minutes count. A local search (relocate and 2-opt) improves the routes, for even workload, least time or lowest driving energy. The diesel comparison uses the same optimiser.
- **Configurable fleet:** 0 to 6 e-bikes and 0 to 3 e-vans, with editable service and reload times, and a warning when a day exceeds one charge.
- **Real stops:** search an address (OpenStreetMap Nominatim) or import a CSV with `name, lat, lng, parcels` or `name, address, parcels` (up to 300 stops, 30 address lookups per file).
- **Driver sheet and share link:** download trips with arrival times as CSV, or copy a link that restores the stops and planner settings.
- **Accounting boundary:** choose full scope with the German grid 2025 (default), the business plan's Annex 8 inputs, or the earlier narrow default. Hub electricity now defaults to 28 kWh per day (7,000 kWh per year over 250 days, from the plan) instead of 4.
- **Break-even volume:** shows the number of deliveries per day at which the hub beats diesel on CO₂e.
- **Demo day:** one click loads 36 synthetic Stuttgart deliveries and plans them. It works without a HERE key (OSRM routing).
- **Stakeholders tab:** the same planned day viewed by SMEs, the hub operator, the city, residents, energy and charging, and suppliers/carriers. Each view lists what to validate with real data.
- **Scenarios tab:** compare 10 / 20 / 30% SME adoption side by side (time feasibility, utilisation, CO₂e vs diesel), estimate the time-limited daily capacity with reloads, and run a ±20% sensitivity on the main inputs. An assumptions table marks each value as plan, input, assumption, estimator or synthetic.
- **Grid scenarios:** the electricity factor defaults to the German grid mix 2025 (UBA Climate Change 16/2026: 406 g CO₂e/kWh incl. upstream, provisional), with 2024, an illustrative future grid, certified green power and custom options. The Results tab shows the reduction under each grid. Future and green values are assumptions, not forecasts.
- **Export:** GLEC results and the scenario study can be exported as CSV or JSON.

> The Stakeholders and Scenarios results are **modelled**, not measured. Scenario deliveries are synthetic points weighted by district, and distances are straight-line × 2.0 (checked against 60 OSRM-routed tours, ratio 2.04). They are meant to show where the system could help each stakeholder, to be tested against interviews, pilot data and municipal data.

### Carbon results from the business plan (120 deliveries/day, full scope)

| Scenario | CO₂e per delivery | vs. diesel |
|---|---|---|
| Diesel van fleet | 391 g | baseline |
| Electric, German grid | 198 g | −49% |
| Electric, green power | 11 g | −97% |

## How it was built (build-up process)

The tool is the last step of a staged, evidence-based study. Each stage fed the next.

1. **Problem and idea.** Fragmented SME deliveries, repeated supplier trips, scarce hub space, and Stuttgart's low-emission rules led to the shared micro-hub concept.
2. **Market research.** Five methods: desk research, government and news evidence, institutional case studies (KoMoDo Berlin, Stadsleveransen, Binnenstad), GIS buffer analysis, and SME field interviews.
3. **SME screening.** 3,535 listed SMEs were filtered by business type (needs delivery, parcel under 15 kg, deliverable in 1–3 days) and by distance. This gave 780 SMEs within 5 km and 213 inside the launch buffer.
4. **Adoption scenarios.** 10%, 20% (base case) and 30% adoption of the 213 SMEs, converted into daily drops with a route-density multiplier of about 2.5 deliveries per SME per day.
5. **Benchmark check.** KoMoDo Berlin implies about 58 parcels per bike per day. SMC-Net plans for 30 per FTE per day, about 52% of that, so the target is deliberately conservative.
6. **Travel and capacity test.** Routes from the hub to the farthest districts (Stammheim, Plieningen, Weilimdorf, Birkach, Hedelfingen) were tested with the HERE routing API. This produced the 122/day daytime planning cap. **This dashboard grew out of that routing test.**
7. **Business model and financials.** Business Model Canvas, revenue model (delivery fees, subscriptions, retainers, pickups, storage, returns), 2026–2030 cost build-up, BAFA e-cargo-bike grant treated as one-time CAPEX reduction, launch investment of about €116k.
8. **Legal, risk and sustainability.** GmbH (preferred) or UG, GDPR, insurance, risk register, and GLEC-based emissions method, which became the carbon module in this dashboard.
9. **Roadmap.** Staged, density-led launch: add adjacent buffers only after route reliability and density are proven.

Full detail is in the business plan *SMC-Net: Stuttgart Multi-Modal Consolidation Network* (PG POM 2026, 18 Jun 2026).

## Run it

No build step and no dependencies to install.

```bash
# open directly
open index.html

# or serve locally
python3 -m http.server 8000   # then visit http://localhost:8000
```

It loads MapLibre GL from unpkg and map tiles from OpenFreeMap, so it needs an internet connection.

### HERE API key

The key is **not stored in this repository**. On first use the app asks for a HERE API key and keeps it in your browser only (`localStorage`). If you skip it, routing falls back to OSRM. Get a free key at [developer.here.com](https://developer.here.com) and restrict it to your site's domain.

## Tech

HTML, CSS and vanilla JavaScript in one file · [MapLibre GL JS](https://maplibre.org/) 4.7 · [OpenFreeMap](https://openfreemap.org/) tiles · HERE Routing API v8 · OSRM fallback.

## Team

Fast and Curious: Ashmeera Dahal, Binita Shahi, Ealin Sapkota, Sandesh Upadhyaya, Rowshon Ara Toma.
Presented to Dr. Prof. Payam Dehdari.

## License

See [LICENSE](LICENSE).
