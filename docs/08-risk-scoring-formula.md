# Risk Scoring Calculations Documentation

This document explains the mathematical formulas used by the SafeVision AI scoring engine to compute real-time risk values.

## Formula Overview

The risk score $R$ for any zone is defined as:

$$R = S_{sensor} + M_{penalty} + V_{penalty}$$

Where the parameters are bounded such that:

$$0.0 \le R \le 100.0$$

### 1. Sensor Deviation Contribution ($S_{sensor}$)
The sensor deviation is normalized and scaled between `warningThreshold` and `criticalThreshold`:

- If $Value \le Warning$, $Deviation = 0.0$
- If $Value \ge Critical$, $Deviation = 1.0$
- Otherwise, $Deviation = \frac{Value - Warning}{Critical - Warning}$

The weighted deviation sum is computed using sensor weights (e.g., Gas = 0.35, Temp = 0.20, Smoke = 0.25) and scaled to a maximum of **50 points**:

$$S_{sensor} = \frac{\sum (Weight_i \times Deviation_i)}{\sum Weight_i} \times 50$$

### 2. Machine Penalty ($M_{penalty}$)
Adds point penalty based on machine state indicators:
- `DEGRADED`: +10 points
- `DOWN`: +20 points

### 3. Violation Penalty ($V_{penalty}$)
Each recent visual security violation adds +5 points, capped at a maximum of **15 points**.

### 4. Compound Interaction Bonuses
Special combination bonuses add additional weight before capping the final score at 100 (capped at a max +30 point bonus):
- Gas elevated in restricted area: +20 points
- Temperature + Smoke concurrently elevated: +25 points
- Elevated vibration + overdue maintenance + active hot work: +15 points
