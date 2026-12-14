// Get environment from process.env. TEST_ENV selects the data set and defaults to qa.
const ENV = process.env.TEST_ENV || 'qa'

// QA environment test data
const qaTestData = {
  // Candidates cases
  'QA-201': {
    vacancy: {
      namePrefix: 'QA Vacancy ',
      jobTitle: 'QA Engineer',
      // Any employee will do as hiring manager; the hint only has to match one
      hiringManagerHint: 'a',
    },
    candidate: {
      firstNamePrefix: 'Qa',
      emailDomain: 'example.com',
      resumeFileNamePrefix: 'qa-resume-',
      keywords: 'playwright, automation, typescript',
      // OrangeHRM's demo is localized to yyyy-dd-mm
      dateOfApplication: '2026-10-11',
      notes: 'Created by the QA-201 automation run',
    },
  },
  // Vacancy cases
  'QA-202': {
    vacancy: {
      namePrefix: 'QA Hire Vacancy ',
      jobTitle: 'QA Engineer',
      // Any employee will do as hiring manager; the hint only has to match one
      hiringManagerHint: 'a',
    },
    candidate: {
      firstNamePrefix: 'Qh',
      emailDomain: 'example.com',
      resumeFileNamePrefix: 'qa-hire-resume-',
      keywords: 'playwright, automation, typescript',
      // OrangeHRM's demo is localized to yyyy-dd-mm
      dateOfApplication: '2026-10-11',
      notes: 'Created by the QA-202 automation run',
    },
    interview: {
      title: 'Technical Interview',
      // Any employee can interview; the hint only has to match one
      interviewerHint: 'a',
      // Typed in the demo's yyyy-dd-mm; Candidate History prints the same day as yyyy-mm-dd
      date: '2026-20-12',
      dateInHistory: '2026-12-20',
      notes: 'Interview scheduled by the QA-202 automation run',
    },
    statusNotes: {
      shortlist: 'Shortlisted by the QA-202 automation run',
      interviewPassed: 'Interview passed in the QA-202 automation run',
      offerJob: 'Job offered by the QA-202 automation run',
      hire: 'Hired by the QA-202 automation run',
    },
  },
}

// RC environment test data
const rcTestData: typeof qaTestData = {
  'QA-201': {
    vacancy: {
      namePrefix: 'RC Vacancy ',
      jobTitle: 'QA Engineer',
      // Any employee will do as hiring manager; the hint only has to match one
      hiringManagerHint: 'a',
    },
    candidate: {
      firstNamePrefix: 'Rc',
      emailDomain: 'example.com',
      resumeFileNamePrefix: 'rc-resume-',
      keywords: 'playwright, automation, typescript',
      dateOfApplication: '2026-10-11',
      notes: 'Created by the QA-201 automation run',
    },
  },
  // Vacancy cases
  'QA-202': {
    vacancy: {
      namePrefix: 'RC Hire Vacancy ',
      jobTitle: 'QA Engineer',
      // Any employee will do as hiring manager; the hint only has to match one
      hiringManagerHint: 'a',
    },
    candidate: {
      firstNamePrefix: 'Rh',
      emailDomain: 'example.com',
      resumeFileNamePrefix: 'rc-hire-resume-',
      keywords: 'playwright, automation, typescript',
      // OrangeHRM's demo is localized to yyyy-dd-mm
      dateOfApplication: '2026-10-11',
      notes: 'Created by the QA-202 automation run',
    },
    interview: {
      title: 'Technical Interview',
      // Any employee can interview; the hint only has to match one
      interviewerHint: 'a',
      // Typed in the demo's yyyy-dd-mm; Candidate History prints the same day as yyyy-mm-dd
      date: '2026-20-12',
      dateInHistory: '2026-12-20',
      notes: 'Interview scheduled by the QA-202 automation run',
    },
    statusNotes: {
      shortlist: 'Shortlisted by the QA-202 automation run',
      interviewPassed: 'Interview passed in the QA-202 automation run',
      offerJob: 'Job offered by the QA-202 automation run',
      hire: 'Hired by the QA-202 automation run',
    },
  },
}

// Regression environment test data
const regressionTestData: typeof qaTestData = {
  'QA-201': {
    vacancy: {
      namePrefix: 'RG Vacancy ',
      jobTitle: 'QA Engineer',
      // Any employee will do as hiring manager; the hint only has to match one
      hiringManagerHint: 'a',
    },
    candidate: {
      firstNamePrefix: 'Rg',
      emailDomain: 'example.com',
      resumeFileNamePrefix: 'reg-resume-',
      keywords: 'playwright, automation, typescript',
      dateOfApplication: '2026-10-11',
      notes: 'Created by the QA-201 automation run',
    },
  },
  // Vacancy cases
  'QA-202': {
    vacancy: {
      namePrefix: 'RG Hire Vacancy ',
      jobTitle: 'QA Engineer',
      // Any employee will do as hiring manager; the hint only has to match one
      hiringManagerHint: 'a',
    },
    candidate: {
      firstNamePrefix: 'Gh',
      emailDomain: 'example.com',
      resumeFileNamePrefix: 'reg-hire-resume-',
      keywords: 'playwright, automation, typescript',
      // OrangeHRM's demo is localized to yyyy-dd-mm
      dateOfApplication: '2026-10-11',
      notes: 'Created by the QA-202 automation run',
    },
    interview: {
      title: 'Technical Interview',
      // Any employee can interview; the hint only has to match one
      interviewerHint: 'a',
      // Typed in the demo's yyyy-dd-mm; Candidate History prints the same day as yyyy-mm-dd
      date: '2026-20-12',
      dateInHistory: '2026-12-20',
      notes: 'Interview scheduled by the QA-202 automation run',
    },
    statusNotes: {
      shortlist: 'Shortlisted by the QA-202 automation run',
      interviewPassed: 'Interview passed in the QA-202 automation run',
      offerJob: 'Job offered by the QA-202 automation run',
      hire: 'Hired by the QA-202 automation run',
    },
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
