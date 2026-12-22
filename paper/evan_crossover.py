"""Section 4.2: volume at which the hub system uses no more electricity than direct e-vans. Reads results.json."""
import json, pathlib
V = json.loads((pathlib.Path(__file__).parent / 'results.json').read_text())['volume']

def crossover(hub_kwh, van_kwh_km, bike_kwh_km, loss=0.10):
    prev = None
    for v in V:
        gap = (v['vanKm'] * van_kwh_km + v['bikeKm'] * bike_kwh_km - v['baseKm'] * van_kwh_km) / (1 - loss) + hub_kwh
        if prev and prev[1] > 0 >= gap:
            return prev[0] + (v['n'] - prev[0]) * prev[1] / (prev[1] - gap)
        prev = (v['n'], gap)

for hub in (28, 20, 14):
    print(hub, 'kWh/day: base', round(crossover(hub, .23, .018)), '| Munich energy use', round(crossover(hub, .30, .03)))
