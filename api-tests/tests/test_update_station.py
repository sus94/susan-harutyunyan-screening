"""PUT /stations/{id}: modifying a location."""

import pytest

from api.payloads import NONEXISTENT_ID, station_payload
from api.stations_client import describe


@pytest.mark.smoke
def test_update_station_returns_200_and_persists(client, station):
    """TC-API-016"""
    station_id, original = station
    changes = station_payload(
        external_id=f"{original['external_id']}_moved",
        name="QA Station (moved)",
        latitude=-33.8688,
        longitude=151.2093,
        altitude=58,
    )

    response = client.update(station_id, changes)

    assert response.status_code == 200, describe(response)
    stored = client.get(station_id).json()
    for field, value in changes.items():
        assert stored.get(field) == value, f"{field}: sent {value!r}, stored {stored.get(field)!r}"


@pytest.mark.negative
@pytest.mark.parametrize(
    "field, value",
    [
        ("latitude", 91),
        ("longitude", -181),
        ("latitude", "north"),
        ("name", ""),
        pytest.param("latitude", None, marks=pytest.mark.xfail(raises=AssertionError, reason="BUG-API-001: see api-tests/docs/bug-reports.md")),
    ],
)
def test_update_with_invalid_data_returns_400_and_keeps_station(client, station, field, value):
    """TC-API-017: a rejected update must not change the stored station."""
    station_id, original = station

    response = client.update(station_id, {**original, field: value})

    assert response.status_code == 400, describe(response)
    stored = client.get(station_id).json()
    assert stored[field] == original[field], f"{field} changed to {stored[field]!r} by a rejected update"


@pytest.mark.negative
def test_update_nonexistent_station_returns_404(client):
    """TC-API-018"""
    response = client.update(NONEXISTENT_ID, station_payload())

    assert response.status_code == 404, describe(response)


@pytest.mark.negative
@pytest.mark.xfail(raises=AssertionError, reason="BUG-API-002: see api-tests/docs/bug-reports.md")
def test_update_station_with_malformed_id_returns_400(client):
    """TC-API-024"""
    response = client.update("z" * 24, station_payload())

    assert response.status_code == 400, describe(response)
