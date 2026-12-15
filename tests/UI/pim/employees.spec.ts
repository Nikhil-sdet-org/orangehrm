import { expect, test } from '@playwright/test'
import { EmployeeApi } from '../../../playwright-utils/UI/helpers/employee-api'
import { LoginPage } from '../../../playwright-utils/UI/pages/auth/login-page'
import { LeftNavigationComponents } from '../../../playwright-utils/UI/pages/navigation/left-navigation-components'
import { EmployeeListPage } from '../../../playwright-utils/UI/pages/pim/employee-list-page'
import { testData } from '../../../playwright-utils/UI/test-data/pim.data'

test.describe('Employees', () => {
  test('QA-602 | An employee added through the API can be found in the PIM list by name and Employee Id, and is gone once deleted', { tag: ['@regression', '@UIAPICombination'] }, async ({ page }) => {
    const loginPage = new LoginPage(page)
    const leftNavigationComponents = new LeftNavigationComponents(page)
    const employeeListPage = new EmployeeListPage(page)
    // page.request shares the browser's cookie jar, so it calls the API as the signed-in user
    const employeeApi = new EmployeeApi(page.request)
    const employeeData = testData['QA-602'].employee

    let empNumber = 0
    let firstName = ''
    let employeeId = ''
    // The list shows "First Middle", the profile header "First Last", the name hints all three
    let firstAndMiddleName = ''
    let firstAndLastName = ''
    let fullName = ''

    await test.step('Log in to OrangeHRM', async () => {
      await loginPage.open(process.env.BASE_URL!)
      await loginPage.login(process.env.TEST_USERNAME!, process.env.TEST_PASSWORD!)
      await expect(page).toHaveURL(/\/dashboard\/index$/)
      await expect(leftNavigationComponents.menu).toBeVisible()
    })

    await test.step('Add the employee to search for through the API', async () => {
      const createdEmployee = await employeeApi.addEmployee(
        employeeData.firstNamePrefix,
        employeeData.middleName,
        employeeData.lastName,
        employeeData.employeeIdPrefix,
      )
      empNumber = createdEmployee.empNumber
      firstName = createdEmployee.firstName
      employeeId = createdEmployee.employeeId
      firstAndMiddleName = `${firstName} ${employeeData.middleName}`
      firstAndLastName = `${firstName} ${employeeData.lastName}`
      fullName = `${firstAndMiddleName} ${employeeData.lastName}`
    })

    // Every step after the add runs inside try, so a failure anywhere still removes the
    // employee from the shared demo. The happy path deletes it in its own step and verifies
    // the deletion in the UI; finally only steps in when that step never completed.
    let employeeDeleted = false
    try {
      await test.step('Open PIM from the side navigation', async () => {
        await leftNavigationComponents.openPim()
        await expect(page).toHaveURL(/\/pim\/viewEmployeeList$/)
        await expect(employeeListPage.employeeInformationHeading).toBeVisible()
      })

      await test.step('Search the Employee List by the employee name', async () => {
        await employeeListPage.searchByEmployeeName(firstName, fullName)
        await expect(employeeListPage.recordsFoundLabel).toHaveText('(1) Record Found')
        await expect(employeeListPage.employeeRow(firstAndMiddleName)).toContainText(employeeId)
        await expect(employeeListPage.employeeRow(firstAndMiddleName)).toContainText(employeeData.lastName)
      })

      await test.step("Open the employee's profile from the search result", async () => {
        await employeeListPage.openEmployeeProfile(firstAndMiddleName)
        await expect(page).toHaveURL(new RegExp(`/pim/viewPersonalDetails/empNumber/${empNumber}$`))
        await expect(employeeListPage.employeeProfileHeading(firstAndLastName)).toBeVisible()
        await expect(employeeListPage.personalDetailsHeading).toBeVisible()
        await expect(employeeListPage.profileFirstNameInput).toHaveValue(firstName)
        await expect(employeeListPage.profileMiddleNameInput).toHaveValue(employeeData.middleName)
        await expect(employeeListPage.profileLastNameInput).toHaveValue(employeeData.lastName)
        await expect(employeeListPage.profileEmployeeIdInput).toHaveValue(employeeId)
      })

      await test.step('Search the Employee List by the Employee Id', async () => {
        await employeeListPage.openEmployeeList()
        await expect(employeeListPage.employeeInformationHeading).toBeVisible()
        await employeeListPage.searchByEmployeeId(employeeId)
        await expect(employeeListPage.recordsFoundLabel).toHaveText('(1) Record Found')
        await expect(employeeListPage.employeeRow(firstAndMiddleName)).toContainText(employeeId)
      })

      await test.step('Delete the employee through the API and confirm the list no longer finds it', async () => {
        await employeeApi.deleteEmployee(empNumber)
        employeeDeleted = true
        await employeeListPage.searchByEmployeeId(employeeId)
        await expect(employeeListPage.noRecordsFoundMessage).toBeVisible()
        await expect(employeeListPage.recordsFoundLabel).toHaveText('No Records Found')
        await expect(employeeListPage.employeeRow(firstAndMiddleName)).toHaveCount(0)
      })
    } finally {
      if (empNumber && !employeeDeleted) {
        await test.step('Clean up: delete the employee through the API after a failure', async () => {
          // An error here would replace the failure that brought the test here, so it is
          // reported rather than thrown
          await employeeApi.deleteEmployee(empNumber).catch((error) => console.error(`QA-602 cleanup failed: ${error}`))
        })
      }
    }
  })
})
