import pytest
from app.services.risk_scoring import compute_zone_score
from app.models.risk_models import ZoneContext, SensorSnapshot

def create_context(sensors=None, machine_status="OPERATIONAL", violations=0):
    return ZoneContext(
        zoneId="Z-1",
        zoneName="TestZone",
        requiresMask=False,
        isRestricted=False,
        machineStatus=machine_status,
        maintenanceOverdue=False,
        activeHotWork=False,
        recentViolationCount=violations,
        sensors=sensors or [],
        historicalScores=[]
    )

@pytest.mark.parametrize("violations,expected_min", [
    (0, 0.0),
    (1, 5.0),
    (2, 10.0),
    (3, 15.0),
    (4, 15.0)  # capped at 15
])
def test_monotonicity_violations(violations, expected_min):
    ctx = create_context(violations=violations)
    res = compute_zone_score(ctx)
    expect_score = res.score
    expect_breakdown = res.breakdown
    assert expect_score >= expected_min
    assert expect_breakdown["violation_penalty"] == min(15.0, violations * 5.0)

def test_known_high_risk_score():
    # Down machine + multiple violations + high sensor deviation
    high_temp_sensor = SensorSnapshot(
        sensorId="S-1",
        type="GAS",
        value=90.0,
        warningThreshold=50.0,
        criticalThreshold=80.0,
        timestamp="2026-07-22T00:00:00Z"
    )
    ctx = create_context(
        sensors=[high_temp_sensor],
        machine_status="DOWN",
        violations=3
    )
    res = compute_zone_score(ctx)
    # sensor_contribution should be 50.0 since value (90) >= critical (80)
    # machine status DOWN adds 20.0
    # 3 violations adds 15.0
    # Total score = 50 + 20 + 15 = 85
    assert res.score == 85.0
    assert res.level == "CRITICAL"
