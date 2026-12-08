# Weather Stations API – Test Cases

**Project:** REST API Test Automation  
**API:** OpenWeatherMap Weather Stations API v3.0  
**Base URL:** https://api.openweathermap.org/data/3.0  
**API documentation:** https://openweathermap.org/stations  

## Overview

The Weather Stations API lets a user register weather stations, which are named locations with coordinates, and then read, modify and delete them. These test cases cover creating, reading, updating and deleting stations with valid data, invalid data and edge cases, and access without a valid API key.

**HTTP response codes covered:** 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized, 404 Not Found.

### Common Preconditions

Unless a test case says otherwise:

- A valid API key is sent as the `appid` query parameter.
- Request bodies are JSON (`Content-Type: application/json`).
- A **valid station** body contains:

  ```json
  {
    "external_id": "QA_<unique>",
    "name": "QA Automation Station",
    "latitude": 40.1811,
    "longitude": 44.5136,
    "altitude": 990
  }
  ```

  Every test uses a unique `external_id`. Every station a test creates is deleted when the run ends.

- A **nonexistent id** is a well-formed id that belongs to no station: `000000000000000000000000`.

### Summary

| ID         | Title                                                         | Priority | Type     | Expected Code | Status (2026-12-06)  |
| ---------- | ------------------------------------------------------------- | -------- | -------- | ------------- | -------------------- |
| TC-API-001 | Create a station with valid data and verify it is stored      | Critical | Positive | 201, 200      | Pass                 |
| TC-API-003 | Create and read responses use the same id field               | Medium   | Contract | 201, 200      | Fail – BUG-API-004   |
| TC-API-004 | Create a station with boundary coordinates                    | High     | Edge     | 201           | Pass                 |
| TC-API-005 | Create a station without the optional altitude                | Medium   | Positive | 201           | Pass                 |
| TC-API-006 | Station name with special characters is preserved             | Medium   | Edge     | 201, 200      | Pass                 |
| TC-API-007 | Create a station with a required field missing                | High     | Negative | 400           | Fail – BUG-API-001   |
| TC-API-008 | Create a station with a blank name or external id             | Medium   | Negative | 400           | Fail – BUG-API-003   |
| TC-API-009 | Create a station with out-of-range coordinates                | High     | Negative | 400           | Pass                 |
| TC-API-010 | Create a station with wrong-type or null coordinates          | High     | Negative | 400           | Fail – BUG-API-001   |
| TC-API-011 | Create a station with a malformed request body                | Medium   | Negative | 400           | Pass                 |
| TC-API-012 | List stations includes the created station                    | High     | Positive | 200           | Pass                 |
| TC-API-013 | Get a station by id                                           | High     | Positive | 200           | Pass                 |
| TC-API-014 | Get a nonexistent station                                     | Medium   | Negative | 404           | Pass                 |
| TC-API-015 | Get a station with a malformed id                             | Medium   | Negative | 400           | Fail – BUG-API-002   |
| TC-API-016 | Update a station with valid data                              | Critical | Positive | 200           | Pass                 |
| TC-API-017 | Update a station with invalid data                            | High     | Negative | 400           | Fail – BUG-API-001   |
| TC-API-018 | Update a nonexistent station                                  | Medium   | Negative | 404           | Pass                 |
| TC-API-024 | Update a station with a malformed id                          | Medium   | Negative | 400           | Fail – BUG-API-002   |
| TC-API-019 | Delete a station                                              | Critical | Positive | 204, 404      | Pass                 |
| TC-API-020 | Delete the same station twice                                 | Medium   | Negative | 404           | Pass                 |
| TC-API-021 | Delete a nonexistent station                                  | Medium   | Negative | 404           | Pass                 |
| TC-API-025 | Delete a station with a malformed id                          | Medium   | Negative | 400           | Fail – BUG-API-002   |
| TC-API-022 | Requests without a valid API key are rejected                 | Critical | Security | 401           | Pass                 |
| TC-API-023 | Rejected unauthorized create does not store a station         | High     | Security | 401           | Pass                 |

A failing case fails only on the data rows its bug affects. The other rows of that case pass.

---

## 1. Create Station – `POST /stations`

### TC-API-001: Create a station with valid data and verify it is stored

