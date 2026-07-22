# Compound Risk Evaluation Rules

Compound risk rules layer overlapping threat vectors that individually might appear minor, but together indicate significant structural risks.

## 1. Rule Definitions

### Rule A: Overlapping Hot Work during Machine Stress
- **Condition**: `Vibration Elevated` AND `Maintenance Overdue` AND `Active Hot Work Permit`
- **Penalty**: $+15$ points.
- **Safety Rationale**: Machinery undergoing high vibration stresses that is overdue for calibration is highly prone to structural fatigue or hot sparks. Undertaking active thermal operations (hot work) in the same zone multiplies ignition opportunities, requiring immediate mitigation actions.

### Rule B: Atmospheric Contamination in Restricted Spaces
- **Condition**: `Gas Elevated` AND `Restricted Area Entry`
- **Penalty**: $+20$ points.
- **Safety Rationale**: High gas concentration values inside zones marked as Restricted indicate toxic accumulations in low-occupancy areas. Any worker intrusion indicates extreme hazard exposure, raising the zone's threat level immediately.

### Rule C: Fire Precursor Spikes
- **Condition**: `Temperature High` AND `Smoke Detected`
- **Penalty**: $+25$ points.
- **Safety Rationale**: Simultaneous increases in ambient heat and particulate matter (smoke) are definitive early-warning precursors to active industrial fires. This condition bypasses typical single-sensor warnings to elevate the risk assessment immediately to HIGH or CRITICAL.

## 2. Limits and Caps

To prevent compounding rules from artificially inflating normal zones into false CRITICAL alarms, the sum of all compound bonuses is strictly capped:

$$\text{Applied Bonus} = \min(30.0, \text{Bonus}_{\text{compound}})$$
