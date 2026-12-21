SQL_SCHEMA_COMMON = """
CREATE TABLE departments (
    dept_id INTEGER PRIMARY KEY,
    dept_name TEXT NOT NULL,
    location TEXT NOT NULL
);
INSERT INTO departments VALUES
(10, 'Engineering', 'Bangalore'),
(20, 'Data Science', 'Hyderabad'),
(30, 'Product', 'Pune');

CREATE TABLE employees (
    emp_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    dept_id INTEGER,
    role TEXT NOT NULL,
    salary INTEGER NOT NULL,
    hire_year INTEGER NOT NULL,
    manager_id INTEGER
);
INSERT INTO employees VALUES
(1, 'Aarav Mehta', 10, 'Principal Engineer', 180000, 2020, NULL),
(2, 'Diya Nair', 10, 'Senior SDE', 145000, 2021, 1),
(3, 'Kabir Sharma', 10, 'Software Engineer', 110000, 2023, 2),
(4, 'Sneha Iyer', 20, 'Lead Data Scientist', 165000, 2021, NULL),
(5, 'Rohan Das', 20, 'ML Engineer', 120000, 2022, 4),
(6, 'Meera Patel', 30, 'Product Manager', 150000, 2022, NULL),
(7, 'Vikram Rao', 30, 'Product Analyst', 95000, 2024, 6);

CREATE TABLE orders (
    order_id INTEGER PRIMARY KEY,
    customer_name TEXT NOT NULL,
    category TEXT NOT NULL,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL,
    order_date TEXT NOT NULL
);
INSERT INTO orders VALUES
(101, 'Acme Corp', 'Cloud', 5000, 'Completed', '2026-01-10'),
(102, 'Beta Tech', 'SaaS', 3200, 'Completed', '2026-01-14'),
(103, 'Acme Corp', 'Cloud', 4800, 'Pending', '2026-02-02'),
(104, 'Delta Sys', 'Security', 7100, 'Completed', '2026-02-15'),
(105, 'Gamma AI', 'SaaS', 2900, 'Cancelled', '2026-03-01'),
(106, 'Beta Tech', 'Security', 6400, 'Completed', '2026-03-11');
"""

COMMON_PREVIEW_TABLES = [
    {
        "table_name": "employees",
        "columns": ["emp_id", "name", "dept_id", "role", "salary", "hire_year", "manager_id"],
        "rows": [
            [1, "Aarav Mehta", 10, "Principal Engineer", 180000, 2020, None],
            [2, "Diya Nair", 10, "Senior SDE", 145000, 2021, 1],
            [3, "Kabir Sharma", 10, "Software Engineer", 110000, 2023, 2],
            [4, "Sneha Iyer", 20, "Lead Data Scientist", 165000, 2021, None],
            [5, "Rohan Das", 20, "ML Engineer", 120000, 2022, 4],
            [6, "Meera Patel", 30, "Product Manager", 150000, 2022, None],
            [7, "Vikram Rao", 30, "Product Analyst", 95000, 2024, 6],
        ]
    },
    {
        "table_name": "departments",
        "columns": ["dept_id", "dept_name", "location"],
        "rows": [
            [10, "Engineering", "Bangalore"],
            [20, "Data Science", "Hyderabad"],
            [30, "Product", "Pune"],
        ]
    },
    {
        "table_name": "orders",
        "columns": ["order_id", "customer_name", "category", "amount", "status", "order_date"],
        "rows": [
            [101, "Acme Corp", "Cloud", 5000, "Completed", "2026-01-10"],
            [102, "Beta Tech", "SaaS", 3200, "Completed", "2026-01-14"],
            [103, "Acme Corp", "Cloud", 4800, "Pending", "2026-02-02"],
            [104, "Delta Sys", "Security", 7100, "Completed", "2026-02-15"],
            [105, "Gamma AI", "SaaS", 2900, "Cancelled", "2026-03-01"],
            [106, "Beta Tech", "Security", 6400, "Completed", "2026-03-11"],
        ]
    }
]

