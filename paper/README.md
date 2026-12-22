# Paper: reproducibility files

- `experiments.mjs`: runs the planner in `../index.html` on 100 synthetic days per setting. `node paper/experiments.mjs 100` writes `results.json` (about 3 minutes). Set `ROAD=1.45` to repeat it with the earlier road factor.
- `osrm_validation.csv`: 60 tours on 12 synthetic days, estimated distance (at factor 1.45) against OSRM road distance and time. This set the road factor to 2.0.
- `evan_crossover.py`: the comparison with direct e-vans (Section 4.2).
- `results.json`: results used in the paper. `evanOnly` = diesel baseline km × 0.23 kWh/km ÷ 0.9 × 0.406 kg CO₂e/kWh, in g per delivery. `hub_g` = hub electricity per delivery.

Demand is synthetic. Nothing here is measured pilot data.
