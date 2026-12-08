"""DELETE /stations/{id}: removing a location."""

import pytest

from api.payloads import NONEXISTENT_ID
from api.stations_client import describe, station_id_of


@pytest.mark.smoke
def test_delete_station_returns_204_and_removes_it(client, station):
    """TC-API-019"""
    station_id, _ = station
    response = client.delete(station_id)

    assert response.status_code == 204, describe(response)
    assert response.content == b""
    assert client.get(station_id).status_code == 404
    assert station_id not in [station_id_of(s) for s in client.list_stations().json()]


@pytest.mark.negative
def test_delete_station_twice_returns_404(client, station):
    """TC-API-020"""
    station_id, _ = station
    assert client.delete(station_id).status_code == 204

    response = client.delete(station_id)

    assert response.status_code == 404, describe(response)


@pytest.mark.negative
def test_delete_nonexistent_station_returns_404(client):
    """TC-API-021"""
    response = client.delete(NONEXISTENT_ID)

    assert response.status_code == 404, describe(response)


@pytest.mark.negative
@pytest.mark.xfail(raises=AssertionError, reason="BUG-API-002: see api-tests/docs/bug-reports.md")
def test_delete_station_with_malformed_id_returns_400(client):
    """TC-API-025"""
    response = client.delete("z" * 24)

    assert response.status_code == 400, describe(response)
