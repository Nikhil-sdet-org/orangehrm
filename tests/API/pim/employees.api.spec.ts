import { test } from '../../../playwright-utils/API/fixtures/api-fixtures'
import { expect } from '../../../playwright-utils/API/core/custom-expect'
import { EmployeesApi } from '../../../playwright-utils/API/clients/pim/employees-api'
import { getNewRandomEmployee } from '../../../playwright-utils/API/helpers/data-generator'
import { testData } from '../../../playwright-utils/API/test-data/pim.api.data'

test.describe('Employees API', () => {
  test('QA-601 | Admin can add an employee through the API, read it back, and delete it', async ({ api }) => {
    const employeesApi = new EmployeesApi(api)
    const employeeRequest = getNewRandomEmployee(testData['QA-601'].employee)

    let empNumber = 0

    await test.step(`Add the employee "${employeeRequest.firstName} ${employeeRequest.lastName}"`, async () => {
      const created = await employeesApi.addEmployee(employeeRequest)

      await expect(created).shouldMatchSchema('pim', 'POST_employees')
      expect(created.data.firstName).shouldEqual(employeeRequest.firstName)
      expect(created.data.employeeId).shouldEqual(employeeRequest.employeeId)
      empNumber = created.data.empNumber
    })

    await test.step('Read the employee back by the number the application assigned', async () => {
      const employee = await employeesApi.getEmployee(empNumber, 200)

      await expect(employee).shouldMatchSchema('pim', 'GET_employee')
      expect(employee.data).shouldEqual({
        empNumber,
        employeeId: employeeRequest.employeeId,
        firstName: employeeRequest.firstName,
        middleName: employeeRequest.middleName,
        lastName: employeeRequest.lastName,
        terminationId: null,
      })
    })

    await test.step(`Find the employee in the PIM list by Employee Id "${employeeRequest.employeeId}"`, async () => {
      const employees = await employeesApi.findEmployees(employeeRequest.employeeId)

      await expect(employees).shouldMatchSchema('pim', 'GET_employees')
      expect(employees.data.map((employee: { empNumber: number }) => employee.empNumber)).shouldEqual([empNumber])
    })

    await test.step('Delete the employee and confirm it is gone', async () => {
      await employeesApi.deleteEmployees([empNumber])

      const employees = await employeesApi.findEmployees(employeeRequest.employeeId)
      expect(employees.data).shouldEqual([])

      const missingEmployee = await employeesApi.getEmployee(empNumber, 422)
      expect(missingEmployee.error.message).shouldEqual(testData['QA-601'].missingEmployeeMessage)
    })
  })
})