**Priority:** Critical  
**Type:** Positive  
**Automated Test:** `tests/test_create_station.py::test_create_station_with_valid_data_is_persisted`

**Test Steps:**

1. Send `POST /stations` with a valid station body.
2. Send `GET /stations/{id}` with the id from the response.

**Expected Result:**

- Step 1 returns **201 Created**.
- The step 1 response contains the new station's id.
- `external_id`, `name`, `latitude`, `longitude` and `altitude` in the step 1 response equal the values sent.
- Step 2 returns **200 OK**.
- Every field returned by GET equals the value sent in step 1.

### TC-API-003: Create and read responses use the same id field

**Priority:** Medium  
**Type:** Contract  
**Automated Test:** `tests/test_create_station.py::test_create_response_uses_same_id_key_as_get`  
**Known Bug:** BUG-API-004

**Test Steps:**

1. Send `POST /stations` with a valid station body.
2. Send `GET /stations/{id}` for the new station.
3. Compare the id field names in the two responses.

**Expected Result:**

- Both responses name the id field the same way (`id`).

### TC-API-004: Create a station with boundary coordinates

**Priority:** High  
**Type:** Edge case  
**Automated Test:** `tests/test_create_station.py::test_create_station_with_boundary_coordinates`

**Test Data:**

| Case               | latitude  | longitude   |
| ------------------ | --------- | ----------- |
| max                | 90        | 180         |
| min                | -90       | -180        |
| zero               | 0         | 0           |
| near-max-precision | 89.999999 | -179.999999 |

**Test Steps:**

1. For each row, send `POST /stations` with a valid body using that latitude and longitude.

**Expected Result:**

- Status is **201 Created**.
- The response returns the coordinates exactly as sent, without rounding.

### TC-API-005: Create a station without the optional altitude

**Priority:** Medium  
**Type:** Positive  
**Automated Test:** `tests/test_create_station.py::test_create_station_without_optional_altitude`

**Test Steps:**

1. Send `POST /stations` with a valid body that has no `altitude` field.

**Expected Result:**

- Status is **201 Created**.

### TC-API-006: Station name with special characters is preserved

**Priority:** Medium  
**Type:** Edge case  
**Automated Test:** `tests/test_create_station.py::test_create_station_preserves_name`

**Test Data:** `Երևան Station` (Armenian script), `Station 🌦️` (emoji), `O'Brien & Sons <Weather>` (quote, ampersand, angle brackets), a 255-character name.

**Test Steps:**

1. For each name, send `POST /stations` with a valid body using that name.
2. Send `GET /stations/{id}` for the new station.

**Expected Result:**

- Step 1 returns **201 Created**.
- The name returned by GET is identical to the name sent: no truncation, escaping or encoding changes.

### TC-API-007: Create a station with a required field missing

**Priority:** High  
**Type:** Negative  
**Automated Test:** `tests/test_create_station.py::test_create_station_missing_required_field_returns_400`  
**Known Bug:** BUG-API-001 (rows `latitude` and `longitude`)

**Test Data:** In turn, leave out `external_id`, `name`, `latitude` or `longitude`.

**Test Steps:**

1. For each field, send `POST /stations` with a valid body that has that field removed.

**Expected Result:**

- Status is **400 Bad Request**.
- No station is created.

### TC-API-008: Create a station with a blank name or external id

**Priority:** Medium  
**Type:** Negative  
**Automated Test:** `tests/test_create_station.py::test_create_station_blank_text_field_returns_400`  
**Known Bug:** BUG-API-003 (rows with a whitespace-only value)

**Test Data:** For `external_id` and for `name`, try an empty string `""` and a whitespace-only string `"   "`.

**Test Steps:**

1. For each combination, send `POST /stations` with a valid body using that value.

**Expected Result:**

- Status is **400 Bad Request**.
- No station is created.

### TC-API-009: Create a station with out-of-range coordinates

**Priority:** High  
**Type:** Negative  
**Automated Test:** `tests/test_create_station.py::test_create_station_out_of_range_coordinate_returns_400`

**Test Data:**

| Field     | Values                       |
| --------- | ---------------------------- |
| latitude  | 90.0001, -90.0001, 1000      |
| longitude | 180.0001, -180.0001, 1000    |

**Test Steps:**

