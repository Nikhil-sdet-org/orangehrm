// Get environment from process.env. TEST_ENV selects the data set and defaults to qa.
const ENV = process.env.TEST_ENV || 'qa'

// QA environment test data
const qaTestData = {
  // Skills cases
  'QA-401': {
    // Skill names are unique; the exact name is kept by choice, so a leftover
    // "Bhangra" on the demo makes the save fail until it is removed
    skill: {
      name: 'Bhangra',
      description: 'Malwai Gidda',
    },
  },
}

// RC environment test data
const rcTestData: typeof qaTestData = {
  // Skills cases
  'QA-401': {
    skill: {
      name: 'Bhangra',
      description: 'Malwai Gidda',
    },
  },
}

// Regression environment test data
const regressionTestData: typeof qaTestData = {
  // Skills cases
  'QA-401': {
    skill: {
      name: 'Bhangra',
      description: 'Malwai Gidda',
    },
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
