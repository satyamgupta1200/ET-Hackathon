from app.services.trend_analyzer import analyze_trend
from app.models.risk_models import ScoredPoint

def test_trend_insufficient_data():
    points = [ScoredPoint(timestamp="", score=10.0) for _ in range(4)]
    res = analyze_trend("Z-1", points)
    assert res["classification"] == "STABLE"
    assert res["slope"] == 0.0

def test_trend_rising():
    # Sequence increasing monotonically: 10, 12, 14, 16, 18, 20
    points = [ScoredPoint(timestamp="", score=10.0 + 2.0 * i) for i in range(6)]
    res = analyze_trend("Z-1", points)
    assert res["classification"] == "RAPIDLY_RISING" # slope is 2.0 > 1.5
    assert res["slope"] > 1.5

def test_trend_falling():
    # Sequence decreasing: 20, 19, 18, 17, 16, 15
    points = [ScoredPoint(timestamp="", score=20.0 - 1.0 * i) for i in range(6)]
    res = analyze_trend("Z-1", points)
    assert res["classification"] == "FALLING" # slope is -1.0 < -0.5
    assert res["slope"] < -0.5

def test_trend_stable():
    # Flat sequence
    points = [ScoredPoint(timestamp="", score=15.0) for _ in range(6)]
    res = analyze_trend("Z-1", points)
    assert res["classification"] == "STABLE"
    assert res["slope"] == 0.0
