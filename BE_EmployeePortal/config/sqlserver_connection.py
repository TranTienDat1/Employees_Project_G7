import os


def get_sqlserver_conn():
    driver = os.getenv("SQLSERVER_BACKEND", "pymssql").lower()
    if driver == "pyodbc":
        return _get_pyodbc_conn()
    return _get_pymssql_conn()


def _get_pymssql_conn():
    import pymssql

    return pymssql.connect(
        server=os.getenv("SQLSERVER_HOST", "127.0.0.1"),
        port=int(os.getenv("SQLSERVER_PORT", "1433")),
        user=os.getenv("SQLSERVER_USER", "sa"),
        password=os.getenv("SQLSERVER_PASSWORD", "123456"),
        database=os.getenv("SQLSERVER_DATABASE", "HUMAN_2025"),
        login_timeout=int(os.getenv("SQLSERVER_TIMEOUT", "5")),
        timeout=int(os.getenv("SQLSERVER_TIMEOUT", "5")),
    )


def _get_pyodbc_conn():
    import pyodbc

    server = os.getenv("SQLSERVER_HOST", "tcp:127.0.0.1,1433")
    database = os.getenv("SQLSERVER_DATABASE", "HUMAN_2025")
    username = os.getenv("SQLSERVER_USER", "sa")
    password = os.getenv("SQLSERVER_PASSWORD", "123456")
    timeout = int(os.getenv("SQLSERVER_TIMEOUT", "5"))

    drivers = [
        os.getenv("SQLSERVER_DRIVER"),
        "ODBC Driver 18 for SQL Server",
        "ODBC Driver 17 for SQL Server",
        "SQL Server",
    ]
    drivers = [driver for driver in drivers if driver]

    last_error = None
    for driver in drivers:
        conn_str = (
            f"DRIVER={{{driver}}};"
            f"SERVER={server};"
            f"DATABASE={database};"
            f"UID={username};"
            f"PWD={password};"
            "Encrypt=No;"
            "TrustServerCertificate=Yes;"
        )
        try:
            return pyodbc.connect(conn_str, timeout=timeout)
        except pyodbc.Error as exc:
            last_error = exc

    raise ConnectionError(
        "Cannot connect to SQL Server HUMAN_2025. "
        "Set SQLSERVER_BACKEND=pymssql or fix ODBC SSL settings. "
        f"Last pyodbc error: {last_error}"
    )
