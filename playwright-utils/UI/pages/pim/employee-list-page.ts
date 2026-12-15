import { type Locator, type Page } from '@playwright/test'
import { labelledField } from '../../helpers/methods'

// PIM's employee screens: the Employee List (filter form and table) and the employee
// profile a row opens
export class EmployeeListPage {
  public readonly topbarMenu: Locator
  public readonly employeeListLink: Locator

  public readonly employeeInformationHeading: Locator
  public readonly employeeFilterForm: Locator
  public readonly employeeNameInput: Locator
  public readonly employeeIdFilterInput: Locator
  public readonly searchButton: Locator
  public readonly recordsFoundLabel: Locator
  public readonly noRecordsFoundMessage: Locator
  public readonly employeesTable: Locator
  // Only rendered while a row is selected
  public readonly deleteSelectedButton: Locator
  public readonly confirmDeleteButton: Locator
  // Toasts render in an aria-live region with no role; the region plus its text identifies one
  public readonly employeeDeletedMessage: Locator

  public readonly personalDetailsHeading: Locator
  public readonly personalDetailsForm: Locator
  public readonly profileFirstNameInput: Locator
  public readonly profileMiddleNameInput: Locator
  public readonly profileLastNameInput: Locator
  public readonly profileEmployeeIdInput: Locator

  constructor(private page: Page) {
    this.topbarMenu = this.page.getByRole('navigation', { name: 'Topbar Menu' })
    this.employeeListLink = this.topbarMenu.getByRole('link', { name: 'Employee List' })

    this.employeeInformationHeading = this.page.getByRole('heading', { name: 'Employee Information', level: 5 })
    // The list page renders one form, the filter; its Search button names it
    this.employeeFilterForm = this.page.locator('form', { has: this.page.getByRole('button', { name: 'Search', exact: true }) })
    // Employee Name and Supervisor Name share the "Type for hints..." placeholder, and the
    // Employee Id input has no accessible name at all, so both are reached through their
    // visible labels
    this.employeeNameInput = labelledField(this.employeeFilterForm, 'Employee Name').locator('input')
    this.employeeIdFilterInput = labelledField(this.employeeFilterForm, 'Employee Id').locator('input')
    this.searchButton = this.employeeFilterForm.getByRole('button', { name: 'Search', exact: true })
    // An empty search also raises a "No Records Found" toast (a <p> in the aria-live region),
    // so the count above the table is pinned to the <span> it renders in. It has no role,
    // label or test id; the tag is the only thing that tells it from the toast.
    this.recordsFoundLabel = this.page.locator('span', { hasText: /Records? Found$/ })
    this.noRecordsFoundMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'No Records Found' })
    this.employeesTable = this.page.getByRole('table')
    this.deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' })
    this.confirmDeleteButton = this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' })
    this.employeeDeletedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Deleted' })

    this.personalDetailsHeading = this.page.getByRole('heading', { name: 'Personal Details', level: 6 })
    // The form is the heading's sibling, not its descendant, so `has` cannot scope it.
    // Anchored on the heading text; there is no role, label or test id on the form.
    this.personalDetailsForm = this.page.locator('xpath=//h6[normalize-space()="Personal Details"]/following-sibling::form')
    this.profileFirstNameInput = this.personalDetailsForm.getByRole('textbox', { name: 'First Name' })
    this.profileMiddleNameInput = this.personalDetailsForm.getByRole('textbox', { name: 'Middle Name' })
    this.profileLastNameInput = this.personalDetailsForm.getByRole('textbox', { name: 'Last Name' })
    this.profileEmployeeIdInput = labelledField(this.personalDetailsForm, 'Employee Id').locator('input')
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

  // The profile's header names the employee by first and last name only, without the middle name
  employeeProfileHeading(firstAndLastName: string): Locator {
    return this.page.getByRole('heading', { name: firstAndLastName, exact: true, level: 6 })
  }

  async openEmployeeList() {
    await this.employeeListLink.click()
  }

  // The hint search matches on the start of a name, so the first name is typed and the
  // full name is picked from the suggestions
  async searchByEmployeeName(firstName: string, fullName: string) {
    await this.employeeNameInput.pressSequentially(firstName)
    await this.employeeNameOption(fullName).click()
    await this.searchButton.click()
  }

  async searchByEmployeeId(employeeId: string) {
    await this.employeeIdFilterInput.fill(employeeId)
    await this.searchButton.click()
  }

  // A row opens the employee's profile wherever it is clicked; the name cell is the target
  async openEmployeeProfile(firstAndMiddleName: string) {
    await this.employeeRow(firstAndMiddleName).getByRole('cell', { name: firstAndMiddleName, exact: true }).click()
  }

  async deleteEmployee(firstAndMiddleName: string) {
    await this.employeeSelectCell(firstAndMiddleName).click()
    await this.deleteSelectedButton.click()
    await this.confirmDeleteButton.click()
  }
}
