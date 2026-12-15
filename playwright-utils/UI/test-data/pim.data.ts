// TEST_ENV selects the data set and defaults to qa.
const ENV = process.env.TEST_ENV || 'qa'

// QA environment test data
const qaTestData = {
  // Employee List cases
  'QA-602': {
    employee: { firstNamePrefix: 'Qa', middleName: 'Ui', lastName: 'Employee', employeeIdPrefix: 'QA' },
  },
}

// RC environment test data
const rcTestData: typeof qaTestData = {
  'QA-602': {
    employee: { firstNamePrefix: 'Rc', middleName: 'Ui', lastName: 'Employee', employeeIdPrefix: 'RC' },
  },
}

// Regression environment test data
const regressionTestData: typeof qaTestData = {
  'QA-602': {
    employee: { firstNamePrefix: 'Reg', middleName: 'Ui', lastName: 'Employee', employeeIdPrefix: 'RG' },
  },
}

// Export test data based on environment
let testData = qaTestData
if (ENV === 'rc') {
  testData = rcTestData
}
if (ENV === 'regression') {
  testData = regressionTestData
}

export { testData }
