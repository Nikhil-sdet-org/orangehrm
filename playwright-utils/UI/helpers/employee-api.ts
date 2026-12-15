import { type APIRequestContext } from '@playwright/test'
import { faker } from '@faker-js/faker'

// The UI half shares no code with playwright-utils/API, so a UI spec that seeds or removes an
// employee over HTTP does it through this helper. Built on page.request, it shares the
// browser context's cookie jar: once the UI has signed in, every call here carries that
// session, and the paths resolve against the context's baseURL.
const EMPLOYEES_PATH = '/web/index.php/api/v2/pim/employees'

// OrangeHRM caps Employee Id at 10 characters; the data declares a prefix and the rest is
// generated here, beside the call that imposes the cap
const EMPLOYEE_ID_MAX_LENGTH = 10

export class EmployeeApi {
  constructor(private request: APIRequestContext) {}

  // PIM > Add Employee over REST; answers 200, not 201. Returns what was created, including
  // the empNumber the application assigned, so the caller finds and deletes this run's record.
  async addEmployee(firstNamePrefix: string, middleName: string, lastName: string, employeeIdPrefix: string) {
    const firstName = `${firstNamePrefix}${faker.string.alpha({ length: 6, casing: 'lower' })}`
    const employeeId = `${employeeIdPrefix}${faker.string.numeric(EMPLOYEE_ID_MAX_LENGTH - employeeIdPrefix.length)}`
    const response = await this.request.post(EMPLOYEES_PATH, {
      data: { firstName, middleName, lastName, employeeId, empPicture: null },
    })
    if (response.status() !== 200) {
      throw new Error(`Adding employee "${firstName}" answered ${response.status()}: ${await response.text()}`)
    }
    const created = await response.json()
    return { empNumber: created.data.empNumber as number, firstName, employeeId }
  }

  // PIM's delete is a bulk call: the ids travel in the body, not the path
  async deleteEmployee(empNumber: number) {
    const response = await this.request.delete(EMPLOYEES_PATH, { data: { ids: [empNumber] } })
    if (response.status() !== 200) {
      throw new Error(`Deleting employee ${empNumber} answered ${response.status()}: ${await response.text()}`)
    }
  }
}
