import oracledb
import json

# Oracle DB connection details
username = "SCPOMGR"
password = "SCPOMGR"
hostname = "65.20.86.131"
port = 1521
sid = "test"

# Build DSN string for connection (using SID)
dsn = f"{hostname}:{port}/{sid}"

# Connect to Oracle DB using thin mode (no Instant Client needed)
conn = oracledb.connect(user=username, password=password, dsn=dsn, mode=oracledb.DEFAULT_AUTH)

cursor = conn.cursor()

# Query to get all tables and columns for your schema
query = """
SELECT table_name, column_name, data_type
FROM all_tab_columns
WHERE owner = :owner
ORDER BY table_name, column_id
"""

owner = username.upper()

cursor.execute(query, owner=owner)

schema = {}

for table_name, column_name, data_type in cursor.fetchall():
    table_name = table_name.lower()
    col_desc = f"{column_name} ({data_type})"
    if table_name not in schema:
        schema[table_name] = []
    schema[table_name].append(col_desc)

cursor.close()
conn.close()

# Save schema to JSON file
with open("oracle_schema.json", "w") as f:
    json.dump(schema, f, indent=2)

print("Schema extracted and saved to oracle_schema.json")
