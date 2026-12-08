# Weather Stations API – Bug Reports

**Project:** REST API Test Automation  
**API:** OpenWeatherMap Weather Stations API v3.0  
**Base URL:** https://api.openweathermap.org/data/3.0  
**API documentation:** https://openweathermap.org/stations

## Summary of Defects

| ID          | Title                                                                  | Severity | Priority | Test Case                          | Status |
| ----------- | ---------------------------------------------------------------------- | -------- | -------- | ---------------------------------- | ------ |
| BUG-API-001 | Missing or null latitude/longitude is saved as 0 instead of rejected   | Major    | High     | TC-API-007, TC-API-010, TC-API-017 | Open   |
| BUG-API-002 | 24-character non-hex station id returns 500 Internal Server Error      | Major    | Medium   | TC-API-015, TC-API-024, TC-API-025 | Open   |
| BUG-API-003 | Whitespace-only `name` and `external_id` are accepted                  | Minor    | Low      | TC-API-008                         | Open   |
| BUG-API-004 | POST returns the station id as `ID`; GET and PUT return it as `id`     | Minor    | Medium   | TC-API-003                         | Open   |

### Common Environment

Unless a report says otherwise, every defect was found in this environment:

- **Environment:** Production – https://api.openweathermap.org/data/3.0
- **Version:** 3.0
- **Account:** Free plan, authenticated with a valid API key (`appid` query parameter)
- **Client:** Python 3.14, `requests`; confirmed with `curl`
- **Found by:** pytest automated suite (`api-tests`)

In the requests below, `{API_KEY}` stands for a valid API key.

---

## BUG-API-001: Missing or null latitude/longitude is saved as 0 instead of rejected

**Severity:** Major  
**Priority:** High  
**Related Test Cases:** TC-API-007, TC-API-010, TC-API-017  
**Automated Tests:**

- `tests/test_create_station.py::test_create_station_missing_required_field_returns_400[latitude]` and `[longitude]`
- `tests/test_create_station.py::test_create_station_wrong_type_coordinate_returns_400[null-latitude]` and `[null-longitude]`
- `tests/test_update_station.py::test_update_with_invalid_data_returns_400_and_keeps_station[latitude-None]`

### Summary

`latitude` and `longitude` are required fields, but when either one is left out of the request body, or sent as `null`, the API creates (or updates) the station anyway and stores the coordinate as `0`. The station is placed on the equator or the prime meridian without any error. Other required fields (`external_id`, `name`) are correctly rejected with 400, and so are non-numeric values such as `"north"`.

### Steps to Reproduce

1. Send a station without `latitude`:

   ```http
   POST /data/3.0/stations?appid={API_KEY}
   Content-Type: application/json

   {"external_id": "QA_no_lat", "name": "QA Automation Station", "longitude": 44.5136, "altitude": 990}
   ```

2. Repeat with `"latitude": null`, and with `longitude` left out or `null` instead.
3. For an existing station, send `PUT /data/3.0/stations/{id}?appid={API_KEY}` with `"latitude": null`.
4. Read the station with `GET /data/3.0/stations/{id}?appid={API_KEY}`.

### Expected Result

- **400 Bad Request** with an error message naming the missing or invalid field (as for a missing `name`).
- No station is created, and an existing station is not changed.

### Actual Result

- **201 Created** for POST and **200 OK** for PUT.
- The missing coordinate is stored as `0`:

  ```json
  {"ID":"6b15c354adde3b0001345454", "external_id":"QA_12a822ddb67b", "name":"QA Automation Station",
   "latitude":0, "longitude":44.5136, "altitude":990, "rank":10, "source_type":5, ...}
  ```

### Impact

A client bug, such as a field name typo, quietly produces a station with a wrong location instead of an error. Weather data from that station is then linked to a point that can be thousands of kilometres away. `0` is also a valid coordinate, so the bad data cannot be told apart from good data afterwards.

---

## BUG-API-002: 24-character non-hex station id returns 500 Internal Server Error