1. For each value, send `POST /stations` with a valid body using that value.

**Expected Result:**

- Status is **400 Bad Request**.
- No station is created.

### TC-API-010: Create a station with wrong-type or null coordinates

**Priority:** High  
**Type:** Negative  
**Automated Test:** `tests/test_create_station.py::test_create_station_wrong_type_coordinate_returns_400`  
**Known Bug:** BUG-API-001 (rows `null-latitude` and `null-longitude`)

**Test Data:**

- For `latitude`, `longitude` and `altitude`: a string (`"north"`), a boolean (`true`) and a list (`[1, 2]`).
- For `latitude` and `longitude`: `null`.
- `altitude: null` is not tested. Altitude is optional, so treating `null` as "not given" is acceptable.

**Test Steps:**

1. For each value, send `POST /stations` with a valid body using that value.

**Expected Result:**

- Status is **400 Bad Request**.
- No station is created.

### TC-API-011: Create a station with a malformed request body

**Priority:** Medium  
**Type:** Negative  
**Automated Test:** `tests/test_create_station.py::test_create_station_malformed_body_returns_400`

**Test Data:** Truncated JSON (`{"external_id": "QA_bad", "name": `), an empty body, a JSON array (`[]`) and plain text (`not json`).

**Test Steps:**

1. For each body, send `POST /stations` with `Content-Type: application/json` and that body.

**Expected Result:**

- Status is **400 Bad Request**.

---

## 2. Read Stations – `GET /stations`, `GET /stations/{id}`

### TC-API-012: List stations includes the created station

**Priority:** High  
**Type:** Positive  
**Automated Test:** `tests/test_read_station.py::test_list_stations_includes_created_station`

**Preconditions:**

- A station has been created.

**Test Steps:**

1. Send `GET /stations`.

**Expected Result:**

- Status is **200 OK**.
- The response is a JSON array.
- The created station appears in it exactly once, with the `external_id` it was created with.

### TC-API-013: Get a station by id

**Priority:** High  
**Type:** Positive  
**Automated Test:** `tests/test_read_station.py::test_get_station_by_id_returns_200`

**Preconditions:**

- A station has been created.

**Test Steps:**

1. Send `GET /stations/{id}`.

**Expected Result:**

- Status is **200 OK**.
- `Content-Type` is `application/json`.
- The returned station has the requested id.

### TC-API-014: Get a nonexistent station

**Priority:** Medium  
**Type:** Negative  
**Automated Test:** `tests/test_read_station.py::test_get_nonexistent_station_returns_404`

**Test Steps:**

1. Send `GET /stations/000000000000000000000000`.

**Expected Result:**

- Status is **404 Not Found**.

### TC-API-015: Get a station with a malformed id

**Priority:** Medium  
**Type:** Negative  
**Automated Test:** `tests/test_read_station.py::test_get_station_with_malformed_id_returns_400`  
**Known Bug:** BUG-API-002 (row `24-chars-non-hex`)

**Test Data:** `abc`, `12345`, `zzzzzzzzzzzzzzzzzzzzzzzz` (24 characters, not hexadecimal).

**Test Steps:**

1. For each id, send `GET /stations/{id}`.

**Expected Result:**

- Status is **400 Bad Request**, never 5xx.

---

## 3. Update Station – `PUT /stations/{id}`

### TC-API-016: Update a station with valid data

**Priority:** Critical  
**Type:** Positive  
**Automated Test:** `tests/test_update_station.py::test_update_station_returns_200_and_persists`

**Preconditions:**

- A station has been created.

**Test Steps:**

1. Send `PUT /stations/{id}` with a valid body that changes every field, for example `external_id: "<original>_moved"`, `name: "QA Station (moved)"`, `latitude: -33.8688`, `longitude: 151.2093`, `altitude: 58`.
2. Send `GET /stations/{id}`.

**Expected Result:**

- Step 1 returns **200 OK**.
- GET returns the new values for every field.

### TC-API-017: Update a station with invalid data

**Priority:** High  
**Type:** Negative  
**Automated Test:** `tests/test_update_station.py::test_update_with_invalid_data_returns_400_and_keeps_station`  
**Known Bug:** BUG-API-001 (row `latitude-None`)

**Preconditions:**

- A station has been created.

