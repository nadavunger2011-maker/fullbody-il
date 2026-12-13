# Impact sync

- Send event date filters as whole-second ISO timestamps because the Actions endpoint rejects fractional seconds.
- Map live report aliases explicitly and save Sub ID clicks only when the report provides a date; never invent daily allocation or currency.
- Report upstream failures with endpoint templates, HTTP status and fixed error categories only, because response bodies can contain credentials or customer data.