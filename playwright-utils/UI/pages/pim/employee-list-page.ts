import { type Locator, type Page } from '@playwright/test'
import { labelledField } from '../../helpers/methods'

// PIM > Employee List: the filter form and the employee table beneath it
export class EmployeeListPage {
  public readonly employeeInformationHeading: Locator
  public readonly employeeFilterForm: Locator
  public readonly employeeNameInput: Locator
  public readonly searchButton: Locator
  public readonly recordsFoundLabel: Locator
  public readonly employeesTable: Locator
  // Only rendered while a row is selected
  public readonly deleteSelectedButton: Locator
  public readonly confirmDeleteButton: Locator
  // Toasts render in an aria-live region with no role; the region plus its text identifies one
  public readonly employeeDeletedMessage: Locator

  constructor(private page: Page) {
    this.employeeInformationHeading = this.page.getByRole('heading', { name: 'Employee Information', level: 5 })
    // The list page renders one form, the filter; its Search button names it
    this.employeeFilterForm = this.page.locator('form', { has: this.page.getByRole('button', { name: 'Search', exact: true }) })
    // Employee Name and Supervisor Name share the "Type for hints..." placeholder, so the
    // field is reached through its visible label
    this.employeeNameInput = labelledField(this.employeeFilterForm, 'Employee Name').locator('input')
    this.searchButton = this.employeeFilterForm.getByRole('button', { name: 'Search', exact: true })
    this.recordsFoundLabel = this.page.getByText(/Records? Found$/)
    this.employeesTable = this.page.getByRole('table')
    this.deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' })
    this.confirmDeleteButton = this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' })
    this.employeeDeletedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Deleted' })
  }

  // The table splits a name into "First (& Middle) Name" and "Last Name" columns
  employeeRow(firstAndMiddleName: string): Locator {
    return this.employeesTable.getByRole('row').filter({ has: this.page.getByRole('cell', { name: firstAndMiddleName, exact: true }) })
  }

  // The row's own delete button has no accessible name (an icon only), so the row is
  // selected instead. Its checkbox input is covered by a styled span that takes the
  // click, so the cell that wraps it is the click target.
  employeeSelectCell(firstAndMiddleName: string): Locator {
    return this.employeeRow(firstAndMiddleName).getByRole('cell').filter({ has: this.page.getByRole('checkbox') })
  }

  employeeNameOption(fullName: string): Locator {
    return this.page.getByRole('listbox').getByRole('option', { name: fullName, exact: true })
  }

  // The hint search matches on the start of a name, so the first name is typed and the
  // full name is picked from the suggestions
  async searchByEmployeeName(firstName: string, fullName: string) {
    await this.employeeNameInput.pressSequentially(firstName)
    await this.employeeNameOption(fullName).click()
    await this.searchButton.click()
  }

  async deleteEmployee(firstAndMiddleName: string) {
    await this.employeeSelectCell(firstAndMiddleName).click()
    await this.deleteSelectedButton.click()
    await this.confirmDeleteButton.click()
  }
}
