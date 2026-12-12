import { expect, test } from '@playwright/test'
import { JobTitlesPage } from '../../../playwright-utils/UI/pages/admin/job-titles-page'
import { UserManagementPage } from '../../../playwright-utils/UI/pages/admin/user-management-page'
import { LoginPage } from '../../../playwright-utils/UI/pages/auth/login-page'
import { LeftNavigationComponents } from '../../../playwright-utils/UI/pages/navigation/left-navigation-components'
import { CandidatesPage } from '../../../playwright-utils/UI/pages/recruitment/candidates-page'
import { testData } from '../../../playwright-utils/UI/test-data/admin.data'

test.describe('Job', () => {
  test('QA-411 | Admin can add a job title with a specification image and see it in the job titles list', { tag: '@sanity' }, async ({ page }) => {
    const loginPage = new LoginPage(page)
    const leftNavigationComponents = new LeftNavigationComponents(page)
    const userManagementPage = new UserManagementPage(page)
    const jobTitlesPage = new JobTitlesPage(page)
    const jobTitleData = testData['QA-411'].jobTitle

    await test.step('Log in to OrangeHRM', async () => {
      await loginPage.open(process.env.BASE_URL!)
      await loginPage.login(process.env.TEST_USERNAME!, process.env.TEST_PASSWORD!)
      await expect(page).toHaveURL(/\/dashboard\/index$/)
      await expect(leftNavigationComponents.menu).toBeVisible()
    })

    await test.step('Open Admin from the side navigation', async () => {
      await leftNavigationComponents.openAdmin()
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers$/)
      await expect(userManagementPage.adminHeading).toBeVisible()
      await expect(userManagementPage.userManagementHeading).toBeVisible()
    })

    await test.step('Open Job Titles from the Job menu', async () => {
      await userManagementPage.openJobTitles()
      await expect(page).toHaveURL(/\/admin\/viewJobTitleList$/)
      await expect(jobTitlesPage.jobHeading).toBeVisible()
      await expect(jobTitlesPage.jobTitlesHeading).toBeVisible()
    })

    await test.step('Add the job title with a specification image and a note', async () => {
      await jobTitlesPage.openAddJobTitle()
      await expect(jobTitlesPage.addJobTitleHeading).toBeVisible()
      const { specificationFileName } = await jobTitlesPage.fillJobTitle(
        jobTitleData.title,
        jobTitleData.description,
        jobTitleData.specificationFileNamePrefix,
        jobTitleData.note,
      )
      await expect(jobTitlesPage.jobSpecificationField).toContainText(specificationFileName)
      await jobTitlesPage.saveJobTitle()
      await expect(jobTitlesPage.jobTitleSavedMessage).toBeVisible()
    })

    await test.step('Find the job title in the job titles list', async () => {
      await expect(page).toHaveURL(/\/admin\/viewJobTitleList$/)
      await expect(jobTitlesPage.jobTitleRow(jobTitleData.title)).toContainText(jobTitleData.description)
    })

    await test.step('Delete the job title so the shared demo is left as found', async () => {
      await jobTitlesPage.deleteJobTitle(jobTitleData.title)
      await expect(jobTitlesPage.jobTitleDeletedMessage).toBeVisible()
      await expect(jobTitlesPage.jobTitleRow(jobTitleData.title)).toHaveCount(0)
    })
  })

  test('QA-412 | A job title added in Admin is offered in the Recruitment candidates Job Title filter', { tag: '@regression' }, async ({ page }) => {
    const loginPage = new LoginPage(page)
    const leftNavigationComponents = new LeftNavigationComponents(page)
    const userManagementPage = new UserManagementPage(page)
    const jobTitlesPage = new JobTitlesPage(page)
    const candidatesPage = new CandidatesPage(page)
    const jobTitleData = testData['QA-412'].jobTitle
    let jobTitle = ''

    await test.step('Log in to OrangeHRM', async () => {
      await loginPage.open(process.env.BASE_URL!)
      await loginPage.login(process.env.TEST_USERNAME!, process.env.TEST_PASSWORD!)
      await expect(page).toHaveURL(/\/dashboard\/index$/)
      await expect(leftNavigationComponents.menu).toBeVisible()
    })

    await test.step('Open Admin from the side navigation', async () => {
      await leftNavigationComponents.openAdmin()
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers$/)
      await expect(userManagementPage.adminHeading).toBeVisible()
      await expect(userManagementPage.userManagementHeading).toBeVisible()
    })

    await test.step('Open Job Titles from the Job menu', async () => {
      await userManagementPage.openJobTitles()
      await expect(page).toHaveURL(/\/admin\/viewJobTitleList$/)
      await expect(jobTitlesPage.jobHeading).toBeVisible()
      await expect(jobTitlesPage.jobTitlesHeading).toBeVisible()
    })

    await test.step('Add the job title with a specification image and a note', async () => {
      await jobTitlesPage.openAddJobTitle()
      await expect(jobTitlesPage.addJobTitleHeading).toBeVisible()
      const created = await jobTitlesPage.fillJobTitle(
        jobTitleData.titlePrefix,
        jobTitleData.description,
        jobTitleData.specificationFileNamePrefix,
        jobTitleData.note,
        { uniqueSuffix: true },
      )
      jobTitle = created.jobTitle
      await expect(jobTitlesPage.jobSpecificationField).toContainText(created.specificationFileName)
      await jobTitlesPage.saveJobTitle()
      await expect(jobTitlesPage.jobTitleSavedMessage).toBeVisible()
      await expect(page).toHaveURL(/\/admin\/viewJobTitleList$/)
      await expect(jobTitlesPage.jobTitleRow(jobTitle)).toContainText(jobTitleData.description)
    })

    await test.step('Find the job title among the Candidates Job Title filter options', async () => {
      await leftNavigationComponents.openRecruitment()
      await candidatesPage.openCandidates()
      await expect(page).toHaveURL(/\/recruitment\/viewCandidates$/)
      await expect(candidatesPage.candidatesHeading).toBeVisible()
      await candidatesPage.openJobTitleFilter()
      await expect(candidatesPage.jobTitleFilterOption(jobTitle)).toBeVisible()
    })

    await test.step('Delete the job title so the shared demo is left as found', async () => {
      await leftNavigationComponents.openAdmin()
      await userManagementPage.openJobTitles()
      await expect(jobTitlesPage.jobTitlesHeading).toBeVisible()
      await jobTitlesPage.deleteJobTitle(jobTitle)
      await expect(jobTitlesPage.jobTitleDeletedMessage).toBeVisible()
      await expect(jobTitlesPage.jobTitleRow(jobTitle)).toHaveCount(0)
    })
  })
})
