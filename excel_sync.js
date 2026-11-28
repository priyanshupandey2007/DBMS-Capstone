/**
 * Live Excel Sync Module
 * Automatically synchronizes the MySQL smart_employee_db data with an actual
 * Microsoft Excel (.xlsx) file on disk whenever an employee is added, removed, or updated.
 */

const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');
const os = require('os');
const db = require('./db');

const EXCEL_FILE_PATH = process.env.VERCEL
  ? path.join(os.tmpdir(), 'employees_live_data.xlsx')
  : path.join(__dirname, 'employees_live_data.xlsx');

/**
 * Synchronize all employees and audit logs from MySQL into employees_live_data.xlsx
 */
async function syncEmployeesToExcel() {
  try {
    // 1. Fetch current active and inactive employees from MySQL
    const employees = await db.query(`
      SELECT 
        e.employee_id AS 'Employee ID',
        e.employee_name AS 'Employee Name',
        e.email AS 'Email Address',
        COALESCE(e.phone, 'N/A') AS 'Phone Number',
        e.gender AS 'Gender',
        DATE_FORMAT(e.date_of_birth, '%Y-%m-%d') AS 'Date of Birth',
        DATE_FORMAT(e.joining_date, '%Y-%m-%d') AS 'Joining Date',
        COALESCE(d.department_name, 'Unassigned') AS 'Department',
        e.designation AS 'Designation',
        e.basic_salary AS 'Basic Salary (INR)',
        e.employment_status AS 'Status',
        DATE_FORMAT(NOW(), '%Y-%m-%d %H:%i:%s') AS 'Last Synced with MySQL'
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.department_id
      ORDER BY e.employee_id ASC
    `);

    // 2. Fetch add/remove/deactivate activity history from MySQL
    const activityLogs = await db.query(`
      SELECT 
        log_id AS 'Log ID',
        action_type AS 'Action Type',
        COALESCE(employee_id, 'N/A') AS 'Employee ID',
        employee_name AS 'Employee Name',
        COALESCE(email, 'N/A') AS 'Email',
        COALESCE(department_name, 'N/A') AS 'Department',
        COALESCE(designation, 'N/A') AS 'Designation',
        COALESCE(basic_salary, 0.00) AS 'Basic Salary',
        details AS 'Event Description',
        performed_by AS 'Performed By',
        DATE_FORMAT(logged_at, '%Y-%m-%d %H:%i:%s') AS 'Timestamp'
      FROM employee_activity_log
      ORDER BY log_id DESC
    `);

    // 3. Create Workbook
    const workbook = XLSX.utils.book_new();

    // 4. Create "Live_Employees" Sheet
    const wsEmployees = XLSX.utils.json_to_sheet(employees);
    // Set column widths for clean readability in Excel
    wsEmployees['!cols'] = [
      { wch: 14 }, // Employee ID
      { wch: 22 }, // Employee Name
      { wch: 30 }, // Email Address
      { wch: 18 }, // Phone Number
      { wch: 10 }, // Gender
      { wch: 14 }, // Date of Birth
      { wch: 14 }, // Joining Date
      { wch: 22 }, // Department
      { wch: 25 }, // Designation
      { wch: 18 }, // Basic Salary
      { wch: 12 }, // Status
      { wch: 22 }  // Last Synced
    ];
    XLSX.utils.book_append_sheet(workbook, wsEmployees, 'Live_Employees');

    // 5. Create "Audit_Add_Remove_Log" Sheet
    const wsAudit = XLSX.utils.json_to_sheet(activityLogs);
    wsAudit['!cols'] = [
      { wch: 10 }, // Log ID
      { wch: 18 }, // Action Type
      { wch: 14 }, // Employee ID
      { wch: 22 }, // Employee Name
      { wch: 30 }, // Email
      { wch: 20 }, // Department
      { wch: 22 }, // Designation
      { wch: 15 }, // Basic Salary
      { wch: 45 }, // Description
      { wch: 14 }, // Performed By
      { wch: 22 }  // Timestamp
    ];
    XLSX.utils.book_append_sheet(workbook, wsAudit, 'Audit_Add_Remove_Log');

    // 6. Write file to disk
    XLSX.writeFile(workbook, EXCEL_FILE_PATH);
    console.log(`[EXCEL SYNC] Synchronized ${employees.length} employees & ${activityLogs.length} audit logs to: ${EXCEL_FILE_PATH}`);

    return {
      success: true,
      filePath: EXCEL_FILE_PATH,
      totalEmployees: employees.length,
      totalLogs: activityLogs.length,
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('[EXCEL SYNC ERROR]', error);
    return { success: false, error: error.message };
  }
}

module.exports = {
  syncEmployeesToExcel,
  EXCEL_FILE_PATH
};
