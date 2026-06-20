from graphviz import Digraph

g = Digraph(
    "ExcelFileDB",
    filename="excel_file_db_uml",
    format="png"
)

g.attr(rankdir="LR")
g.attr("node", shape="record")

# Tables
g.node(
    "file_types",
    """{
    file_types|
    id : INTEGER PK\l
    excel_file_type : TEXT UNIQUE\l
    }"""
)

g.node(
    "file_info",
    """{
    file_info|
    id : INTEGER PK\l
    owner_id : INTEGER FK\l
    file_abs_path : TEXT\l
    nickname : TEXT\l
    currency : TEXT\l
    file_type_id : INTEGER FK\l
    is_shared : BOOLEAN,
    }"""
)

g.node(
    "column_labels",
    """{
    column_labels|
    id : INTEGER PK\l
    column_label : TEXT UNIQUE\l
    }"""
)

g.node(
    "file_columns",
    """{
    file_columns|
    id : INTEGER PK\l
    file_info_id : INTEGER FK\l
    column_number : INTEGER\l
    column_label_id : INTEGER FK\l
    }"""
)

# Relationships
g.edge("file_types", "file_info", label="1 : N")
g.edge("file_info", "file_columns", label="1 : N")
g.edge("file_column_labels", "file_columns", label="1 : N")

g.render(cleanup=True)

print("Generated: excel_file_db_uml.png")