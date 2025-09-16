import json

# Load the schema JSON file
with open("oracle_schema.json") as f:
    schema = json.load(f)

# Open output file for writing
with open("table_schema_chunks.txt", "w") as out_file:
    for table_name, columns in schema.items():
        columns_str = ", ".join(columns)
        chunk = f"Table: {table_name}\nColumns: {columns_str}\n"
        out_file.write(chunk + "\n---\n")  # Separator for readability

print("All table schema chunks saved to table_schema_chunks.txt")
