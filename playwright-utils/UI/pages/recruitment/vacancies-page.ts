import { type Locator, type Page } from '@playwright/test'
import { faker } from '@faker-js/faker'
import { chooseDropdownOption, chooseFirstSuggestion, labelledField } from '../../helpers/methods'

// The Recruitment > Vacancies screens: the list, the Add Vacancy form, and the
// Edit Vacancy page a saved vacancy lands on
export class VacanciesPage {
  public readonly vacanciesHeading: Locator
  public readonly addButton: Locator
  public readonly vacanciesFilterForm: Locator
  public readonly vacancyFilterSelect: Locator
  public readonly searchButton: Locator
  public readonly recordsFoundLabel: Locator
  public readonly vacanciesTable: Locator
  // Only rendered while a row is selected
  public readonly deleteSelectedButton: Locator
  public readonly confirmDeleteButton: Locator
  // Toasts render in an aria-live region with no role; the region plus its text identifies one
  public readonly vacancyDeletedMessage: Locator

  public readonly addVacancyHeading: Locator
  public readonly addVacancyForm: Locator
  public readonly vacancyNameInput: Locator
  public readonly jobTitleSelect: Locator
  public readonly hiringManagerInput: Locator
  public readonly saveVacancyButton: Locator

  public readonly editVacancyHeading: Locator
  public readonly editVacancyForm: Locator
  public readonly savedVacancyNameInput: Locator
  public readonly candidatesLink: Locator

  constructor(private page: Page) {
    this.vacanciesHeading = this.page.getByRole('heading', { name: 'Vacancies', level: 5 })
    // The button's accessible name carries an icon glyph before "Add", so exact matching
    // fails; it is the only button on the list page whose name contains "Add"
    this.addButton = this.page.getByRole('button', { name: 'Add' })
    // The list page renders one form, the filter; its Search button names it
    this.vacanciesFilterForm = this.page.locator('form', { has: this.page.getByRole('button', { name: 'Search', exact: true }) })
    // The custom select is a focusable div with no role; tabindex is the only authored hook on it
    this.vacancyFilterSelect = labelledField(this.vacanciesFilterForm, 'Vacancy').locator('[tabindex="0"]')
    this.searchButton = this.vacanciesFilterForm.getByRole('button', { name: 'Search', exact: true })
    this.recordsFoundLabel = this.page.getByText(/Records? Found$/)
    this.vacanciesTable = this.page.getByRole('table')
    this.deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' })
    this.confirmDeleteButton = this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' })
    this.vacancyDeletedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Deleted' })

    this.addVacancyHeading = this.page.getByRole('heading', { name: 'Add Vacancy', level: 6 })
    // The form is the heading's sibling, not its descendant, so `has` cannot scope it.
    // Anchored on the heading text; there is no role, label or test id on the form.
    this.addVacancyForm = this.page.locator('xpath=//h6[normalize-space()="Add Vacancy"]/following-sibling::form')
    this.vacancyNameInput = labelledField(this.addVacancyForm, 'Vacancy Name').locator('input')
    // The custom select is a focusable div with no role; tabindex is the only authored hook on it
    this.jobTitleSelect = labelledField(this.addVacancyForm, 'Job Title').locator('[tabindex="0"]')
    this.hiringManagerInput = labelledField(this.addVacancyForm, 'Hiring Manager').locator('input')
    this.saveVacancyButton = this.addVacancyForm.getByRole('button', { name: 'Save' })

    this.editVacancyHeading = this.page.getByRole('heading', { name: 'Edit Vacancy', level: 6 })
    // Same shape as Add Vacancy: the form is the heading's sibling, anchored on its text
    this.editVacancyForm = this.page.locator('xpath=//h6[normalize-space()="Edit Vacancy"]/following-sibling::form')
    this.savedVacancyNameInput = labelledField(this.editVacancyForm, 'Vacancy Name').locator('input')
    this.candidatesLink = this.page.getByRole('navigation', { name: 'Topbar Menu' }).getByRole('link', { name: 'Candidates' })
  }

  vacancyRow(vacancyName: string): Locator {
    return this.vacanciesTable.getByRole('row').filter({ has: this.page.getByRole('cell', { name: vacancyName, exact: true }) })
  }

  // The row's own delete button has no accessible name (an icon only), so the row is
  // selected instead. Its checkbox input is covered by a styled span that takes the
  // click, so the cell that wraps it is the click target.
  vacancySelectCell(vacancyName: string): Locator {
    return this.vacancyRow(vacancyName).getByRole('cell').filter({ has: this.page.getByRole('checkbox') })
  }

  // The shared demo's list grows with every visitor's vacancies and paginates, so the
  // list is narrowed to the one vacancy before its row is looked for
  async filterByVacancy(vacancyName: string) {
    await chooseDropdownOption(this.page, this.vacancyFilterSelect, vacancyName)
    await this.searchButton.click()
  }

  async deleteVacancy(vacancyName: string) {
    await this.vacancySelectCell(vacancyName).click()
    await this.deleteSelectedButton.click()
    await this.confirmDeleteButton.click()
  }

  async openAddVacancy() {
    await this.addButton.click()
  }

  // Vacancy names are unique per directory; the data holds the prefix and the run adds the rest
  async fillVacancyName(namePrefix: string) {
    const vacancyName = `${namePrefix}${faker.string.alphanumeric(8)}`
    await this.vacancyNameInput.fill(vacancyName)
    return vacancyName
  }

  async selectJobTitle(jobTitle: string) {
    await chooseDropdownOption(this.page, this.jobTitleSelect, jobTitle)
  }

  // Any employee is a valid hiring manager; the helper says why the first suggestion is taken
  async chooseHiringManager(hint: string) {
    return chooseFirstSuggestion(this.page, this.hiringManagerInput, hint)
  }

  async saveVacancy() {
    await this.saveVacancyButton.click()
  }

  async openCandidates() {
    await this.candidatesLink.click()
  }
}
