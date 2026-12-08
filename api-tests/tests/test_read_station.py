"""GET /stations and GET /stations/{id}."""

import pytest

from api.payloads import NONEXISTENT_ID
from api.stations_client import describe


@pytest.mark.smoke
def test_list_stations_includes_created_station(client, station):
    """TC-API-012"""
    station_id, payload = station

    response = client.list_stations()

    assert response.status_code == 200, describe(response)
    stations = response.json()
    assert isinstance(stations, list), describe(response)
    match = [s for s in stations if s.get("id") == station_id]
    assert len(match) == 1, f"station {station_id} not listed exactly once"
    for field in ("external_id", "name", "latitude", "longitude", "altitude"):
        assert match[0].get(field) == payload[field], f"{field}: {match[0]}"


def test_get_station_by_id_returns_200(client, station):
    """TC-API-013"""
    station_id, payload = station

    response = client.get(station_id)

    assert response.status_code == 200, describe(response)
    body = response.json()
    assert isinstance(body, dict), describe(response)
    assert body.get("id") == station_id, describe(response)
    for field in ("external_id", "name", "latitude", "longitude", "altitude"):
        assert body.get(field) == payload[field], f"{field}: {describe(response)}"


@pytest.mark.negative
def test_get_nonexistent_station_returns_404(client):
    """TC-API-014"""
    response = client.get(NONEXISTENT_ID)
    assert response.status_code == 404, describe(response)
    assert response.json()['message'] == 'Station not found'


@pytest.mark.negative
@pytest.mark.parametrize(
    "bad_id",
    [
        "abc",
        "12345",
        pytest.param(
            "zzzzzzzzzzzzzzzzzzzzzzzz",
            id="24-chars-non-hex",
            marks=pytest.mark.xfail(raises=AssertionError, reason="BUG-API-002: see api-tests/docs/bug-reports.md"),
        ),
    ],
)
def test_get_station_with_malformed_id_returns_400(client, bad_id):
    """TC-API-015"""
    response = client.get(bad_id)

    assert response.status_code == 400, describe(response)
