// Get environment from process.env. TEST_ENV selects the data set and defaults to qa.
const ENV = process.env.TEST_ENV || 'qa'

// QA environment test data
const qaTestData = {
  // Employees cases
  'QA-601': {
    employee: { firstNamePrefix: 'Qa', middleName: 'Api', lastName: 'Employee', employeeIdPrefix: 'QA' },
    // What GET /pim/employees/{empNumber} answers for an employee that no longer exists
    missingEmployeeMessage: 'Invalid Parameter',
  },
}

// RC environment test data
const rcTestData: typeof qaTestData = {
  'QA-601': {
    employee: { firstNamePrefix: 'Rc', middleName: 'Api', lastName: 'Employee', employeeIdPrefix: 'RC' },
    missingEmployeeMessage: 'Invalid Parameter',
  },
}

// Regression environment test data
const regressionTestData: typeof qaTestData = {
  'QA-601': {
    employee: { firstNamePrefix: 'Reg', middleName: 'Api', lastName: 'Employee', employeeIdPrefix: 'RG' },
    missingEmployeeMessage: 'Invalid Parameter',
  },
}

// Export test data based on environment
let testData = qaTestData
if (ENV === 'qa') {
  testData = qaTestData
}
if (ENV === 'rc') {
  testData = rcTestData
}
if (ENV === 'regression') {
  testData = regressionTestData
}

export { testData }
