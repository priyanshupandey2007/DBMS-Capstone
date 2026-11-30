/**
 * Database Module (mysql2/promise with resilient Cloud/Vercel fallback)
 * 
 * 1. When running locally with MySQL available on localhost:3306, runs real MySQL queries.
 * 2. When deployed to Vercel or cloud environments where localhost:3306 is not available,
 *    transparently falls back to an in-memory SQL mock engine pre-seeded with all 12 employees,
 *    departments, users, attendance, payroll, and logs so the online demo works 100%.
 */

const mysql = require('mysql2/promise');
const config = require('./config');

let pool = null;
let useFallback = Boolean(process.env.VERCEL && config.DB_HOST === 'localhost');

try {
  pool = mysql.createPool({
    host: config.DB_HOST,
    port: config.DB_PORT,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    database: config.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    decimalNumbers: true,
    connectTimeout: 4000,
    multipleStatements: true
  });
} catch (e) {
  console.warn('[DB] MySQL pool initialization error, will use fallback:', e.message);
  useFallback = true;
}

// =============================================================================
// IN-MEMORY SEED DATA & COMPATIBILITY ENGINE
// =============================================================================
const inMemoryData = {
  departments: [
    { department_id: 1, department_name: 'Engineering & IT', description: 'Core software development, cloud infrastructure.' },
    { department_id: 2, department_name: 'Human Resources', description: 'Talent acquisition, employee welfare.' },
    { department_id: 3, department_name: 'Finance & Accounts', description: 'Corporate accounting, financial planning.' },
    { department_id: 4, department_name: 'Marketing & Sales', description: 'Brand strategy, digital campaigns.' },
    { department_id: 5, department_name: 'Operations & Support', description: 'Workplace operations, IT helpdesk.' }
  ],
  employees: [
    { employee_id: 1, employee_name: 'Aarav Sharma', email: 'aarav.sharma@technova.com', phone: '+91 98765 43210', address: '42 MG Road, Bengaluru, KA', gender: 'Male', date_of_birth: '1992-04-15', joining_date: '2021-03-10', department_id: 1, designation: 'Lead Full Stack Architect', basic_salary: 95000, employment_status: 'Active' },
    { employee_id: 2, employee_name: 'Priya Nair', email: 'priya.nair@technova.com', phone: '+91 98765 43211', address: '108 Indiranagar, Bengaluru, KA', gender: 'Female', date_of_birth: '1994-08-22', joining_date: '2022-01-15', department_id: 1, designation: 'Senior Backend Engineer', basic_salary: 78000, employment_status: 'Active' },
    { employee_id: 3, employee_name: 'Rohan Verma', email: 'rohan.verma@technova.com', phone: '+91 98765 43212', address: '77 Koramangala, Bengaluru, KA', gender: 'Male', date_of_birth: '1996-11-05', joining_date: '2023-06-01', department_id: 1, designation: 'Frontend UI/UX Specialist', basic_salary: 62000, employment_status: 'Active' },
    { employee_id: 4, employee_name: 'Ananya Deshmukh', email: 'ananya.deshmukh@technova.com', phone: '+91 98765 43213', address: '15 Baner, Pune, MH', gender: 'Female', date_of_birth: '1990-02-18', joining_date: '2020-07-20', department_id: 2, designation: 'Senior HR Business Partner', basic_salary: 70000, employment_status: 'Active' },
    { employee_id: 5, employee_name: 'Vikram Malhotra', email: 'vikram.malhotra@technova.com', phone: '+91 98765 43214', address: '302 Bandra West, Mumbai, MH', gender: 'Male', date_of_birth: '1988-12-30', joining_date: '2019-11-01', department_id: 3, designation: 'Chief Financial Controller', basic_salary: 110000, employment_status: 'Active' },
    { employee_id: 6, employee_name: 'Neha Kulkarni', email: 'neha.kulkarni@technova.com', phone: '+91 98765 43215', address: '56 Shivaji Nagar, Pune, MH', gender: 'Female', date_of_birth: '1995-05-14', joining_date: '2022-09-12', department_id: 3, designation: 'Senior Corporate Accountant', basic_salary: 58000, employment_status: 'Active' },
    { employee_id: 7, employee_name: 'Aditya Sen', email: 'aditya.sen@technova.com', phone: '+91 98765 43216', address: '12 Salt Lake, Kolkata, WB', gender: 'Male', date_of_birth: '1993-09-09', joining_date: '2021-08-16', department_id: 4, designation: 'Growth Marketing Lead', basic_salary: 67000, employment_status: 'Active' },
    { employee_id: 8, employee_name: 'Tanvi Patel', email: 'tanvi.patel@technova.com', phone: '+91 98765 43217', address: '89 SG Highway, Ahmedabad, GJ', gender: 'Female', date_of_birth: '1997-03-27', joining_date: '2023-02-01', department_id: 4, designation: 'Digital Sales Strategist', basic_salary: 52000, employment_status: 'Active' },
    { employee_id: 9, employee_name: 'Rahul Joshi', email: 'rahul.joshi@technova.com', phone: '+91 98765 43218', address: '23 Whitefield, Bengaluru, KA', gender: 'Male', date_of_birth: '1991-07-19', joining_date: '2020-02-10', department_id: 5, designation: 'DevOps & IT Admin', basic_salary: 72000, employment_status: 'Active' },
    { employee_id: 10, employee_name: 'Meera Iyer', email: 'meera.iyer@technova.com', phone: '+91 98765 43219', address: '64 Anna Nagar, Chennai, TN', gender: 'Female', date_of_birth: '1998-10-12', joining_date: '2024-01-10', department_id: 1, designation: 'QA Automation Engineer', basic_salary: 48000, employment_status: 'Active' },
    { employee_id: 11, employee_name: 'Karan Singhania', email: 'karan.singhania@technova.com', phone: '+91 98765 43220', address: '18 Cyber City, Gurugram, HR', gender: 'Male', date_of_birth: '1992-06-25', joining_date: '2022-04-18', department_id: 2, designation: 'Talent Acquisition Associate', basic_salary: 45000, employment_status: 'Active' },
    { employee_id: 12, employee_name: 'Suresh Menon', email: 'suresh.menon@technova.com', phone: '+91 98765 43221', address: '91 Kakkanad, Kochi, KL', gender: 'Male', date_of_birth: '1985-01-08', joining_date: '2018-05-14', department_id: 5, designation: 'Senior Facilities Manager', basic_salary: 60000, employment_status: 'Inactive' }
  ],
  users: [
    { user_id: 1, username: 'admin', password_hash: 'scrypt:32768:8:1$VFBIFB7ikDPZ1FMu$597edfb5c9a7acb75b465b4a0e45196596ceab9cbdea820ba6317e93f73412dacf496374cb505bac50bec824b5ccee668e9f7ac3836fe11f0379777e5754839f', role: 'Admin', employee_id: null },
    { user_id: 2, username: 'emp101', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 1 },
    { user_id: 3, username: 'emp102', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 2 },
    { user_id: 4, username: 'emp103', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 3 },
    { user_id: 5, username: 'emp104', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 4 },
    { user_id: 6, username: 'emp105', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 5 },
    { user_id: 7, username: 'emp106', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 6 },
    { user_id: 8, username: 'emp107', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 7 },
    { user_id: 9, username: 'emp108', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 8 },
    { user_id: 10, username: 'emp109', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 9 },
    { user_id: 11, username: 'emp110', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 10 },
    { user_id: 12, username: 'emp111', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 11 },
    { user_id: 13, username: 'emp112', password_hash: 'scrypt:32768:8:1$XCQnG6JxfEKuGpNU$e2aedf143d287428e66591590a55113ef5b1e95e23317238bdf53ed5d606aade81918b5b20ebf160271ed40f8ebcf8f33941d4c6104fb562490b0511c8cdbe95', role: 'Employee', employee_id: 12 }
  ],
  attendance: [
    { attendance_id: 1, employee_id: 1, attendance_date: '2026-11-28', check_in: '09:05:00', check_out: '18:10:00', status: 'Present', work_mode: 'Office (Biometric)' },
    { attendance_id: 2, employee_id: 2, attendance_date: '2026-11-28', check_in: '09:15:00', check_out: '18:05:00', status: 'Present', work_mode: 'Office (Biometric)' },
    { attendance_id: 3, employee_id: 3, attendance_date: '2026-11-28', check_in: '09:50:00', check_out: '18:45:00', status: 'Late', work_mode: 'Home (WFH)' },
    { attendance_id: 4, employee_id: 4, attendance_date: '2026-11-28', check_in: '09:00:00', check_out: '18:00:00', status: 'Present', work_mode: 'Office (Biometric)' },
    { attendance_id: 5, employee_id: 5, attendance_date: '2026-11-28', check_in: '08:45:00', check_out: '18:00:00', status: 'Present', work_mode: 'Office (Biometric)' }
  ],
  payroll: [
    { payroll_id: 1, employee_id: 1, month: 11, year: 2026, basic_salary: 95000, allowances: 9500, deductions: 4750, working_days: 26, present_days: 26, net_salary: 99750, payment_status: 'Paid', payment_date: '2026-11-25' },
    { payroll_id: 2, employee_id: 2, month: 11, year: 2026, basic_salary: 78000, allowances: 7800, deductions: 3900, working_days: 26, present_days: 25.5, net_salary: 80400, payment_status: 'Paid', payment_date: '2026-11-25' },
    { payroll_id: 3, employee_id: 3, month: 11, year: 2026, basic_salary: 62000, allowances: 6200, deductions: 3100, working_days: 26, present_days: 26, net_salary: 65100, payment_status: 'Paid', payment_date: '2026-11-25' }
  ],
  employee_activity_log: [
    { log_id: 1, action_type: 'USER_ADDED', employee_id: '1', employee_name: 'Aarav Sharma', email: 'aarav.sharma@technova.com', department_name: 'Engineering & IT', designation: 'Lead Full Stack Architect', basic_salary: 95000, details: 'Initial corporate roster onboarding.', performed_by: 'HR Admin', created_at: '2021-03-10 09:00:00' },
    { log_id: 2, action_type: 'USER_ADDED', employee_id: '2', employee_name: 'Priya Nair', email: 'priya.nair@technova.com', department_name: 'Engineering & IT', designation: 'Senior Backend Engineer', basic_salary: 78000, details: 'Initial corporate roster onboarding.', performed_by: 'HR Admin', created_at: '2022-01-15 09:00:00' },
    { log_id: 3, action_type: 'USER_ADDED', employee_id: '3', employee_name: 'Rohan Verma', email: 'rohan.verma@technova.com', department_name: 'Engineering & IT', designation: 'Frontend UI/UX Specialist', basic_salary: 62000, details: 'Initial corporate roster onboarding.', performed_by: 'HR Admin', created_at: '2023-06-01 09:00:00' }
  ],
  salary_audit: [
    { audit_id: 1, employee_id: 1, old_salary: 85000, new_salary: 95000, changed_at: '2026-04-01 10:00:00', changed_by: 'Annual Appraisal Committee' },
    { audit_id: 2, employee_id: 2, old_salary: 70000, new_salary: 78000, changed_at: '2026-04-01 10:00:00', changed_by: 'Annual Appraisal Committee' }
  ],
  leave_requests: [
    { leave_id: 1, employee_id: 2, leave_type: 'Medical Leave', start_date: '2026-11-04', end_date: '2026-11-04', reason: 'Fever and viral throat infection.', leave_status: 'Approved', applied_date: '2026-11-03', action_by: 'admin', action_comment: 'Get well soon. Approved.' },
    { leave_id: 2, employee_id: 6, leave_type: 'Casual Leave', start_date: '2026-11-05', end_date: '2026-11-05', reason: 'Personal family function.', leave_status: 'Approved', applied_date: '2026-11-01', action_by: 'admin', action_comment: 'Approved as per casual quota.' },
    { leave_id: 3, employee_id: 3, leave_type: 'Vacation Leave', start_date: '2026-11-16', end_date: '2026-11-18', reason: 'Annual family trip to Himachal.', leave_status: 'Pending', applied_date: '2026-11-05', action_by: null, action_comment: null },
    { leave_id: 4, employee_id: 7, leave_type: 'Casual Leave', start_date: '2026-11-20', end_date: '2026-11-21', reason: 'Relocation to new apartment.', leave_status: 'Pending', applied_date: '2026-11-06', action_by: null, action_comment: null },
    { leave_id: 5, employee_id: 1, leave_type: 'Conference Leave', start_date: '2026-11-25', end_date: '2026-11-26', reason: 'Speaker at National Web Dev Summit.', leave_status: 'Approved', applied_date: '2026-10-28', action_by: 'admin', action_comment: 'Approved. Sponsored attendance.' },
    { leave_id: 6, employee_id: 8, leave_type: 'Sick Leave', start_date: '2026-10-15', end_date: '2026-10-16', reason: 'Migraine attack.', leave_status: 'Approved', applied_date: '2026-10-14', action_by: 'admin', action_comment: 'Approved.' },
    { leave_id: 7, employee_id: 10, leave_type: 'Personal Leave', start_date: '2026-10-20', end_date: '2026-10-22', reason: 'Wedding preparation.', leave_status: 'Rejected', applied_date: '2026-10-10', action_by: 'admin', action_comment: 'Sprint release blackout period.' },
    { leave_id: 8, employee_id: 1, leave_type: 'Casual Leave', start_date: '2026-12-05', end_date: '2026-12-06', reason: 'Family celebration and personal commitment.', leave_status: 'Pending', applied_date: '2026-11-28', action_by: null, action_comment: null }
  ]
};

