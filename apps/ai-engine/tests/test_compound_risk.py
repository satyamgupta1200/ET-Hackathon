import pytest
from app.services.compound_risk_detector import apply_compound_risk_rules
from app.models.risk_models import ZoneContext, SensorSnapshot

def create_context(sensors=None, maintenance_overdue=False, active_hot_work=False, is_restricted=False):
    return ZoneContext(
        zoneId="Z-1",
        zoneName="TestZone",
        requiresMask=False,
        isRestricted=is_restricted,
        machineStatus="OPERATIONAL",
        maintenanceOverdue=maintenance_overdue,
        activeHotWork=active_hot_work,
        recentViolationCount=0,
        sensors=sensors or [],
        historicalScores=[]
    )

def test_compound_risk_no_match():
    ctx = create_context()
    final_score, reasons = apply_compound_risk_rules(ctx, 40.0)
    assert final_score == 40.0
    assert len(reasons) == 0

def test_compound_risk_temp_smoke():
    temp_sensor = SensorSnapshot(
        sensorId="S-1", type="TEMPERATURE", value=80.0, warningThreshold=50.0, criticalThreshold=70.0, timestamp=""
    )
    smoke_sensor = SensorSnapshot(
        sensorId="S-2", type="SMOKE", value=0.9, warningThreshold=0.2, criticalThreshold=0.6, timestamp=""
    )
    ctx = create_context(sensors=[temp_sensor, smoke_sensor])
    final_score, reasons = apply_compound_risk_rules(ctx, 40.0)
    # Adds +25pts
    assert final_score == 65.0
    assert "Fire Precursor" in reasons[0]

def test_compound_risk_capped():
    # Trigger gas in restricted area (+20) and temp+smoke (+25) -> bonus is +45, but capped at +30
    gas_sensor = SensorSnapshot(
        sensorId="S-3", type="GAS", value=80.0, warningThreshold=50.0, criticalThreshold=70.0, timestamp=""
    )
    temp_sensor = SensorSnapshot(
        sensorId="S-1", type="TEMPERATURE", value=80.0, warningThreshold=50.0, criticalThreshold=70.0, timestamp=""
    )
    smoke_sensor = SensorSnapshot(
        sensorId="S-2", type="SMOKE", value=0.9, warningThreshold=0.2, criticalThreshold=0.6, timestamp=""
    )
    ctx = create_context(sensors=[gas_sensor, temp_sensor, smoke_sensor], is_restricted=True)
    final_score, reasons = apply_compound_risk_rules(ctx, 10.0)
    # Adds capped bonus (+30) -> final score 40.0
    assert final_score == 40.0
    assert len(reasons) == 2