SQL_PROBLEMS = [
    {
        "id": "sql_basic_1",
        "title": "Fetch All Engineering Employees",
        "track": "SQL",
        "topic": "Basic Queries",
        "difficulty": "Easy",
        "description": "Write a SQL query to select `emp_id`, `name`, `role`, and `salary` from the `employees` table for employees belonging to `dept_id = 10`.",
        "constraints": "Return columns in exact order: emp_id, name, role, salary.",
        "examples": [{"input": "employees (dept_id = 10)", "output": "3 rows (Aarav, Diya, Kabir)", "explanation": "Filters employees in department 10."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT emp_id, name, role, salary FROM employees WHERE dept_id = 10;",
        "order_sensitive": False,
        "starter_code": {"sql": "SELECT emp_id, name, role, salary\nFROM employees\nWHERE dept_id = 10;"}
    },
    {
        "id": "sql_select_1",
        "title": "Distinct Order Categories",
        "track": "SQL",
        "topic": "SELECT",
        "difficulty": "Easy",
        "description": "Write a SQL query to fetch all unique `category` names from the `orders` table, sorted alphabetically (`ASC`).",
        "constraints": "Return single column: category.",
        "examples": [{"input": "orders table", "output": "Cloud, SaaS, Security", "explanation": "Eliminates duplicate category strings."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[2]],
        "expected_sql": "SELECT DISTINCT category FROM orders ORDER BY category ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": "SELECT DISTINCT category\nFROM orders\nORDER BY category ASC;"}
    },
    {
        "id": "sql_where_1",
        "title": "Completed High-Value Orders",
        "track": "SQL",
        "topic": "WHERE",
        "difficulty": "Easy",
        "description": "Select `order_id`, `customer_name`, and `amount` from `orders` where `status = 'Completed'` AND `amount >= 5000`.",
        "constraints": "Return columns: order_id, customer_name, amount.",
        "examples": [{"input": "orders", "output": "101, 104, 106", "explanation": "Matches both Completed status and >= 5000 amount."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[2]],
        "expected_sql": "SELECT order_id, customer_name, amount FROM orders WHERE status = 'Completed' AND amount >= 5000;",
        "order_sensitive": False,
        "starter_code": {"sql": "SELECT order_id, customer_name, amount\nFROM orders\nWHERE status = 'Completed' AND amount >= 5000;"}
    },
    {
        "id": "sql_groupby_1",
        "title": "Total Completed Sales by Category",
        "track": "SQL",
        "topic": "GROUP BY",
        "difficulty": "Medium",
        "description": "Write a SQL query to compute total `Completed` order revenue (`SUM(amount) AS total_revenue`) per `category` from `orders`, returning categories where `total_revenue > 4000`.",
        "constraints": "Return columns: category, total_revenue.",
        "examples": [{"input": "orders (status='Completed')", "output": "Cloud: 5000, Security: 13500", "explanation": "SaaS total is 3200 <= 4000 so it is excluded by HAVING."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[2]],
        "expected_sql": "SELECT category, SUM(amount) AS total_revenue FROM orders WHERE status = 'Completed' GROUP BY category HAVING SUM(amount) > 4000;",
        "order_sensitive": False,
        "starter_code": {"sql": "SELECT category, SUM(amount) AS total_revenue\nFROM orders\nWHERE status = 'Completed'\nGROUP BY category\nHAVING SUM(amount) > 4000;"}
    },
    {
        "id": "sql_orderby_1",
        "title": "Top 3 Highest Paid Employees",
        "track": "SQL",
        "topic": "ORDER BY",
        "difficulty": "Easy",
        "description": "Retrieve `name`, `role`, and `salary` of the top 3 highest-paid employees sorted by `salary` descending.",
        "constraints": "Return columns: name, role, salary (exactly 3 rows).",
        "examples": [{"input": "employees", "output": "Aarav (180k), Sneha (165k), Meera (150k)", "explanation": "Sorted by salary DESC with LIMIT 3."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT name, role, salary FROM employees ORDER BY salary DESC LIMIT 3;",
        "order_sensitive": True,
        "starter_code": {"sql": "SELECT name, role, salary\nFROM employees\nORDER BY salary DESC\nLIMIT 3;"}
    },
    {
        "id": "sql_agg_1",
        "title": "Department Salary Statistics",
        "track": "SQL",
        "topic": "Aggregate Functions",
        "difficulty": "Medium",
        "description": "For each `dept_id` in `employees`, compute employee count as `headcount`, rounded average salary as `avg_salary` (`ROUND(AVG(salary), 0)`), and maximum salary as `max_salary`, ordered by `dept_id` ascending.",
        "constraints": "Return columns: dept_id, headcount, avg_salary, max_salary.",
        "examples": [{"input": "employees", "output": "dept 10 (3), dept 20 (2), dept 30 (2)", "explanation": "Aggregates grouped by dept_id."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT dept_id, COUNT(*) AS headcount, ROUND(AVG(salary), 0) AS avg_salary, MAX(salary) AS max_salary FROM employees GROUP BY dept_id ORDER BY dept_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": "SELECT dept_id,\n       COUNT(*) AS headcount,\n       ROUND(AVG(salary), 0) AS avg_salary,\n       MAX(salary) AS max_salary\nFROM employees\nGROUP BY dept_id\nORDER BY dept_id ASC;"}
    },
    {
        "id": "sql_joins_1",
        "title": "Employees with Department Name & City",
        "track": "SQL",
        "topic": "Joins",
        "difficulty": "Medium",
        "description": "Join `employees` and `departments` on `dept_id` to list `name`, `dept_name`, `location`, and `salary` for employees hired in or after `2022`, ordered by `emp_id` ascending.",
        "constraints": "Return columns: name, dept_name, location, salary.",
        "examples": [{"input": "employees JOIN departments", "output": "Kabir, Rohan, Meera, Vikram", "explanation": "Filters hire_year >= 2022 after joining departments."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0], COMMON_PREVIEW_TABLES[1]],
        "expected_sql": "SELECT e.name, d.dept_name, d.location, e.salary FROM employees e INNER JOIN departments d ON e.dept_id = d.dept_id WHERE e.hire_year >= 2022 ORDER BY e.emp_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": "SELECT e.name, d.dept_name, d.location, e.salary\nFROM employees e\nINNER JOIN departments d ON e.dept_id = d.dept_id\nWHERE e.hire_year >= 2022\nORDER BY e.emp_id ASC;"}
    },
    {
        "id": "sql_subqueries_1",
        "title": "Employees Earning Above Company Average",
        "track": "SQL",
        "topic": "Subqueries",
        "difficulty": "Medium",
        "description": "Using a subquery, retrieve `emp_id`, `name`, and `salary` of employees earning strictly MORE than the overall company average salary, sorted by `salary` descending.",
        "constraints": "Return columns: emp_id, name, salary.",
        "examples": [{"input": "Company average ≈ 137857", "output": "Aarav, Sneha, Meera, Diya", "explanation": "Filters employees above average salary."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT emp_id, name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees) ORDER BY salary DESC;",
        "order_sensitive": True,
        "starter_code": {"sql": "SELECT emp_id, name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees)\nORDER BY salary DESC;"}
    },
    {
        "id": "sql_window_1",
        "title": "Salary Rank Within Each Department",
        "track": "SQL",
        "topic": "Window Functions",
        "difficulty": "Hard",
        "description": "Use a SQL window function (`DENSE_RANK()`) partitioned by `dept_id` and ordered by `salary DESC` to return `name`, `dept_id`, `salary`, and `dept_rank`, sorted by `dept_id ASC, dept_rank ASC`.",
        "constraints": "Return columns: name, dept_id, salary, dept_rank.",
        "examples": [{"input": "employees", "output": "Aarav rank 1 in dept 10; Diya rank 2 ...", "explanation": "Partitions salary ranking per department."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[0]],
        "expected_sql": "SELECT name, dept_id, salary, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_rank FROM employees ORDER BY dept_id ASC, dept_rank ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": "SELECT name,\n       dept_id,\n       salary,\n       DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS dept_rank\nFROM employees\nORDER BY dept_id ASC, dept_rank ASC;"}
    },
    {
        "id": "sql_advanced_1",
        "title": "Cumulative Completed Revenue & Employee Manager Map",
        "track": "SQL",
        "topic": "Advanced SQL",
        "difficulty": "Hard",
        "description": "Write a query using a CTE (`WITH`) or Window Function over `orders` where `status = 'Completed'` to output `order_id`, `order_date`, `amount`, and cumulative `running_total` ordered by `order_date ASC, order_id ASC`.",
        "constraints": "Return columns: order_id, order_date, amount, running_total.",
        "examples": [{"input": "Completed orders (101, 102, 104, 106)", "output": "5000 -> 8200 -> 15300 -> 21700", "explanation": "Running sum of completed orders chronologically."}],
        "schema_sql": SQL_SCHEMA_COMMON,
        "sample_tables": [COMMON_PREVIEW_TABLES[2]],
        "expected_sql": "WITH completed AS (SELECT order_id, order_date, amount FROM orders WHERE status = 'Completed') SELECT order_id, order_date, amount, SUM(amount) OVER (ORDER BY order_date ASC, order_id ASC) AS running_total FROM completed ORDER BY order_date ASC, order_id ASC;",
        "order_sensitive": True,
        "starter_code": {"sql": "WITH completed AS (\n    SELECT order_id, order_date, amount\n    FROM orders\n    WHERE status = 'Completed'\n)\nSELECT order_id,\n       order_date,\n       amount,\n       SUM(amount) OVER (ORDER BY order_date ASC, order_id ASC) AS running_total\nFROM completed\nORDER BY order_date ASC, order_id ASC;"}
    },
]