let nextEmpId = 13;
let nextLogId = 4;
let nextUserId = 14;
let nextDeptId = 6;
let nextAttId = 6;
let nextLeaveId = 9;

function makeMutationResult(insertId, affectedRows = 1) {
  const obj = {
    insertId: insertId,
    affectedRows: affectedRows,
    warningStatus: 0,
    serverStatus: 2,
    [Symbol.iterator]: function* () {
      yield this;
    }
  };
  return obj;
}

function executeInMemoryQuery(sql, params = []) {
  const norm = sql.trim().replace(/\s+/g, ' ');

  // 0. MAX ID
  if (/MAX\(employee_id\)/i.test(norm)) {
    const max = inMemoryData.employees.reduce((m, e) => Math.max(m, e.employee_id), 0);
    return [{ max_id: max }];
  }

  // 1. SELECT 1 AS alive
  if (/^SELECT\s+1\s+AS\s+alive/i.test(norm)) {
    return [{ alive: 1 }];
  }

  // 2. AUTH LOGIN: SELECT users u
  if (/FROM\s+users\s+u/i.test(norm) && /SELECT/i.test(norm) && !/WHERE\s+u\.user_id\s*=\s*\?/i.test(norm)) {
    const inputVal = String(params[0] || '').trim().toLowerCase();
    let empIdParam = null;
    if (params.length >= 3 && params[2] !== undefined && params[2] !== null) {
      empIdParam = parseInt(params[2], 10);
    }
    const matchEmp = inputVal.match(/^emp[-_]?0*(\d+)$/i);
    const parsedEmpId = matchEmp ? parseInt(matchEmp[1], 10) : (!isNaN(parseInt(inputVal, 10)) ? parseInt(inputVal, 10) : (empIdParam && empIdParam > 0 ? empIdParam : null));

    const user = inMemoryData.users.find(u => {
      if (u.username.toLowerCase() === inputVal) return true;
      if (parsedEmpId && u.employee_id === parsedEmpId) return true;
      if (u.employee_id) {
        const emp = inMemoryData.employees.find(e => e.employee_id === u.employee_id);
        if (emp && emp.email.toLowerCase() === inputVal) return true;
        if (emp && parsedEmpId && emp.employee_id === parsedEmpId) return true;
      }
      return false;
    });

    if (!user) return [];
    const emp = user.employee_id ? inMemoryData.employees.find(e => e.employee_id === user.employee_id) : null;
    const dept = emp ? inMemoryData.departments.find(d => d.department_id === emp.department_id) : null;
    return [{
      user_id: user.user_id,
      username: user.username,
      password_hash: user.password_hash,
      role: user.role,
      employee_id: user.employee_id,
      employee_name: emp ? emp.employee_name : (user.role === 'Admin' ? 'System Administrator' : user.username),
      email: emp ? emp.email : 'admin@technova.com',
      designation: emp ? emp.designation : (user.role === 'Admin' ? 'Administrator' : 'Employee'),
      department_id: emp ? emp.department_id : 1,
      employment_status: emp ? emp.employment_status : 'Active',
      department_name: dept ? dept.department_name : 'Management'
    }];
  }

  // 2b. VIEW: vw_employee_details
  if (/FROM\s+vw_employee_details/i.test(norm)) {
    const formatEmp = (e) => {
      const dept = inMemoryData.departments.find(d => d.department_id === e.department_id);
      const basic = parseFloat(e.basic_salary || 0);
      const hra = parseFloat((basic * 0.4).toFixed(2));
      const da = parseFloat((basic * 0.2).toFixed(2));
      const gross = parseFloat((basic + hra + da).toFixed(2));
      return {
        employee_id: e.employee_id,
        employee_name: e.employee_name,
        email: e.email,
        phone: e.phone || '',
        address: e.address || '',
        gender: e.gender || 'Other',
        date_of_birth: e.date_of_birth,
        joining_date: e.joining_date,
        department_id: e.department_id,
        department_name: dept ? dept.department_name : 'Unassigned',
        designation: e.designation,
        basic_salary: basic,
        employment_status: e.employment_status,
        hra,
        da,
        gross_salary: gross
      };
    };

    if (/WHERE\s+employee_id\s*=\s*\?/i.test(norm)) {
      const eid = parseInt(params[0], 10);
      const emp = inMemoryData.employees.find(e => e.employee_id === eid);
      return emp ? [formatEmp(emp)] : [];
    }

    return inMemoryData.employees.map(formatEmp);
  }

  // 3. AUTH ME: SELECT users u ... WHERE u.user_id = ?
  if (/FROM\s+users\s+u.*WHERE\s+u\.user_id\s*=\s*\?/i.test(norm)) {
    const uid = parseInt(params[0], 10);
    const user = inMemoryData.users.find(u => u.user_id === uid);
    if (!user) return [];
    const emp = user.employee_id ? inMemoryData.employees.find(e => e.employee_id === user.employee_id) : null;
    const dept = emp ? inMemoryData.departments.find(d => d.department_id === emp.department_id) : null;
    return [{
      user_id: user.user_id,
      username: user.username,
      role: user.role,
      employee_id: user.employee_id,
      employee_name: emp ? emp.employee_name : 'System Administrator',
      email: emp ? emp.email : 'admin@technova.com',
      designation: emp ? emp.designation : 'Administrator',
      department_id: emp ? emp.department_id : 1,
      employment_status: emp ? emp.employment_status : 'Active',
      department_name: dept ? dept.department_name : 'Management'
    }];
  }

  // 4. EMPLOYEES: SELECT
  if (/FROM\s+employees\s+e/i.test(norm) && /SELECT/i.test(norm)) {
    // If specific employee by ID
    if (/WHERE\s+e\.employee_id\s*=\s*\?/i.test(norm) || /WHERE\s+employee_id\s*=\s*\?/i.test(norm)) {
      const eid = parseInt(params[0], 10);
      const emp = inMemoryData.employees.find(e => e.employee_id === eid);
      if (!emp) return [];
      const dept = inMemoryData.departments.find(d => d.department_id === emp.department_id);
      return [{
        ...emp,
        department_name: dept ? dept.department_name : 'Unassigned'
      }];
    }

    // List all with optional search / filter
    let results = inMemoryData.employees.map(e => {
      const dept = inMemoryData.departments.find(d => d.department_id === e.department_id);
      return {
        ...e,
        'Employee ID': e.employee_id,
        'Employee Name': e.employee_name,
        'Email Address': e.email,
        'Phone Number': e.phone,
        'Gender': e.gender,
        'Date of Birth': e.date_of_birth,
        'Joining Date': e.joining_date,
        'Department': dept ? dept.department_name : 'Unassigned',
        'Designation': e.designation,
        'Basic Salary (INR)': e.basic_salary,
        'Status': e.employment_status,
        'Last Synced with MySQL': new Date().toISOString().replace('T', ' ').slice(0, 19),
        department_name: dept ? dept.department_name : 'Unassigned'
      };
    });

    if (params && params.length > 0) {
      const searchVal = params[0];
      if (typeof searchVal === 'string' && searchVal.startsWith('%')) {
        const q = searchVal.replace(/%/g, '').toLowerCase();
        results = results.filter(e => 
          e.employee_name.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q)
        );
      }
    }

    return results;
  }

  // 5. INSERT INTO employees
  if (/^INSERT\s+INTO\s+employees/i.test(norm)) {
    const newId = nextEmpId++;
    const [name, email, phone, address, gender, dob, jdate, deptId, desig, sal] = params;
    const newEmp = {
      employee_id: newId,
      employee_name: name,
      email: email,
      phone: phone || '',
      address: address || '',
      gender: gender || 'Other',
      date_of_birth: dob || '1995-01-01',
      joining_date: jdate || new Date().toISOString().slice(0, 10),
      department_id: deptId ? parseInt(deptId, 10) : 1,
      designation: desig || 'Associate',
      basic_salary: parseFloat(sal || 50000),
      employment_status: 'Active'
    };
    inMemoryData.employees.unshift(newEmp);

    // Auto create user
    const autoUsername = 'emp' + (100 + newId);
    inMemoryData.users.push({
      user_id: nextUserId++,
      username: autoUsername,
      password_hash: 'Emp@123',
      role: 'Employee',
      employee_id: newId
    });

    // Auto log activity
    const dept = inMemoryData.departments.find(d => d.department_id === newEmp.department_id);
    inMemoryData.employee_activity_log.unshift({
      log_id: nextLogId++,
      action_type: 'USER_ADDED',
      employee_id: String(newId),
      employee_name: name,
      email: email,
      department_name: dept ? dept.department_name : 'Unassigned',
      designation: desig,
      basic_salary: newEmp.basic_salary,
      details: 'Onboarded via web management portal.',
      performed_by: 'HR Admin',
      created_at: new Date().toISOString().replace('T', ' ').slice(0, 19)
    });

    return makeMutationResult(newId, 1);
  }

  // 5b. INSERT INTO users
  if (/^INSERT\s+INTO\s+users/i.test(norm)) {
    const [uname, passHash, role, empId] = params;
    const uid = nextUserId++;
    const existing = inMemoryData.users.find(u => u.username.toLowerCase() === String(uname).toLowerCase());
    if (existing) {
      existing.password_hash = passHash;
      existing.role = role || existing.role;
      existing.employee_id = empId ? parseInt(empId, 10) : existing.employee_id;
    } else {
      inMemoryData.users.push({
        user_id: uid,
        username: uname,
        password_hash: passHash,
        role: role || 'Employee',
        employee_id: empId ? parseInt(empId, 10) : null
      });
    }
    return makeMutationResult(uid, 1);
  }

  // 6. UPDATE employees
  if (/^UPDATE\s+employees/i.test(norm)) {
    const eid = parseInt(params[params.length - 1], 10);
    const emp = inMemoryData.employees.find(e => e.employee_id === eid);
    if (emp) {
      if (/employment_status\s*=\s*\?/i.test(norm) && params.length === 2) {
        emp.employment_status = params[0];
      } else {
        // params: [name, email, phone, address, gender, dob, jdate, deptId, desig, salary, status, id]
        emp.employee_name = params[0] || emp.employee_name;
        emp.email = params[1] || emp.email;
        emp.phone = params[2] || emp.phone;
        emp.address = params[3] || emp.address;
        emp.gender = params[4] || emp.gender;
        emp.date_of_birth = params[5] || emp.date_of_birth;
        emp.joining_date = params[6] || emp.joining_date;
        emp.department_id = params[7] ? parseInt(params[7], 10) : emp.department_id;
        emp.designation = params[8] || emp.designation;
        emp.basic_salary = params[9] !== undefined ? parseFloat(params[9]) : emp.basic_salary;
        emp.employment_status = params[10] || emp.employment_status;
      }
      return makeMutationResult(0, 1);
    }
    return makeMutationResult(0, 0);
  }

  // 7. DELETE FROM employees
  if (/^DELETE\s+FROM\s+employees/i.test(norm)) {
    const eid = parseInt(params[0], 10);
    const idx = inMemoryData.employees.findIndex(e => e.employee_id === eid);
    if (idx !== -1) {
      const removed = inMemoryData.employees[idx];
      inMemoryData.employees.splice(idx, 1);
      
      // Auto log removal
      inMemoryData.employee_activity_log.unshift({
        log_id: nextLogId++,
        action_type: 'USER_REMOVED',
        employee_id: String(eid),
        employee_name: removed.employee_name,
        email: removed.email,
        department_name: 'N/A',
        designation: removed.designation,
        basic_salary: removed.basic_salary,
        details: 'Permanently removed from database.',
        performed_by: 'HR Admin',
        created_at: new Date().toISOString().replace('T', ' ').slice(0, 19)
      });
      return makeMutationResult(0, 1);
    }
    return makeMutationResult(0, 0);
  }

  // 8. DEPARTMENTS
  if (/FROM\s+departments/i.test(norm) && /SELECT/i.test(norm)) {
    return inMemoryData.departments.map(d => {
      const empsInDept = inMemoryData.employees.filter(e => e.department_id === d.department_id);
      const activeEmps = empsInDept.filter(e => e.employment_status === 'Active');
      const totalSal = activeEmps.reduce((acc, e) => acc + parseFloat(e.basic_salary || 0), 0);
      return {
        department_id: d.department_id,
        department_name: d.department_name,
        description: d.description || '',
        total_employees: empsInDept.length,
        active_employees: activeEmps.length,
        average_salary: activeEmps.length > 0 ? totalSal / activeEmps.length : 0
      };
    });
  }

  // 8b. INSERT INTO departments
  if (/^INSERT\s+INTO\s+departments/i.test(norm)) {
    const [deptName, desc] = params;
    const newDeptId = nextDeptId++;
    inMemoryData.departments.push({
      department_id: newDeptId,
      department_name: deptName,
      description: desc || ''
    });
    return makeMutationResult(newDeptId, 1);
  }

  // 8c. UPDATE departments
  if (/^UPDATE\s+departments/i.test(norm)) {
    const [deptName, desc, deptId] = params;
    const dept = inMemoryData.departments.find(d => d.department_id === parseInt(deptId, 10));
    if (dept) {
      dept.department_name = deptName;
      dept.description = desc || '';
      return makeMutationResult(0, 1);
    }
    return makeMutationResult(0, 0);
  }

  // 8d. DELETE FROM departments
  if (/^DELETE\s+FROM\s+departments/i.test(norm)) {
    const deptId = parseInt(params[0], 10);
    const idx = inMemoryData.departments.findIndex(d => d.department_id === deptId);
    if (idx !== -1) {
      inMemoryData.departments.splice(idx, 1);
      return makeMutationResult(0, 1);
    }
    return makeMutationResult(0, 0);
  }

  // 9. DASHBOARD STATS
  if (/COUNT\(\*\)\s+AS\s+total_employees/i.test(norm) || /dashboard/i.test(norm) || /stats/i.test(norm)) {
    const total = inMemoryData.employees.length;
    const active = inMemoryData.employees.filter(e => e.employment_status === 'Active').length;
    const totalPayroll = inMemoryData.employees.reduce((acc, e) => acc + parseFloat(e.basic_salary || 0), 0);
    return [{
      total_employees: total,
      active_employees: active,
      inactive_employees: total - active,
      total_departments: inMemoryData.departments.length,
      monthly_payroll: totalPayroll,
      attendance_today_pct: 95.5
    }];
  }

  // 10. ATTENDANCE SELECT
  if (/FROM\s+attendance/i.test(norm) && /SELECT/i.test(norm)) {
    let records = [...inMemoryData.attendance];

    // Check if query is looking for single today swipe: WHERE employee_id = ? AND attendance_date = ?
    if (/WHERE\s+employee_id\s*=\s*\?\s+AND\s+attendance_date\s*=\s*\?/i.test(norm)) {
      const eid = parseInt(params[0], 10);
      const attDate = String(params[1]);
      const matched = records.find(a => a.employee_id === eid && a.attendance_date === attDate);
      return matched ? [{
        attendance_id: matched.attendance_id,
        employee_id: matched.employee_id,
        attendance_date: matched.attendance_date,
        check_in: matched.check_in ? String(matched.check_in).slice(0, 5) : null,
        check_out: matched.check_out ? String(matched.check_out).slice(0, 5) : null,
        status: matched.status,
        work_mode: matched.work_mode || 'Office (Biometric)'
      }] : [];
    }

    // Apply parameterized filters sequentially
    let pIdx = 0;
    if (/a\.attendance_date\s*=\s*\?/i.test(norm)) {
      const attDate = String(params[pIdx++]);
      records = records.filter(a => a.attendance_date === attDate);
    }
    if (/WHERE\s+(a\.)?employee_id\s*=\s*\?/i.test(norm) && !/AND\s+e\.department_id/i.test(norm)) {
      const eid = parseInt(params[pIdx++], 10);
      records = records.filter(a => a.employee_id === eid);
    }
    if (/MONTH\((a\.)?attendance_date\)\s*=\s*\?/i.test(norm)) {
      const m = parseInt(params[pIdx++], 10);
      records = records.filter(a => parseInt(String(a.attendance_date).split('-')[1], 10) === m);
    }
    if (/YEAR\((a\.)?attendance_date\)\s*=\s*\?/i.test(norm)) {
      const y = parseInt(params[pIdx++], 10);
      records = records.filter(a => parseInt(String(a.attendance_date).split('-')[0], 10) === y);
    }
    if (/e\.department_id\s*=\s*\?/i.test(norm)) {
      const did = parseInt(params[pIdx++], 10);
      records = records.filter(a => {
        const emp = inMemoryData.employees.find(e => e.employee_id === a.employee_id);
        return emp && emp.department_id === did;
      });
    }
    if (/AND\s+a\.employee_id\s*=\s*\?/i.test(norm)) {
      const eid = parseInt(params[pIdx++], 10);
      records = records.filter(a => a.employee_id === eid);
    }
    if (/a\.status\s*=\s*\?/i.test(norm)) {
      const st = String(params[pIdx++]);
      records = records.filter(a => a.status === st);
    }

    if (/LIMIT\s+5/i.test(norm)) {
      records = records.slice(0, 5);
    }

    return records.map(a => {
      const emp = inMemoryData.employees.find(e => e.employee_id === a.employee_id);
      const dept = emp ? inMemoryData.departments.find(d => d.department_id === emp.department_id) : null;
      return {
        attendance_id: a.attendance_id,
        employee_id: a.employee_id,
        employee_name: emp ? emp.employee_name : `EMP-${String(a.employee_id).padStart(4, '0')}`,
        department_name: dept ? dept.department_name : 'General',
        attendance_date: a.attendance_date,
        check_in: a.check_in ? String(a.check_in).slice(0, 5) : null,
        check_out: a.check_out ? String(a.check_out).slice(0, 5) : null,
        status: a.status,
        work_mode: a.work_mode || 'Office (Biometric)'
      };
    });
  }

  // 10b. ATTENDANCE INSERT / UPDATE / CHECKIN
  if (/^INSERT\s+INTO\s+attendance/i.test(norm)) {
    let empId, attDate, checkIn, checkOut, status, workMode;
    if (/work_mode/i.test(norm)) {
      if (params.length === 5) {
        // checkin: [empId, today, nowTime, initialStatus, workMode]
        [empId, attDate, checkIn, status, workMode] = params;
        checkOut = null;
      } else {
        // admin mark: [empId, attDate, checkIn, checkOut, status, workMode]
        [empId, attDate, checkIn, checkOut, status, workMode] = params;
      }
    } else {
      [empId, attDate, checkIn, checkOut, status] = params;
      workMode = 'Office (Biometric)';
    }

    const parsedEmpId = parseInt(empId, 10);
    const existing = inMemoryData.attendance.find(a => 
      a.employee_id === parsedEmpId && 
      a.attendance_date === attDate
    );
    if (existing) {
      existing.check_in = checkIn || existing.check_in;
      existing.check_out = checkOut !== undefined ? (checkOut || existing.check_out) : existing.check_out;
      existing.status = status || existing.status;
      existing.work_mode = workMode || existing.work_mode || 'Office (Biometric)';
      return makeMutationResult(existing.attendance_id, 1);
    } else {
      const newAttId = nextAttId++;
      inMemoryData.attendance.unshift({
        attendance_id: newAttId,
        employee_id: parsedEmpId,
        attendance_date: attDate,
        check_in: checkIn || '09:00:00',
        check_out: checkOut || null,
        status: status || 'Present',
        work_mode: workMode || 'Office (Biometric)'
      });
      return makeMutationResult(newAttId, 1);
    }
  }

  // 10c. ATTENDANCE CHECKOUT UPDATE
  if (/^UPDATE\s+attendance/i.test(norm)) {
    if (/check_out/i.test(norm)) {
      const [checkOut, empId, attDate] = params;
      const parsedEmpId = parseInt(empId, 10);
      const existing = inMemoryData.attendance.find(a => 
        a.employee_id === parsedEmpId && 
        (!attDate || a.attendance_date === attDate)
      );
      if (existing) {
        existing.check_out = checkOut || '18:00:00';
        return makeMutationResult(existing.attendance_id, 1);
      }
    }
    return makeMutationResult(0, 1);
  }

  // 10d. UDFs
  if (/fn_working_days/i.test(norm)) {
    return [{ working_days: 26 }];
  }

  if (/fn_total_present_days/i.test(norm)) {
    if (/SUM\(/i.test(norm)) {
      return [{
        effective_present_days: 22,
        present_days: 20,
        late_days: 2,
        half_days: 0,
        absent_days: 2
      }];
    }
    return [{ effective_present_days: 22 }];
  }

  // 11. PAYROLL
  if (/FROM\s+payroll/i.test(norm)) {
    let records = inMemoryData.payroll;
    if (/WHERE\s+(p\.)?employee_id\s*=\s*\?/i.test(norm)) {
      const eid = parseInt(params[0], 10);
      records = records.filter(p => p.employee_id === eid);
    }
    return records.map(p => {
      const emp = inMemoryData.employees.find(e => e.employee_id === p.employee_id);
      const dept = emp ? inMemoryData.departments.find(d => d.department_id === emp.department_id) : null;
      return {
        ...p,
        employee_name: emp ? emp.employee_name : `EMP-${String(p.employee_id).padStart(4, '0')}`,
        designation: emp ? emp.designation : 'Employee',
        department_name: dept ? dept.department_name : 'General',
        gross_salary: (parseFloat(p.basic_salary || 0) + parseFloat(p.allowances || 0)),
        generated_date: p.payment_date || '2026-11-25'
      };
    });
  }

  // 12. ACTIVITY LOGS / EXCEL LOGS
  if (/FROM\s+employee_activity_log/i.test(norm) || /activity_history/i.test(norm)) {
    return inMemoryData.employee_activity_log.map(l => ({
      ...l,
      'Log ID': l.log_id,
      'Action Type': l.action_type,
      'Employee ID': l.employee_id,
      'Employee Name': l.employee_name,
      'Email': l.email,
      'Department': l.department_name,
      'Designation': l.designation,
      'Basic Salary': l.basic_salary,
      'Event Description': l.details,
      'Performed By': l.performed_by,
      'Timestamp': l.created_at
    }));
  }

  // 13. SALARY AUDIT
  if (/FROM\s+salary_audit/i.test(norm)) {
    return inMemoryData.salary_audit;
  }

  // 14a. CHECK OVERLAPPING LEAVES
  if (/FROM\s+leave_requests/i.test(norm) && /leave_status\s+IN/i.test(norm) && /end_date/i.test(norm)) {
    const eid = parseInt(params[0], 10);
    const reqStart = String(params[1]);
    const reqEnd = String(params[2]);
    return inMemoryData.leave_requests.filter(l => 
      l.employee_id === eid &&
      (l.leave_status === 'Pending' || l.leave_status === 'Approved') &&
      (reqStart <= l.end_date && reqEnd >= l.start_date)
    );
  }

  // 14. LEAVES SELECT
  if (/FROM\s+leave_requests/i.test(norm) && /SELECT/i.test(norm)) {
    if (/COUNT\(\*\)\s+AS\s+pending_count/i.test(norm)) {
      const pendingCount = inMemoryData.leave_requests.filter(l => l.leave_status === 'Pending').length;
      return [{ pending_count: pendingCount }];
    }

    let records = [...inMemoryData.leave_requests];
    let pIdx = 0;
    if (/l\.leave_status\s*=\s*\?/i.test(norm)) {
      const st = String(params[pIdx++]);
      records = records.filter(l => l.leave_status === st);
    }
    if (/WHERE\s+(l\.)?employee_id\s*=\s*\?/i.test(norm) || /AND\s+l\.employee_id\s*=\s*\?/i.test(norm)) {
      const eid = parseInt(params[pIdx++], 10);
      records = records.filter(l => l.employee_id === eid);
    }

    records.sort((a, b) => b.leave_id - a.leave_id);
    const limitMatch = norm.match(/LIMIT\s+(\d+)/i);
    if (limitMatch) {
      records = records.slice(0, parseInt(limitMatch[1], 10));
    }

    return records.map(l => {
      const emp = inMemoryData.employees.find(e => e.employee_id === l.employee_id);
      const dept = emp ? inMemoryData.departments.find(d => d.department_id === emp.department_id) : null;
      let duration = 1;
      try {
        const s = new Date(l.start_date);
        const e = new Date(l.end_date);
        duration = Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1);
      } catch (_) {}
      return {
        ...l,
        employee_name: emp ? emp.employee_name : `EMP-${String(l.employee_id).padStart(4, '0')}`,
        department_name: dept ? dept.department_name : 'General',
        duration_days: duration
      };
    });
  }

  // 14b. APPLY LEAVE INSERT
  if (/^INSERT\s+INTO\s+leave_requests/i.test(norm)) {
    const [empId, ltype, sdate, edate, reason] = params;
    const newLId = nextLeaveId++;
    inMemoryData.leave_requests.unshift({
      leave_id: newLId,
      employee_id: parseInt(empId, 10),
      leave_type: ltype,
      start_date: sdate,
      end_date: edate,
      reason: reason || '',
      leave_status: 'Pending',
      applied_date: new Date().toISOString().slice(0, 10),
      action_by: null,
      action_comment: null
    });
    return makeMutationResult(newLId, 1);
  }

  // 14c. UPDATE LEAVE STATUS
  if (/^UPDATE\s+leave_requests/i.test(norm)) {
    const status = params[0];
    const actionBy = params[1];
    const comment = params[2];
    const lid = parseInt(params[params.length - 1], 10);
    const lv = inMemoryData.leave_requests.find(l => l.leave_id === lid);
    if (lv) {
      lv.leave_status = status;
      lv.action_by = actionBy || 'admin';
      lv.action_comment = comment !== undefined ? comment : lv.action_comment;
      return makeMutationResult(0, 1);
    }
    return makeMutationResult(0, 0);
  }

  // Default empty list
  return [];
}

/**
 * Execute a parameterized SQL query with automatic error handling and cloud fallback.
 */
async function query(sql, params = []) {
  if (useFallback || !pool) {
    return executeInMemoryQuery(sql, params);
  }

  try {
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (error) {
    const isConnError = error.code === 'ECONNREFUSED' || 
                        error.code === 'ETIMEDOUT' || 
                        error.code === 'ENOTFOUND' ||
                        error.code === 'PROTOCOL_CONNECTION_LOST';

    if (isConnError) {
      console.warn(`[DB] MySQL server connection error (${error.code}). Activating in-memory compatibility engine.`);
      useFallback = true;
      return executeInMemoryQuery(sql, params);
    }

    console.error('SQL Execution Error:', {
      message: error.message,
      code: error.code,
      sql: sql.replace(/\s+/g, ' ').trim()
    });
    throw error;
  }
}

/**
 * Helper to run a callback inside a managed transaction
 */
async function withTransaction(callback) {
  if (useFallback || !pool) {
    return await callback({ query });
  }

  let connection;
  try {
    connection = await pool.getConnection();
  } catch (e) {
    useFallback = true;
    return await callback({ query });
  }

  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  query,
  withTransaction,
  inMemoryData
};
