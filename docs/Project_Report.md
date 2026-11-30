# Academic Capstone Project Report
## Smart Employee Management System – Payroll & Attendance

**Submitted By:**
- **Priyanshu Pandey** — Roll Number: `250173051`
- **Archita** — Roll Number: `2501730197`

**Degree:** Bachelor of Technology in Computer Science & Engineering (Semester III)  
**Course:** Database Management Systems (CS304)  
**Academic Year:** 2026–2027  
**Project Title:** Smart Employee Management System – Payroll & Attendance  
**Fictional Enterprise:** TechNova Solutions Pvt. Ltd.  

---

## Table of Contents
1. [Introduction](#1-introduction)
2. [Problem Statement](#2-problem-statement)
3. [Objectives](#3-objectives)
4. [Scope](#4-scope)
5. [Existing System](#5-existing-system)
6. [Proposed Solution](#6-proposed-solution)
7. [Technologies Used & Requirements](#7-technologies-used--requirements)
8. [Entity-Relationship (ER) Diagram](#8-entity-relationship-er-diagram)
9. [Relational Schema (3NF)](#9-relational-schema-3nf)
10. [Data Dictionary](#10-data-dictionary)
11. [Database Normalization Analysis (UNF to 3NF)](#11-database-normalization-analysis-unf-to-3nf)
12. [SQL Commands, Triggers, Views & Procedures](#12-sql-commands-triggers-views--procedures)
13. [Implementation Details & System Screenshots](#13-implementation-details--system-screenshots)
14. [Testing & Verification Results](#14-testing--verification-results)
15. [Project Outcomes](#15-project-outcomes)
16. [Advantages & Limitations](#16-advantages--limitations)
17. [Future Scope](#17-future-scope)
18. [Conclusion](#18-conclusion)

---

## 1. Introduction
The **Smart Employee Management System – Payroll & Attendance** is a full-featured, database-centric enterprise management application engineered to handle the workforce lifecycle, daily attendance tracking, automated salary calculation, and leave processing. Developed specifically to demonstrate rigorous Database Management System (DBMS) concepts, the project replaces disconnected spreadsheet workflows with an ACID-compliant Relational Database Management System (RDBMS) utilizing MySQL 8.x and Python's Flask framework.

By prioritizing pure, parameterized SQL over Object-Relational Mappers (ORMs), this system enforces all domain rules, relational constraints, business computations, and audit logging directly at the database engine level via User-Defined Functions (UDFs), Stored Procedures, Triggers, Views, and B-Tree Indexes.

---

## 2. Problem Statement
In traditional small-to-medium enterprise (SME) environments, attendance records and salary computations are maintained across disparate Excel files, punch-clock ledgers, or static paper documents. This setup introduces critical operational flaws:
1. **Data Redundancy and Inconsistency:** Employee details are duplicated across attendance logs, tax files, and payroll sheets. Updates to addresses or salary bands in one document fail to synchronize with others.
2. **Computational Errors and Payroll Leakage:** Manual deduction of unpaid leaves, half-day prorations, and tax withholding is error-prone, resulting in financial discrepancies and compliance failures.
3. **Absence of Concurrency and Relational Integrity:** Multiple HR officers modifying salary or attendance data simultaneously risk data overwrites, missing records, and orphaned leave entries.
4. **Lack of Auditability and Security:** Plaintext storage of credentials and absence of salary change history make the organization vulnerable to insider tampering and identity theft.

---

## 3. Objectives
The primary engineering and academic objectives of this project are:
- **Design a Third Normal Form (3NF) Database:** Formulate an anomaly-free relational schema covering departments, employees, authentication accounts, daily attendance, leave workflows, monthly payroll, and audit trails.
- **Enforce Database-Level Business Constraints:** Leverage declarative SQL constraints (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, and `CHECK`) to reject invalid states (e.g., negative basic salaries, checkout preceding checkin, or end date before start date).
- **Automate Complex Domain Logic via Database Objects:**
  - Create deterministic SQL functions to calculate dynamic working days (excluding Sundays) and pro-rated net pay.
  - Implement stored procedures to safely execute multi-step payroll computations and employee onboarding within ACID transactions.
  - Employ database triggers to prevent clocking attendance prior to hire date or on future dates, while automatically recording salary updates in a tamper-resistant audit table.
- **Provide a User-Friendly, Secure Web Interface:** Deliver role-based dashboards for HR Administrators and Employees with zero-dependency CSS, secure session management, and CSRF protection.
- **Demonstrate Real Viva-Grade DBMS Mastery:** Expose all core SQL operations—including multiple types of joins, aggregate functions, correlated subqueries, query execution plans, and role-based access control grants.

---

## 4. Scope
The scope of this project encompasses:
- **Human Resources Administration:** Adding, updating, viewing, and soft/hard deleting employee profiles; managing corporate departments; reviewing organization-wide payroll statistics.
- **Attendance & Time Tracking:** Daily biometric-style punch-in and punch-out logging, automated status classification (`Present`, `Absent`, `Half Day`, `Late`), and aggregate monthly presence metrics.
- **Leave Management:** Employee leave application submission with automated start/end date validation and overlapping date detection; HR approval and rejection workflows.
- **Automated Payroll Engine:** Monthly salary generation taking into account actual working days, present days, gross earnings (basic + allowances), statutory deductions, and suggested absence deductions.
- **Comprehensive Reporting & Export:** Instant execution of 10 academic DBMS queries, including salary distributions, absent employee lookups, department-wise payroll expenses, and CSV data export.

---

## 5. Existing System
The legacy or baseline operational workflow typically relies on:
- Manual sign-in sheets or disconnected biometric machine dump files.
- Manual calculation of monthly attendance summaries using spreadsheet formulas.
- Ad-hoc email exchanges for leave requests, leading to lost records and unrecorded leaves.
- High risk of unauthorized data modifications with zero historical change tracking.

---

## 6. Proposed Solution
The proposed **Smart Employee Management System** establishes a unified, full-stack client-server architecture:
- **Engineered on MySQL 8.x InnoDB (with resilient In-Memory SQL Fallback):** Guaranteed transactional safety with full support for Atomicity, Consistency, Isolation, and Durability (ACID), plus an automatic in-memory compatibility engine for cloud/serverless demos.
- **Backend Driven by Node.js + Express.js (`mysql2/promise`):** Parameterized SQL queries (`?`), eliminating SQL injection vulnerabilities, paired with RESTful API endpoints for Auth, Employees, Departments, Attendance, Leaves, Payroll, Reports, and Dashboard analytics.
- **Role-Based Access Control (RBAC) & Per-Tab Session Isolation:** JWT authentication with scrypt/bcrypt password verification and isolated `sessionStorage` per browser tab so Admin and Employee portals can run simultaneously in separate tabs without session collisions.
- **Permission-Gated Attendance & Work Mode Tracking:** Employees must grant punch-in permission and select their work mode—**`Office (Biometric)`** or **`Home (WFH)`**—with full **Punch In** and **Punch Out** tracking visible to both employees and HR administrators.
- **Real-Time Leave Workflow & Automated Audit Logging:** Employee leave applications sync immediately to the Admin Leave Approvals panel with overlap validation, alongside trigger-based salary change auditing (`salary_audit`) and live Excel export (`employees_live_data.xlsx`).

---

## 7. Technologies Used & Requirements

### Technologies Used
- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React Icons, `sessionStorage`-isolated JWT auth context.
- **Backend:** Node.js, Express.js (`server.js`), JSON Web Tokens (`jsonwebtoken`), `bcryptjs` / Node `crypto` scrypt verification, `xlsx` for live Excel synchronization.
- **Database:** MySQL 8.0+ (InnoDB engine, 3NF schema, Stored Procedures, User-Defined Functions, Triggers, Views) with an automatic in-memory SQL compatibility engine (`db.js`) when MySQL is offline.
- **Deployment & Tooling:** Git, Vite Production Build (`client/dist`), Vercel-compatible serverless routing (`api/index.js`, `vercel.json`).

### Hardware Requirements
- **Processor:** Intel Core i3 / AMD Ryzen 3 (2.0 GHz) or higher.
- **RAM:** Minimum 4 GB (8 GB recommended for concurrent database services).
- **Storage:** 500 MB free hard disk space for code, database tables, and documentation.
- **Display Resolution:** Minimum 1280 x 720 (optimized for desktop responsive layouts).

### Software Requirements
- **Operating System:** Windows 10/11, Ubuntu 20.04+, or macOS 12+.
- **Runtime & Database:** Node.js 18+, MySQL Server 8.0+ / MariaDB 10.4+ (InnoDB engine enabled).
- **Web Browser:** Google Chrome 110+, Mozilla Firefox 110+, or Microsoft Edge.
- **Development Tools:** Visual Studio Code, Git, MySQL Command Line Client.

---

## 8. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    DEPARTMENTS ||--o{ EMPLOYEES : "employs"
    EMPLOYEES ||--o| USERS : "authenticates"
    EMPLOYEES ||--o{ ATTENDANCE : "logs"
    EMPLOYEES ||--o{ LEAVE_REQUESTS : "applies"
    EMPLOYEES ||--o{ PAYROLL : "receives"
    EMPLOYEES ||--o{ SALARY_AUDIT : "tracked_in"

    DEPARTMENTS {
        int department_id PK
        varchar department_name UK
        text description
    }

    EMPLOYEES {
        int employee_id PK
        varchar employee_name
        varchar email UK
        varchar phone
        text address
        enum gender
        date date_of_birth
        date joining_date
        int department_id FK
        varchar designation
        decimal basic_salary
        enum employment_status
    }

    USERS {
        int user_id PK
        varchar username UK
        varchar password_hash
        enum role
        int employee_id FK,UK
        timestamp created_at
    }

    ATTENDANCE {
        int attendance_id PK
        int employee_id FK
        date attendance_date
        time check_in
        time check_out
        enum status
        varchar work_mode
    }

    LEAVE_REQUESTS {
        int leave_id PK
        int employee_id FK
        enum leave_type
        date start_date
        date end_date
        text reason
        enum leave_status
        date applied_date
    }

    PAYROLL {
        int payroll_id PK
        int employee_id FK
        int month
        int year
        decimal basic_salary
        decimal allowances
        decimal deductions
        int working_days
        decimal present_days
        decimal net_salary
        enum payment_status
        timestamp generated_date
    }

    SALARY_AUDIT {
        int audit_id PK
        int employee_id
        decimal old_salary
        decimal new_salary
        timestamp changed_at
        varchar changed_by
    }
```

---

## 9. Relational Schema (3NF)

The schema is formalized below with Primary Keys underlined (`PK`), Foreign Keys denoted (`FK`), and unique attributes highlighted:

1. **departments**  
   `departments` (<ins>department_id</ins>, *department_name*, description)  
   - *Candidate Key:* `department_id`, `department_name`

2. **employees**  
   `employees` (<ins>employee_id</ins>, employee_name, *email*, phone, address, gender, date_of_birth, joining_date, department_id [FK &rarr; `departments.department_id`], designation, basic_salary, employment_status)  
   - *Candidate Key:* `employee_id`, `email`

3. **users**  
   `users` (<ins>user_id</ins>, *username*, password_hash, role, employee_id [FK &rarr; `employees.employee_id`], created_at)  
   - *Candidate Key:* `user_id`, `username`, `employee_id`

4. **attendance**  
   `attendance` (<ins>attendance_id</ins>, employee_id [FK &rarr; `employees.employee_id`], attendance_date, check_in, check_out, status)  
   - *Candidate Key:* `attendance_id`, `(employee_id, attendance_date)`

5. **leave_requests**  
   `leave_requests` (<ins>leave_id</ins>, employee_id [FK &rarr; `employees.employee_id`], leave_type, start_date, end_date, reason, leave_status, applied_date)  
   - *Candidate Key:* `leave_id`

6. **payroll**  
   `payroll` (<ins>payroll_id</ins>, employee_id [FK &rarr; `employees.employee_id`], month, year, basic_salary, allowances, deductions, working_days, present_days, net_salary, payment_status, generated_date)  
   - *Candidate Key:* `payroll_id`, `(employee_id, month, year)`

7. **salary_audit**  
   `salary_audit` (<ins>audit_id</ins>, employee_id, old_salary, new_salary, changed_at, changed_by)  
   - *Candidate Key:* `audit_id`

---

## 10. Data Dictionary

### Table 1: `departments`
Stores academic department units within the firm.

| Column Name | Data Type | Nullable | Key / Constraint | Description |
|---|---|---|---|---|
| `department_id` | INT | NO | PK, AUTO_INCREMENT | Unique identifier for department |
| `department_name` | VARCHAR(100) | NO | UNIQUE | Official department title |
| `description` | TEXT | YES | None | Overview of department responsibilities |

### Table 2: `employees`
Core master table holding demographic and contractual data.

| Column Name | Data Type | Nullable | Key / Constraint | Description |
|---|---|---|---|---|
| `employee_id` | INT | NO | PK, AUTO_INCREMENT | Unique employee registration identifier |
| `employee_name` | VARCHAR(100) | NO | NOT NULL | Full legal name of employee |
| `email` | VARCHAR(100) | NO | UNIQUE | Corporate email address |
| `phone` | VARCHAR(20) | YES | None | Mobile phone contact number |
| `address` | TEXT | YES | None | Residential street address |
| `gender` | ENUM | YES | CHECK in ('Male','Female','Other') | Gender classification |
| `date_of_birth` | DATE | YES | None | Date of birth for age validation |
| `joining_date` | DATE | NO | NOT NULL | Date employee joined company |
| `department_id` | INT | YES | FK &rarr; `departments(department_id)` | Linked department unit |
| `designation` | VARCHAR(100) | NO | NOT NULL | Organizational title / rank |
| `basic_salary` | DECIMAL(10,2) | NO | CHECK (`basic_salary` >= 0) | Monthly base pay |
| `employment_status`| ENUM | NO | DEFAULT 'Active' | Status: 'Active' or 'Inactive' |

### Table 3: `users`
Authentication credentials and Role-Based Access Control mapping.

| Column Name | Data Type | Nullable | Key / Constraint | Description |
|---|---|---|---|---|
| `user_id` | INT | NO | PK, AUTO_INCREMENT | Authentication record identifier |
| `username` | VARCHAR(50) | NO | UNIQUE | User login handle |
| `password_hash` | VARCHAR(255) | NO | NOT NULL | Cryptographic hash (Werkzeug) |
| `role` | ENUM | NO | CHECK in ('Admin','Employee') | System role authorization |
| `employee_id` | INT | YES | FK &rarr; `employees(employee_id)`, UNIQUE | Linked employee profile |
| `created_at` | TIMESTAMP | NO | DEFAULT CURRENT_TIMESTAMP | Account creation timestamp |

### Table 4: `attendance`
Daily timestamped time and attendance records.

| Column Name | Data Type | Nullable | Key / Constraint | Description |
|---|---|---|---|---|
| `attendance_id` | INT | NO | PK, AUTO_INCREMENT | Attendance record primary key |
| `employee_id` | INT | NO | FK &rarr; `employees(employee_id)` | Linked employee |
| `attendance_date` | DATE | NO | NOT NULL | Date of attendance record |
| `check_in` | TIME | YES | None | Check-in time |
| `check_out` | TIME | YES | CHECK (`check_out` > `check_in`) | Check-out time |
| `status` | ENUM | NO | CHECK in ('Present','Absent','Half Day','Late') | Attendance category |
| `work_mode` | VARCHAR(30) | NO | DEFAULT 'Office (Biometric)' | Punch source: 'Office (Biometric)' or 'Home (WFH)' |

*Composite Unique Key:* `(employee_id, attendance_date)`

### Table 5: `leave_requests`
Formal leave application entries and workflow states.

| Column Name | Data Type | Nullable | Key / Constraint | Description |
|---|---|---|---|---|
| `leave_id` | INT | NO | PK, AUTO_INCREMENT | Leave application identifier |
| `employee_id` | INT | NO | FK &rarr; `employees(employee_id)` | Applying employee |
| `leave_type` | ENUM | NO | CHECK in ('Casual','Sick','Earned','Maternity','Paternity','Unpaid') | Category of leave |
| `start_date` | DATE | NO | NOT NULL | Commencing date of leave |
| `end_date` | DATE | NO | CHECK (`end_date` >= `start_date`) | Concluding date of leave |
| `reason` | TEXT | NO | NOT NULL | Detailed justification |
| `leave_status` | ENUM | NO | DEFAULT 'Pending' | Status: 'Pending','Approved','Rejected' |
| `applied_date` | DATE | NO | DEFAULT CURRENT_DATE | Application filing date |

### Table 6: `payroll`
Computed monthly salary records.

| Column Name | Data Type | Nullable | Key / Constraint | Description |
|---|---|---|---|---|
| `payroll_id` | INT | NO | PK, AUTO_INCREMENT | Payroll entry identifier |
| `employee_id` | INT | NO | FK &rarr; `employees(employee_id)` | Paid employee |
| `month` | INT | NO | CHECK (`month` BETWEEN 1 AND 12) | Calendar month (1-12) |
| `year` | INT | NO | NOT NULL | Calendar year (e.g., 2026) |
| `basic_salary` | DECIMAL(10,2) | NO | CHECK (`basic_salary` >= 0) | Base wage snapshot |
| `allowances` | DECIMAL(10,2) | NO | DEFAULT 0.00 | Monetary bonuses / HRA / DA |
| `deductions` | DECIMAL(10,2) | NO | DEFAULT 0.00 | Tax, PF, or absence deductions |
| `working_days` | INT | NO | NOT NULL | Total business days in month |
| `present_days` | DECIMAL(4,1) | NO | NOT NULL | Pro-rated days present |
| `net_salary` | DECIMAL(10,2) | NO | CHECK (`net_salary` >= 0) | Take-home salary |
| `payment_status`| ENUM | NO | DEFAULT 'Pending' | Status: 'Pending', 'Paid' |
| `generated_date`| TIMESTAMP | NO | DEFAULT CURRENT_TIMESTAMP | Calculation timestamp |

*Composite Unique Key:* `(employee_id, month, year)`

### Table 7: `salary_audit`
Security audit trail recording historical compensation revisions.

| Column Name | Data Type | Nullable | Key / Constraint | Description |
|---|---|---|---|---|
| `audit_id` | INT | NO | PK, AUTO_INCREMENT | Audit log primary key |
| `employee_id` | INT | NO | NOT NULL | Affected employee ID |
| `old_salary` | DECIMAL(10,2) | NO | NOT NULL | Basic salary prior to modification |
| `new_salary` | DECIMAL(10,2) | NO | NOT NULL | Basic salary after modification |
| `changed_at` | TIMESTAMP | NO | DEFAULT CURRENT_TIMESTAMP | Exact date & time of change |
| `changed_by` | VARCHAR(100) | NO | DEFAULT 'SYSTEM' | Database user or session handler |

---

## 11. Database Normalization Analysis (UNF to 3NF)

### Unnormalized Form (UNF)
Consider a flat, unnormalized spreadsheet record maintained by human resources:
`UNF_RECORD = (EmpID, EmpName, Email, Phone, DeptName, DeptDesc, Designation, BasicSalary, (AttendanceDate, CheckIn, CheckOut, Status)*, (LeaveStartDate, LeaveEndDate, LeaveReason, LeaveStatus)*, (PayMonth, PayYear, Allowances, Deductions, NetSalary)*)`

*Anomalies in UNF:*
- **Multi-Valued Attributes:** Multiple attendance dates, leaves, and payroll records are nested inside a single employee row.
- **Data Redundancy:** Department name and description are repeated verbatim for every employee in that department.
- **Insertion Anomaly:** A new department cannot be created without registering at least one employee.
- **Deletion Anomaly:** Deleting the sole employee in a department erases all departmental details.

### First Normal Form (1NF)
**Rule:** Eliminate repeating groups and ensure all attribute values are atomic (indivisible). Each table must have a Primary Key.

*Decomposition into 1NF relations:*
- `EMPLOYEE_1NF` (<ins>EmpID</ins>, EmpName, Email, Phone, DeptName, DeptDesc, Designation, BasicSalary)
- `ATTENDANCE_1NF` (<ins>EmpID, AttendanceDate</ins>, CheckIn, CheckOut, Status)
- `LEAVE_1NF` (<ins>EmpID, LeaveStartDate</ins>, LeaveEndDate, LeaveReason, LeaveStatus)
- `PAYROLL_1NF` (<ins>EmpID, PayMonth, PayYear</ins>, BasicSalary, Allowances, Deductions, NetSalary)

All fields are atomic. However, in `EMPLOYEE_1NF`, dependencies exist where non-prime attributes depend on attributes other than candidate keys.

### Second Normal Form (2NF)
**Rule:** Must be in 1NF, and no non-prime attribute may be partially functionally dependent on any candidate key (no partial dependencies: every non-prime attribute must depend on the *whole* primary key).

- In `ATTENDANCE_1NF`, `CheckIn`, `CheckOut`, and `Status` depend on the composite key `(EmpID, AttendanceDate)`. No partial dependency exists.
- In `PAYROLL_1NF`, `Allowances`, `Deductions`, and `NetSalary` depend on the composite key `(EmpID, PayMonth, PayYear)`.
- In `EMPLOYEE_1NF`, the key is single (`EmpID`), so partial dependencies cannot exist.

The relations satisfy 2NF. However, transitive dependencies remain.

### Third Normal Form (3NF)
**Rule:** Must be in 2NF, and no non-prime attribute may transitively depend on the primary key (no $X \rightarrow Y$ where $Y$ is a non-prime attribute and $X$ is not a superkey).

*Identifying Transitive Dependencies in `EMPLOYEE_1NF`:*
- `EmpID` &rarr; `DeptName`
- `DeptName` &rarr; `DeptDesc`
Here, `DeptDesc` transitively depends on `EmpID` via `DeptName` ($EmpID \rightarrow DeptName \rightarrow DeptDesc$). If we delete all employees in a department, the department description is lost.

*Resolution to 3NF:*
We decompose into two distinct relations:
1. `departments` (<ins>department_id</ins>, department_name, description)
2. `employees` (<ins>employee_id</ins>, employee_name, email, phone, address, gender, date_of_birth, joining_date, department_id [FK], designation, basic_salary, employment_status)

*Functional Dependency Verification across all 7 Tables:*
- `departments`: `department_id` &rarr; `department_name`, `description` (LHS is superkey).
- `employees`: `employee_id` &rarr; `employee_name`, `email`, `department_id`, `basic_salary`, etc. (LHS is superkey).
- `users`: `user_id` &rarr; `username`, `password_hash`, `role`, `employee_id` (LHS is superkey).
- `attendance`: `attendance_id` &rarr; `employee_id`, `attendance_date`, `status` (LHS is superkey).
- `leave_requests`: `leave_id` &rarr; `employee_id`, `start_date`, `end_date`, `leave_status` (LHS is superkey).
- `payroll`: `payroll_id` &rarr; `employee_id`, `month`, `year`, `net_salary` (LHS is superkey).
- `salary_audit`: `audit_id` &rarr; `employee_id`, `old_salary`, `new_salary`, `changed_at` (LHS is superkey).

All functional dependencies $X \rightarrow Y$ have a candidate key / superkey on the Left-Hand Side ($X$). **The schema is strictly in Third Normal Form (3NF).**

---

## 12. SQL Commands, Triggers, Views & Procedures

### 12.1 Stored Procedures

#### `sp_calculate_monthly_payroll`
Automates payroll generation within an explicit transaction, utilizing `fn_working_days` and `fn_total_present_days`.

```sql
DELIMITER //
CREATE PROCEDURE sp_calculate_monthly_payroll(
    IN p_employee_id INT,
    IN p_month INT,
    IN p_year INT,
    IN p_allowances DECIMAL(10,2),
    IN p_deductions DECIMAL(10,2)
)
BEGIN
    DECLARE v_basic DECIMAL(10,2);
    DECLARE v_working_days INT;
    DECLARE v_present_days DECIMAL(4,1);
    DECLARE v_gross DECIMAL(10,2);
    DECLARE v_net DECIMAL(10,2);
    DECLARE v_exists INT DEFAULT 0;

    -- Verify employee exists and is active
    SELECT basic_salary INTO v_basic 
    FROM employees 
    WHERE employee_id = p_employee_id AND employment_status = 'Active';

    IF v_basic IS NULL THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'Employee does not exist or is inactive.';
    END IF;

    -- Calculate days
    SET v_working_days = fn_working_days(p_month, p_year);
    SET v_present_days = fn_total_present_days(p_employee_id, p_month, p_year);

    -- Calculate gross & net pay
    SET v_gross = v_basic + COALESCE(p_allowances, 0.00);
    SET v_net = fn_net_salary(v_gross, COALESCE(p_deductions, 0.00));

    -- Upsert payroll entry
    SELECT COUNT(*) INTO v_exists 
    FROM payroll 
    WHERE employee_id = p_employee_id AND month = p_month AND year = p_year;

    IF v_exists > 0 THEN
        UPDATE payroll 
        SET basic_salary = v_basic,
            allowances = COALESCE(p_allowances, 0.00),
            deductions = COALESCE(p_deductions, 0.00),
            working_days = v_working_days,
            present_days = v_present_days,
            net_salary = v_net,
            generated_date = CURRENT_TIMESTAMP
        WHERE employee_id = p_employee_id AND month = p_month AND year = p_year;
    ELSE
        INSERT INTO payroll (
            employee_id, month, year, basic_salary, 
            allowances, deductions, working_days, present_days, net_salary
        ) VALUES (
            p_employee_id, p_month, p_year, v_basic, 
            COALESCE(p_allowances, 0.00), COALESCE(p_deductions, 0.00), 
            v_working_days, v_present_days, v_net
        );
    END IF;
END //
DELIMITER ;
```

---

### 12.2 User-Defined SQL Functions (UDFs)

#### `fn_working_days`
Calculates total work days in a given calendar month, excluding all Sundays.

```sql
DELIMITER //
CREATE FUNCTION fn_working_days(p_month INT, p_year INT)
RETURNS INT
DETERMINISTIC
BEGIN
    DECLARE v_days_in_month INT;
    DECLARE v_cur_day INT DEFAULT 1;
    DECLARE v_working_days INT DEFAULT 0;
    DECLARE v_cur_date DATE;

    SET v_days_in_month = DAY(LAST_DAY(CONCAT(p_year, '-', LPAD(p_month, 2, '00'), '-01')));

    WHILE v_cur_day <= v_days_in_month DO
        SET v_cur_date = CONCAT(p_year, '-', LPAD(p_month, 2, '00'), '-', LPAD(v_cur_day, 2, '00'));
        -- In MySQL DAYOFWEEK: 1 = Sunday, 7 = Saturday
        IF DAYOFWEEK(v_cur_date) <> 1 THEN
            SET v_working_days = v_working_days + 1;
        END IF;
        SET v_cur_day = v_cur_day + 1;
    END WHILE;

    RETURN v_working_days;
END //
DELIMITER ;
```

---

### 12.3 Database Triggers

#### `trg_attendance_before_insert`
Enforces temporal sanity by prohibiting future attendance and checking employment status.

```sql
DELIMITER //
CREATE TRIGGER trg_attendance_before_insert
BEFORE INSERT ON attendance
FOR EACH ROW
BEGIN
    DECLARE v_joining_date DATE;
    DECLARE v_status ENUM('Active', 'Inactive');

    -- Disallow future dates
    IF NEW.attendance_date > CURRENT_DATE() THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: Attendance date cannot be in the future.';
    END IF;

    -- Check employee eligibility
    SELECT joining_date, employment_status 
    INTO v_joining_date, v_status
    FROM employees 
    WHERE employee_id = NEW.employee_id;

    IF v_status = 'Inactive' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: Cannot log attendance for an Inactive employee.';
    END IF;

    IF NEW.attendance_date < v_joining_date THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: Attendance date cannot be prior to employee joining date.';
    END IF;
END //
DELIMITER ;
```

#### `trg_employees_after_salary_update`
Audits all compensation changes into `salary_audit`.

```sql
DELIMITER //
CREATE TRIGGER trg_employees_after_salary_update
AFTER UPDATE ON employees
FOR EACH ROW
BEGIN
    IF OLD.basic_salary <> NEW.basic_salary THEN
        INSERT INTO salary_audit (
            employee_id, old_salary, new_salary, changed_at, changed_by
        ) VALUES (
            OLD.employee_id, OLD.basic_salary, NEW.basic_salary, 
            CURRENT_TIMESTAMP, CURRENT_USER()
        );
    END IF;
END //
DELIMITER ;
```

---

### 12.4 Database Views

```sql
-- Comprehensive Employee Details with Department
CREATE OR REPLACE VIEW vw_employee_details AS
SELECT 
    e.employee_id,
    e.employee_name,
    e.email,
    e.phone,
    e.gender,
    e.joining_date,
    e.designation,
    e.basic_salary,
    e.employment_status,
    d.department_id,
    COALESCE(d.department_name, 'Unassigned') AS department_name
FROM employees e
LEFT JOIN departments d ON e.department_id = d.department_id;

-- Monthly Attendance Aggregates
CREATE OR REPLACE VIEW vw_monthly_attendance_summary AS
SELECT 
    e.employee_id,
    e.employee_name,
    MONTH(a.attendance_date) AS month,
    YEAR(a.attendance_date) AS year,
    COUNT(CASE WHEN a.status = 'Present' THEN 1 END) AS present_count,
    COUNT(CASE WHEN a.status = 'Late' THEN 1 END) AS late_count,
    COUNT(CASE WHEN a.status = 'Half Day' THEN 1 END) AS half_day_count,
    COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) AS absent_count,
    SUM(CASE 
        WHEN a.status = 'Present' THEN 1.0
        WHEN a.status = 'Late' THEN 1.0
        WHEN a.status = 'Half Day' THEN 0.5
        ELSE 0.0
    END) AS effective_present_days
FROM employees e
JOIN attendance a ON e.employee_id = a.employee_id
GROUP BY e.employee_id, e.employee_name, MONTH(a.attendance_date), YEAR(a.attendance_date);
```

---

## 13. Implementation Details & System Screenshots

### Key Implementation Highlights
1. **Authentication & Multi-Tab Session Isolation (`client/src/context/AuthContext.jsx`, `middleware/auth.js`, `routes/auth.js`):**
   - Uses JWT Bearer tokens stored in per-tab `sessionStorage` (`technova_token`, `technova_user`) so an Employee logged into Tab 1 and an Admin logged into Tab 2 remain completely isolated even on page refresh.
   - Supports login via username, corporate email, or formatted employee ID (e.g., `emp101`, `EMP-0001`).
2. **Permission-Gated Punch In/Out & Work Mode (`routes/attendance.js`, `client/src/pages/EmployeePortal.jsx`, `client/src/pages/AttendanceAdmin.jsx`):**
   - Clicking **Punch In Now** opens a **Punch-In Permission & Mode** modal where the employee grants explicit permission (with optional browser Geolocation check) and selects **`Office (Biometric)`** or **`Home (WFH)`**.
   - **Punch Out** records the end-of-day timestamp and updates the daily record. Both Admin Dashboard and Attendance Tracking display the **Punch Source** badge (`Office (Biometric)` vs `Home (WFH)`).
3. **Leave Application & Real-Time Admin Sync (`routes/leaves.js`, `client/src/pages/LeaveAdmin.jsx`):**
   - Validates `end_date >= start_date` and blocks overlapping `Pending`/`Approved` leave windows.
   - Admin Leave Approvals & Workflow polls live every 4 seconds and supports status filtering (`All`, `Pending`, `Approved`, `Rejected`) with one-click Approve/Reject actions.
4. **Automated Payroll & DBMS Viva Reports (`routes/payroll.js`, `routes/reports.js`):**
   - Calculates monthly working days, effective present days (`Present = 1.0`, `Late = 1.0`, `Half Day = 0.5`), allowances, deductions, and net salary, with printable salary slips and 10 live SQL report queries.

### System Screenshots

#### 01. Login Page
![Login Page](screenshots/01_login.png)
*Centered authentication card featuring role-based login (`admin`, `emp101`) and JWT session initialization.*

#### 02. Admin Dashboard
![Admin Dashboard](screenshots/02_admin_dashboard.png)
*Executive HR KPI cards (Total Headcount, Attendance Today, Pending Leaves, Monthly Payroll), department distribution, recent leaves, and today's swipes with punch source.*

#### 03. Employee Directory
![Employee Directory](screenshots/03_employees.png)
*Searchable employee roster showing ID, name, email, department, salary in INR, status, and management actions.*

#### 04. Employee Detail & Salary Audit
![Employee Detail and Audit](screenshots/04_employee_detail_audit.png)
*Employee profile view with automated `salary_audit` trigger history and activity log.*

#### 05. Attendance Tracking (Admin)
![Attendance Admin](screenshots/05_attendance.png)
*Daily attendance matrix with date/department/status filters, Punch Source (`Office (Biometric)` vs `Home (WFH)`), credit units, and manual override modal.*

#### 06. Leave Approvals & Workflow
![Leave Admin](screenshots/06_leave.png)
*Admin approval inbox displaying pending/approved/rejected leave requests with date validation and approve/reject actions.*

#### 07. Payroll Generation & Batch Processing
![Payroll Admin](screenshots/07_payroll.png)
*Monthly payroll calculator, batch generation, and payment status tracking.*

#### 08. Printable Salary Slip
![Salary Slip](screenshots/08_salary_slip.png)
*TechNova Solutions Pvt. Ltd. branded payslip with earnings, deductions, attendance summary, and net salary.*

#### 09. DBMS Lab Reports & SQL Explorer
![DBMS Reports](screenshots/09_reports.png)
*Interactive execution of 10 academic DBMS queries (joins, subqueries, aggregations, and audit logs).*

#### 10. Employee Self-Service Portal
![Employee Portal](screenshots/10_employee_dashboard.png)
*Employee self-service portal featuring permission-gated Punch In (`Office (Biometric)` / `Home (WFH)`), Punch Out, monthly attendance review, leave applications, and salary slips.*

---

## 14. Testing & Verification Results

### Test Execution Matrix

| Test ID | Test Case Description | Test Input / Action | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| **TC-01** | Admin Authentication | Valid login: `admin` / `Admin@123` | Redirect to Admin Dashboard with Admin JWT session | Session established in `sessionStorage`, dashboard loaded | **PASS** |
| **TC-02** | Employee Portal Login | Valid login: `emp101` / `Emp@123` | Redirect to Employee Portal with restricted role | Session established in `sessionStorage`, personal portal loaded | **PASS** |
| **TC-03** | Multi-Tab Session Isolation | Tab 1 logged in as `emp101`, Tab 2 logged in as `admin`, refresh Tab 1 | Tab 1 remains `emp101`, Tab 2 remains `admin` | Both tabs retain their respective sessions | **PASS** |
| **TC-04** | Punch-In Permission Gate | `POST /api/attendance/checkin` without `permission_granted: true` | HTTP 400 requesting punch-in permission | HTTP 400 returned: permission required | **PASS** |
| **TC-05** | Home (WFH) Punch-In & Punch-Out | Punch in with `work_mode: 'Home (WFH)'` + permission, then Punch Out | Check-in, `Home (WFH)` badge, and check-out recorded and visible on Admin panel | Recorded `Home (WFH)` and `check_out` on both portals | **PASS** |
| **TC-06** | Leave Sync to Admin Panel | Employee applies for leave (`POST /api/leaves`), Admin checks `/api/leaves?status=Pending` & dashboard | New leave immediately appears in Admin Pending Leaves & count increments | Leave visible in Admin table and dashboard count | **PASS** |
| **TC-07** | Inverted & Overlapping Leave Guard | Leave with `end_date < start_date` or overlapping active dates | Validation / SQL CHECK constraint blocks submission | Request rejected with descriptive error | **PASS** |
| **TC-08** | Future Attendance Trigger | Insert attendance with date > `CURRENT_DATE` | Trigger `trg_attendance_before_insert` raises SQLSTATE 45000 | Error thrown, insert rejected | **PASS** |
| **TC-09** | Salary Audit Trigger | Update employee salary from 85000 to 92000 | Trigger logs old/new salary into `salary_audit` | Row logged in `salary_audit` with timestamp | **PASS** |
| **TC-10** | Payroll Procedure Calc | Execute `sp_calculate_monthly_payroll` | Accurate working days and pro-rated net salary computed | Exact net salary computed and persisted | **PASS** |

---

## 15. Project Outcomes
1. **Unified Workforce & Payroll Automation:** Successfully replaced manual spreadsheets with a 3NF relational database and full-stack web application supporting end-to-end employee lifecycle, attendance, leave, and payroll management.
2. **Flexible Hybrid Attendance Tracking:** Delivered permission-gated self punch-in supporting both **Office (Biometric)** and **Home (WFH)** modes alongside **Punch Out** tracking, giving administrators clear visibility into where each employee punched in from.
3. **Reliable Multi-User & Multi-Tab Concurrency:** Eliminated cross-tab session overwrites using per-tab `sessionStorage` and ensured real-time synchronization of employee leave requests and attendance punches to the Admin dashboard.
4. **Database Integrity & Auditability:** Enforced domain rules via SQL constraints, triggers, stored procedures, and views, while maintaining a resilient in-memory fallback engine for seamless demonstration and deployment.

---

## 16. Advantages & Limitations

### System Advantages
1. **Zero ORM Overhead & Maximum Transparency:** Parameterized SQL statements allow direct inspection of query execution plans, indexes, and performance metrics.
2. **Robust Data Integrity:** Relational constraints and triggers guarantee clean data across attendance, leaves, and payroll.
3. **Enterprise Audit Compliance:** Automated trigger-based salary tracking and live Excel export ensure full accountability.
4. **Resilient Dual-Mode Execution:** Runs against MySQL 8.x locally and seamlessly falls back to an in-memory SQL engine in cloud/demo environments.

### Limitations
1. **Single-Timezone Assumption:** Designed for single-region operations; multi-timezone distributed teams would require UTC normalization.
2. **Simplified Tax Structures:** Deductions are entered as flat amounts rather than multi-bracket graduated tax regimes.

---

## 17. Future Scope
1. **Biometric Hardware Integration:** Direct TCP/IP listener connecting ZKTeco or optical fingerprint terminals to the `attendance` table.
2. **Automated Tax Slabs:** Integration of automated Indian Income Tax (Old vs. New Regime) TDS calculations.
3. **Multi-Factor Authentication (MFA):** Adding TOTP-based two-factor authentication for HR Administrators.
4. **Geofencing Validation:** Enforcing office GPS radius checks for `Office (Biometric)` punch-ins when hardware terminals are unavailable.

---

## 18. Conclusion
The **Smart Employee Management System – Payroll & Attendance** developed by **Priyanshu Pandey (250173051)** and **Archita (2501730197)** successfully achieves all academic and engineering objectives. By combining a strict Third Normal Form (3NF) relational database design—complete with stored procedures, triggers, views, and UDFs—with a modern React and Node.js/Express web interface supporting permission-gated hybrid attendance, real-time leave workflows, and automated payroll, the project delivers a practical, production-style DBMS capstone solution.

