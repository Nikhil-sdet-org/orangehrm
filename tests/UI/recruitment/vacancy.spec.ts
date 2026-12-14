import { expect, test } from '@playwright/test'
import { LoginPage } from '../../../playwright-utils/UI/pages/auth/login-page'
import { LeftNavigationComponents } from '../../../playwright-utils/UI/pages/navigation/left-navigation-components'
import { EmployeeListPage } from '../../../playwright-utils/UI/pages/pim/employee-list-page'
import { CandidatesPage } from '../../../playwright-utils/UI/pages/recruitment/candidates-page'
import { VacanciesPage } from '../../../playwright-utils/UI/pages/recruitment/vacancies-page'
import { testData } from '../../../playwright-utils/UI/test-data/recruitment.data'

test.describe('Vacancy', () => {
  test('QA-202 | A candidate added to a new vacancy can be taken from application to hire, with every stage in the history', { tag: '@regression' }, async ({ page }) => {
    const loginPage = new LoginPage(page)
    const leftNavigationComponents = new LeftNavigationComponents(page)
    const vacanciesPage = new VacanciesPage(page)
    const candidatesPage = new CandidatesPage(page)
    const employeeListPage = new EmployeeListPage(page)
    const caseData = testData['QA-202']
    let vacancyName = ''
    let hiringManagerName = ''
    let candidateFirstName = ''
    let candidateFirstAndMiddleName = ''
    let candidateFullName = ''
    let interviewerName = ''

    await test.step('Log in to OrangeHRM', async () => {
      await loginPage.open(process.env.BASE_URL!)
      await loginPage.login(process.env.TEST_USERNAME!, process.env.TEST_PASSWORD!)
      await expect(page).toHaveURL(/\/dashboard\/index$/)
      await expect(leftNavigationComponents.menu).toBeVisible()
    })

    await test.step('Open Recruitment from the side navigation', async () => {
      await leftNavigationComponents.openRecruitment()
      await expect(page).toHaveURL(/\/recruitment\/viewCandidates$/)
      await expect(candidatesPage.candidatesHeading).toBeVisible()
    })

    await test.step('Create a vacancy with a job title and a hiring manager', async () => {
      await candidatesPage.openVacancies()
      await expect(vacanciesPage.vacanciesHeading).toBeVisible()
      await vacanciesPage.openAddVacancy()
      await expect(vacanciesPage.addVacancyHeading).toBeVisible()
      vacancyName = await vacanciesPage.fillVacancyName(caseData.vacancy.namePrefix)
      await vacanciesPage.selectJobTitle(caseData.vacancy.jobTitle)
      hiringManagerName = await vacanciesPage.chooseHiringManager(caseData.vacancy.hiringManagerHint)
      await vacanciesPage.saveVacancy()
      await expect(page).toHaveURL(/\/recruitment\/addJobVacancy\/\d+$/)
      await expect(vacanciesPage.editVacancyHeading).toBeVisible()
      await expect(vacanciesPage.savedVacancyNameInput).toHaveValue(vacancyName)
    })

    await test.step('Add a candidate against the vacancy with a resume', async () => {
      await vacanciesPage.openCandidates()
      await expect(candidatesPage.candidatesHeading).toBeVisible()
      await candidatesPage.openAddCandidate()
      await expect(candidatesPage.addCandidateHeading).toBeVisible()
      const candidateName = await candidatesPage.fillCandidateName(caseData.candidate.firstNamePrefix)
      candidateFirstName = candidateName.firstName
      candidateFirstAndMiddleName = `${candidateName.firstName} ${candidateName.middleName}`
      candidateFullName = candidateName.fullName
      await candidatesPage.selectVacancy(vacancyName)
      await candidatesPage.fillContactDetails(caseData.candidate.emailDomain)
      const resumeFileName = await candidatesPage.uploadResume(caseData.candidate.resumeFileNamePrefix)
      await candidatesPage.fillApplicationDetails(caseData.candidate.keywords, caseData.candidate.dateOfApplication, caseData.candidate.notes)
      await candidatesPage.giveConsentAndSave()
      await expect(candidatesPage.candidateSavedMessage).toBeVisible()
      await expect(page).toHaveURL(/\/recruitment\/addCandidate\/\d+$/)
      await expect(candidatesPage.applicationStageName).toHaveText(candidateFullName)
      await expect(candidatesPage.applicationStageVacancy).toHaveText(vacancyName)
      await expect(candidatesPage.applicationStageHiringManager).toHaveText(hiringManagerName)
      await expect(candidatesPage.candidateProfileResume).toContainText(resumeFileName)
      await expect(candidatesPage.applicationStatus).toHaveText('Status: Application Initiated')
    })

    await test.step('Shortlist the candidate', async () => {
      await candidatesPage.openStatusAction('Shortlist')
      await expect(candidatesPage.statusChangeHeading('Shortlist Candidate')).toBeVisible()
      await expect(candidatesPage.currentStatusInput).toHaveValue('Application Initiated')
      await candidatesPage.saveStatusChange(caseData.statusNotes.shortlist)
      await expect(candidatesPage.statusUpdatedMessage).toBeVisible()
      await expect(candidatesPage.applicationStatus).toHaveText('Status: Shortlisted')
    })

    await test.step('Schedule an interview for the candidate', async () => {
      await candidatesPage.openStatusAction('Schedule Interview')
      await expect(candidatesPage.statusChangeHeading('Schedule Interview')).toBeVisible()
      await expect(candidatesPage.currentStatusInput).toHaveValue('Shortlisted')
      interviewerName = await candidatesPage.scheduleInterview(
        caseData.interview.title,
        caseData.interview.interviewerHint,
        caseData.interview.date,
        caseData.interview.notes,
      )
      await expect(candidatesPage.statusUpdatedMessage).toBeVisible()
      await expect(candidatesPage.applicationStatus).toHaveText('Status: Interview Scheduled')
    })

    await test.step('Mark the interview as passed', async () => {
      await candidatesPage.openStatusAction('Mark Interview Passed')
      await expect(candidatesPage.statusChangeHeading('Mark Interview Passed')).toBeVisible()
      await expect(candidatesPage.currentStatusInput).toHaveValue('Interview Scheduled')
      await candidatesPage.saveStatusChange(caseData.statusNotes.interviewPassed)
      await expect(candidatesPage.statusUpdatedMessage).toBeVisible()
      await expect(candidatesPage.applicationStatus).toHaveText('Status: Interview Passed')
    })

    await test.step('Offer the candidate the job', async () => {
      await candidatesPage.openStatusAction('Offer Job')
      await expect(candidatesPage.statusChangeHeading('Offer Job')).toBeVisible()
      await expect(candidatesPage.currentStatusInput).toHaveValue('Interview Passed')
      await candidatesPage.saveStatusChange(caseData.statusNotes.offerJob)
      await expect(candidatesPage.statusUpdatedMessage).toBeVisible()
      await expect(candidatesPage.applicationStatus).toHaveText('Status: Job Offered')
    })

    await test.step('Hire the candidate', async () => {
      await candidatesPage.openStatusAction('Hire')
      await expect(candidatesPage.statusChangeHeading('Hire Candidate')).toBeVisible()
      await expect(candidatesPage.currentStatusInput).toHaveValue('Job Offered')
      await candidatesPage.saveStatusChange(caseData.statusNotes.hire)
      await expect(candidatesPage.statusUpdatedMessage).toBeVisible()
      await expect(candidatesPage.applicationStatus).toHaveText('Status: Hired')
    })

    // History is listed newest first. Each entry also names the signed-in user, whose
    // display name other demo visitors can change, so the entries are matched on the
    // part that describes the action.
    await test.step('Confirm the candidate history records every stage', async () => {
      await expect(candidatesPage.candidateHistoryRows).toHaveCount(7)
      await expect(candidatesPage.candidateHistoryRows).toContainText([
        `hired ${candidateFullName} for ${vacancyName}`,
        `offered the job for ${vacancyName}`,
        `marked ${caseData.interview.title} as passed for ${vacancyName}`,
        `scheduled ${caseData.interview.title} on ${caseData.interview.dateInHistory} with ${interviewerName} for ${vacancyName}`,
        `Shortlisted for ${vacancyName} by`,
        `assigned the job vacancy ${vacancyName}`,
        `added ${candidateFullName}`,
      ])
    })

    // Hiring also creates the candidate as a PIM employee, and deleting the candidate
    // leaves that employee behind, so it is removed on its own
    await test.step('Delete the employee the hire created', async () => {
      await leftNavigationComponents.openPim()
      await expect(page).toHaveURL(/\/pim\/viewEmployeeList$/)
      await expect(employeeListPage.employeeInformationHeading).toBeVisible()
      await employeeListPage.searchByEmployeeName(candidateFirstName, candidateFullName)
      await expect(employeeListPage.recordsFoundLabel).toHaveText('(1) Record Found')
      await expect(employeeListPage.employeeRow(candidateFirstAndMiddleName)).toContainText(caseData.vacancy.jobTitle)
      await employeeListPage.deleteEmployee(candidateFirstAndMiddleName)
      await expect(employeeListPage.employeeDeletedMessage).toBeVisible()
      await expect(employeeListPage.employeeRow(candidateFirstAndMiddleName)).toHaveCount(0)
    })

    await test.step('Delete the candidate', async () => {
      await leftNavigationComponents.openRecruitment()
      await expect(candidatesPage.candidatesHeading).toBeVisible()
      await candidatesPage.searchByCandidateName(candidateFirstName, candidateFullName)
      await expect(candidatesPage.recordsFoundLabel).toHaveText('(1) Record Found')
      await expect(candidatesPage.candidateRow(candidateFullName)).toContainText('Hired')
      await candidatesPage.deleteCandidate(candidateFullName)
      await expect(candidatesPage.candidateDeletedMessage).toBeVisible()
      await expect(candidatesPage.candidateRow(candidateFullName)).toHaveCount(0)
    })

    await test.step('Delete the vacancy', async () => {
      await candidatesPage.openVacancies()
      await expect(vacanciesPage.vacanciesHeading).toBeVisible()
      await vacanciesPage.filterByVacancy(vacancyName)
      await expect(vacanciesPage.recordsFoundLabel).toHaveText('(1) Record Found')
      await expect(vacanciesPage.vacancyRow(vacancyName)).toContainText(caseData.vacancy.jobTitle)
      await vacanciesPage.deleteVacancy(vacancyName)
      await expect(vacanciesPage.vacancyDeletedMessage).toBeVisible()
      await expect(vacanciesPage.vacancyRow(vacancyName)).toHaveCount(0)
    })
  })
})
