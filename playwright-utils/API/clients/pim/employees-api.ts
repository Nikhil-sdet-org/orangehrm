import { RequestHandler } from '../../core/request-handler'
import { EmployeePayload } from '../../helpers/data-generator'

const EMPLOYEES_PATH = '/api/v2/pim/employees'

export class EmployeesApi {
  constructor(private api: RequestHandler) {}

  // The employee record linked to the signed-in user. Without a session the application
  // answers 401 with an error body, so the caller states which answer it expects.
  async getMyself(expectedStatus: number) {
    return this.api.path('/api/v2/pim/myself').getRequest(expectedStatus)
  }

  // PIM > Add Employee. The application answers 200, not 201, for a created employee.
  async addEmployee(employee: EmployeePayload) {
    return this.api.path(EMPLOYEES_PATH).body(employee).postRequest(200)
  }

  // One employee by the empNumber the application assigned. An employee that does not
  // exist answers 422 "Invalid Parameter", so the caller states which answer it expects.
  async getEmployee(empNumber: number, expectedStatus: number) {
    return this.api.path(`${EMPLOYEES_PATH}/${empNumber}`).getRequest(expectedStatus)
  }

  // Current employees matched by name or Employee Id, as the PIM list searches them
  async findEmployees(nameOrId: string) {
    return this.api
      .path(EMPLOYEES_PATH)
      .params({ limit: 50, offset: 0, nameOrId, includeEmployees: 'onlyCurrent' })
      .getRequest(200)
  }

  // PIM's delete is a bulk call: the ids travel in the body, not the path
  async deleteEmployees(empNumbers: number[]) {
    await this.api.path(EMPLOYEES_PATH).body({ ids: empNumbers }).deleteRequest(200)
  }
}