**Severity:** Major  
**Priority:** Medium  
**Related Test Cases:** TC-API-015, TC-API-024, TC-API-025  
**Automated Tests:**

- `tests/test_read_station.py::test_get_station_with_malformed_id_returns_400[24-chars-non-hex]`
- `tests/test_update_station.py::test_update_station_with_malformed_id_returns_400`
- `tests/test_delete_station.py::test_delete_station_with_malformed_id_returns_400`

### Summary

Station ids are 24-character hexadecimal strings. A malformed id of a different length (for example `abc` or `12345`) is correctly rejected with 400. A malformed id that is exactly 24 characters long but is not hexadecimal causes a **500 Internal Server Error** on GET, PUT and DELETE.

### Steps to Reproduce

1. `GET /data/3.0/stations/zzzzzzzzzzzzzzzzzzzzzzzz?appid={API_KEY}`
2. `PUT /data/3.0/stations/zzzzzzzzzzzzzzzzzzzzzzzz?appid={API_KEY}` with a valid station body
3. `DELETE /data/3.0/stations/zzzzzzzzzzzzzzzzzzzzzzzz?appid={API_KEY}`

### Expected Result

- **400 Bad Request**, the same as for other malformed ids.

### Actual Result

- **500 Internal Server Error** for all three requests:

  ```json
  {"code":500001,"message":"wrong id"}
  ```

### Impact

Invalid client input is reported as a server failure. That makes monitoring and alerting noisy, and clients may retry a request that can never succeed. The server only checks the id's length, not its characters, before using it.

---

## BUG-API-003: Whitespace-only `name` and `external_id` are accepted

**Severity:** Minor  
**Priority:** Low  
**Related Test Case:** TC-API-008  
**Automated Tests:** `tests/test_create_station.py::test_create_station_blank_text_field_returns_400[whitespace-external_id]` and `[whitespace-name]`

### Summary

An empty `name` or `external_id` (`""`) is rejected with 400, but a value made only of spaces (`"   "`) is accepted and stored as-is.

### Steps to Reproduce

1. Send:

   ```http
   POST /data/3.0/stations?appid={API_KEY}
   Content-Type: application/json

   {"external_id": "QA_blank_name", "name": "   ", "latitude": 40.1811, "longitude": 44.5136, "altitude": 990}
   ```

2. Repeat with `"external_id": "   "` and a normal name.

### Expected Result

- **400 Bad Request**, the same as for an empty string.

### Actual Result

- **201 Created**, and the blank value is stored: `"name":"   "` / `"external_id":"   "`.

### Impact

Stations with blank names or ids can be created. They are impossible to identify in lists, and a blank `external_id` cannot be used to match the station to the client's own records.

---

## BUG-API-004: POST returns the station id as `ID`; GET and PUT return it as `id`

**Severity:** Minor  
**Priority:** Medium  
**Related Test Case:** TC-API-003  

### Summary

The same station resource comes back in different shapes from different endpoints. POST names the id field `ID` (upper case) and includes `user_id` and `source_type`. GET and PUT name it `id` and include neither of those fields.

### Steps to Reproduce

1. Create a station with `POST /data/3.0/stations?appid={API_KEY}` and a valid body.
2. Read it with `GET /data/3.0/stations/{id}?appid={API_KEY}`.
3. Compare the keys of the two responses.

### Expected Result

- Both responses describe the station with the same field names, including one id field (`id`).

### Actual Result

- POST keys: `ID`, `altitude`, `created_at`, `external_id`, `latitude`, `longitude`, `name`, `rank`, `source_type`, `updated_at`, `user_id`
- GET keys: `altitude`, `created_at`, `external_id`, `id`, `latitude`, `longitude`, `name`, `rank`, `updated_at`

### Impact

Clients must handle two field names for the same value. A client that reads `id` from the POST response gets nothing and cannot update or delete the station it just created. The test framework itself has to accept both names (`station_id_of()` in `api/stations_client.py`).
