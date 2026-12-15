import { faker } from '@faker-js/faker'
import employeeRequestPayload from '../request-objects/POST-employees.json'

export type EmployeePayload = typeof employeeRequestPayload

export type EmployeeCaseData = {
  firstNamePrefix: string
  middleName: string
  lastName: string
  employeeIdPrefix: string
}

// OrangeHRM caps Employee Id at 10 characters, so the data declares a short prefix and
// the unique half is sized to stay inside the cap.
const EMPLOYEE_ID_MAX_LENGTH = 10

export function getNewRandomEmployee(employee: EmployeeCaseData): EmployeePayload {
  const employeeRequest: EmployeePayload = structuredClone(employeeRequestPayload)

  employeeRequest.firstName = `${employee.firstNamePrefix}${faker.string.alpha({ length: 6, casing: 'lower' })}`
  employeeRequest.middleName = employee.middleName
  employeeRequest.lastName = employee.lastName
  employeeRequest.employeeId = `${employee.employeeIdPrefix}${faker.string.numeric(
    EMPLOYEE_ID_MAX_LENGTH - employee.employeeIdPrefix.length,
  )}`
  return employeeRequest
}