**Test Data:** In turn, `latitude: 91`, `longitude: -181`, `latitude: "north"`, `name: ""`, `latitude: null`. Each is sent with the station's other original values.

**Test Steps:**

1. For each value, send `PUT /stations/{id}` with the invalid body.
2. Send `GET /stations/{id}`.

**Expected Result:**

- Step 1 returns **400 Bad Request**.
- The station is unchanged: the field still has its original value.

### TC-API-018: Update a nonexistent station

**Priority:** Medium  
**Type:** Negative  
**Automated Test:** `tests/test_update_station.py::test_update_nonexistent_station_returns_404`

**Test Steps:**

1. Send `PUT /stations/000000000000000000000000` with a valid station body.

**Expected Result:**

- Status is **404 Not Found**.

### TC-API-024: Update a station with a malformed id

**Priority:** Medium  
**Type:** Negative  
**Automated Test:** `tests/test_update_station.py::test_update_station_with_malformed_id_returns_400`  
**Known Bug:** BUG-API-002

**Test Steps:**

1. Send `PUT /stations/zzzzzzzzzzzzzzzzzzzzzzzz` with a valid station body.

**Expected Result:**

- Status is **400 Bad Request**, never 5xx.

---

## 4. Delete Station – `DELETE /stations/{id}`

### TC-API-019: Delete a station

**Priority:** Critical  
**Type:** Positive  
**Automated Test:** `tests/test_delete_station.py::test_delete_station_returns_204_and_removes_it`

**Preconditions:**

- A station has been created.

**Test Steps:**

1. Send `DELETE /stations/{id}`.
2. Send `GET /stations/{id}`.
3. Send `GET /stations`.

**Expected Result:**

- Step 1 returns **204 No Content** with an empty body.
- Step 2 returns **404 Not Found**.
- The deleted station is not in the list from step 3.

### TC-API-020: Delete the same station twice

**Priority:** Medium  
**Type:** Negative  
**Automated Test:** `tests/test_delete_station.py::test_delete_station_twice_returns_404`

**Preconditions:**

- A station has been created.

**Test Steps:**

1. Send `DELETE /stations/{id}`.
2. Send `DELETE /stations/{id}` again.

**Expected Result:**

- Step 1 returns **204 No Content**.
- Step 2 returns **404 Not Found**.

### TC-API-021: Delete a nonexistent station

**Priority:** Medium  
**Type:** Negative  
**Automated Test:** `tests/test_delete_station.py::test_delete_nonexistent_station_returns_404`

**Test Steps:**

1. Send `DELETE /stations/000000000000000000000000`.

**Expected Result:**

- Status is **404 Not Found**.

### TC-API-025: Delete a station with a malformed id

**Priority:** Medium  
**Type:** Negative  
**Automated Test:** `tests/test_delete_station.py::test_delete_station_with_malformed_id_returns_400`  
**Known Bug:** BUG-API-002

**Test Steps:**

1. Send `DELETE /stations/zzzzzzzzzzzzzzzzzzzzzzzz`.

**Expected Result:**

- Status is **400 Bad Request**, never 5xx.

---

## 5. Authorization

### TC-API-022: Requests without a valid API key are rejected

**Priority:** Critical  
**Type:** Security  
**Automated Test:** `tests/test_auth.py::test_request_without_valid_key_returns_401`  
**Note:** Runs without a configured API key.

**Test Data:**

- Key: no `appid` parameter; and an invalid key (`0123456789abcdef0123456789abcdef`).
- Requests: `POST /stations`, `GET /stations`, `GET /stations/{id}`, `PUT /stations/{id}`, `DELETE /stations/{id}`.

**Test Steps:**

1. Send each request with each kind of key (10 combinations).

**Expected Result:**

- Status is **401 Unauthorized**.
- The JSON body contains `"cod": 401`.

### TC-API-023: Rejected unauthorized create does not store a station

**Priority:** High  
**Type:** Security  
**Automated Test:** `tests/test_auth.py::test_unauthorized_create_does_not_store_station`

**Test Steps:**

1. Send `POST /stations` with a valid body and an invalid API key.
2. Send `GET /stations` with a valid API key.

**Expected Result:**

- Step 1 returns **401 Unauthorized**.
- No station with the `external_id` from step 1 appears in the list.
