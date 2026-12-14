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
  // Job titles cases
  'QA-411': {
    // Job titles are unique; the exact title is kept by choice, so a leftover
    // "Bhangra Instructor" on the demo makes the save fail until it is removed
    jobTitle: {
      title: 'Bhangra Instructor',
      description: 'Malwai Gidda Instructor with boliyan',
      // The image itself is generated per run; only its name prefix is data
      specificationFileNamePrefix: 'bhangra-',
      note: 'Bhangra keeps body fit and mood happy',
    },
  },
  'QA-412': {
    // QA-411 creates the exact "Bhangra Instructor" in the same file and the two run in
    // parallel, so this case's title is a prefix the page object completes per run
    jobTitle: {
      titlePrefix: 'Bhangra - Gidda Instructor ',
      description: 'Malwai Gidda Instructor with boliyan',
      specificationFileNamePrefix: 'bhangra-',
      note: 'Bhangra keeps body fit and mood happy',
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
  // Job titles cases
  'QA-411': {
    jobTitle: {
      title: 'Bhangra Instructor',
      description: 'Malwai Gidda Instructor with boliyan',
      specificationFileNamePrefix: 'bhangra-',
      note: 'Bhangra keeps body fit and mood happy',
    },
  },
  'QA-412': {
    jobTitle: {
      titlePrefix: 'Bhangra Instructor ',
      description: 'Malwai Gidda Instructor with boliyan',
      specificationFileNamePrefix: 'bhangra-',
      note: 'Bhangra keeps body fit and mood happy',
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
  // Job titles cases
  'QA-411': {
    jobTitle: {
      title: 'Bhangra Instructor',
      description: 'Malwai Gidda Instructor with boliyan',
      specificationFileNamePrefix: 'bhangra-',
      note: 'Bhangra keeps body fit and mood happy',
    },
  },
  'QA-412': {
    jobTitle: {
      titlePrefix: 'Bhangra Instructor ',
      description: 'Malwai Gidda Instructor with boliyan',
      specificationFileNamePrefix: 'bhangra-',
      note: 'Bhangra keeps body fit and mood happy',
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
