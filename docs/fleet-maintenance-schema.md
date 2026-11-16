# Fleet maintenance schema

## Normalization from `fleet_raw_maintenance`

The raw row repeats mechanic, vehicle, and service-type details for every service, while
`parts_replaced_list` stores multiple values in one field. These repeated values create
update anomalies and make individual parts difficult to query.

The relevant dependencies are:

- `vehicle_vin -> vehicle_model, license_plate`
- `mechanic_id -> mechanic_name, mechanic_phone` (`mechanic_id` is introduced so names do not have to be unique)
- `service_type_id -> service_type_description` (`service_type_id` is introduced as the service-type key)
- `maintenance_id -> vehicle_vin, mechanic_id, service_type_id, service_date, parts_cost, labor_cost, total_service_cost`
- `part_used_id -> maintenance_log_id, part_name`

In the flat table, vehicle attributes are transitively dependent on `maintenance_id`
through `vehicle_vin`. Mechanic and service-type descriptions are also repeated in
service rows. The separate `parts_used` rows remove the repeating parts group.

The schema decomposes those dependencies into five tables:

1. `vehicles`: one row per VIN, with a unique license plate and current availability.
2. `mechanics`: mechanic identity and phone.
3. `service_types`: reusable service descriptions.
4. `maintenance_logs`: service event, foreign keys, costs, and completion status.
5. `parts_used`: one row per replaced part and maintenance event.

Every non-key attribute belongs to the key of its table, the tables contain no repeating
groups, and vehicle/mechanic/service-type details are not transitively stored in a
maintenance log. This yields a 3NF design within the five-table limit.

`parts_cost` and `labor_cost` are monetary values on a maintenance event. The service
layer always computes `total_service_cost` from those values. VINs and license plates
are stored uppercase. Creating active maintenance marks the vehicle `In Service`;
completing or deleting the last active log marks it `Available`.

## API resources

- `GET|POST /api/vehicles`
- `GET|PUT|PATCH|DELETE /api/vehicles/{vehicle}`
- `GET|POST /api/maintenance-logs`
- `GET|PUT|PATCH|DELETE /api/maintenance-logs/{maintenance_log}`

Maintenance log payloads may include `parts_used` as an array of part-description
strings. Supply `parts_used` on update to replace the part list; omit it to leave it
unchanged. Logs start as `in_progress` unless `status: completed` is provided.
