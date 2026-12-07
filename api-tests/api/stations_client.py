"""Thin client for the OpenWeatherMap Weather Stations API (v3.0).

Docs: https://openweathermap.org/stations
"""

import re
import warnings
from urllib.parse import quote

import requests

DEFAULT_TIMEOUT = 15
MAX_BODY_CHARS = 500


class StationsClient:
    """Wraps /stations endpoints. Returns raw `requests.Response` objects so tests
    can assert on status codes, headers and bodies themselves."""

    def __init__(self, base_url, api_key=None, timeout=DEFAULT_TIMEOUT):
        self.base_url = base_url.rstrip("/")
        # None sends no `appid` at all (used by the unauthorized-access tests).
        self.api_key = api_key
        self.timeout = timeout
        self.session = requests.Session()
        self.created_ids = []  # every station this client created, for teardown

    def _url(self, station_id=None):
        url = f"{self.base_url}/stations"
        if station_id is None:
            return url
        # Encode so ids like "a/b" or "a?b" hit /stations/{id}, not another path.
        return f"{url}/{quote(str(station_id), safe='')}"

    def _request(self, method, station_id=None, **kwargs):
        params = dict(kwargs.pop("params", None) or {})
        if self.api_key is not None:
            params.setdefault("appid", self.api_key)
        try:
            return self.session.request(
                method, self._url(station_id), params=params, timeout=self.timeout, **kwargs
            )
        except requests.RequestException as exc:
            # Network errors embed the full URL, key included, in their message.
            raise type(exc)(
                redact(str(exc)), request=exc.request, response=exc.response
            ) from None

    def _track(self, response):
        """Remember any station a POST created, whatever the body or status says,
        so a contract bug (200 instead of 201, 2xx on a bad payload) never leaks."""
        if not response.ok:
            return
        try:
            new_id = station_id_of(response.json())
        except ValueError:
            return
        if new_id:
            self.created_ids.append(new_id)

    # --- CRUD -----------------------------------------------------------

    def create(self, payload):
        response = self._request("POST", json=payload)
        self._track(response)
        return response

    def create_raw(self, body, content_type="application/json"):
        """POST an arbitrary (possibly malformed) body."""
        response = self._request("POST", data=body, headers={"Content-Type": content_type})
        self._track(response)
        return response

    def list_stations(self):
        return self._request("GET")

    def get(self, station_id):
        return self._request("GET", station_id)

    def update(self, station_id, payload):
        return self._request("PUT", station_id, json=payload)

    def delete(self, station_id):
        response = self._request("DELETE", station_id)
        if response.status_code in (204, 404) and station_id in self.created_ids:
            self.created_ids.remove(station_id) 
        return response

    def cleanup(self):
        """Delete every station still tracked: a backstop for anything per-test
        teardown missed. Failures are reported so leaks are visible."""
        for sid in self.created_ids[:]:  # delete() removes ids as it goes
            try:
                response = self.delete(sid)
            except requests.RequestException as exc:
                warnings.warn(f"cleanup: could not delete station {sid}: {exc}")
                continue
            if response.status_code not in (204, 404):
                warnings.warn(f"cleanup: could not delete station {sid}: {describe(response)}")
        self.created_ids.clear()
        self.session.close()


def station_id_of(body):
    """POST returns the id as `ID`, GET/PUT as `id` (BUG-API-004). Accept either so
    teardown never leaks stations; TC-API-003 asserts the contract separately."""
    if not isinstance(body, dict):
        return None
    return body.get("id") or body.get("ID")


_APPID = re.compile(r"(appid=)[^&\s]+")


def redact(text):
    """Mask the API key wherever an `appid=...` query parameter appears."""
    return _APPID.sub(r"\1***", text)


def _truncate(text):
    return text if len(text) <= MAX_BODY_CHARS else text[:MAX_BODY_CHARS] + "…"


def describe(response):
    """One-line request/response summary for assertion messages, API key redacted."""
    req = response.request
    parts = [f"{req.method} {redact(req.url)}"]
    if req.body:
        sent = req.body.decode("utf-8", "replace") if isinstance(req.body, bytes) else str(req.body)
        parts.append(f"body={_truncate(sent)}")
    parts.append(f"-> {response.status_code} {_truncate(response.text)}")
    return " ".join(parts)
