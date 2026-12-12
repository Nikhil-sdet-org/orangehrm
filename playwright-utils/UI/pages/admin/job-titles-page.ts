import { type Locator, type Page } from '@playwright/test'
import { faker } from '@faker-js/faker'
import { labelledField } from '../../helpers/methods'

// A valid 1x1 PNG. The Job Specification only has to be a real image under the
// 1MB limit, so the bytes are fixed and the file name is what makes a run's upload its own.
const SPECIFICATION_IMAGE = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

// Admin > Job > Job Titles: the list and the Add Job Title form. A saved job title
// lands back on the list.
export class JobTitlesPage {
  public readonly jobHeading: Locator
  public readonly jobTitlesHeading: Locator
  // The button's accessible name carries an icon glyph before "Add", so exact matching
  // fails; it is the only button on the list page whose name contains "Add"
  public readonly addButton: Locator
  public readonly jobTitlesTable: Locator
  // Only rendered while a row is selected
  public readonly deleteSelectedButton: Locator
  public readonly confirmDeleteButton: Locator
  // Toasts render in an aria-live region with no role; the region plus its text identifies one
  public readonly jobTitleDeletedMessage: Locator

  public readonly addJobTitleHeading: Locator
  // The form is the heading's sibling, not its descendant, so `has` cannot scope it.
  // Anchored on the heading text; there is no role, label or test id on the form.
  public readonly addJobTitleForm: Locator
  // Labels are not tied to their inputs, so each field is reached through its visible label
  public readonly jobTitleInput: Locator
  public readonly jobDescriptionInput: Locator
  public readonly jobSpecificationFileInput: Locator
  // The styled box beside Browse that shows the chosen file's name
  public readonly jobSpecificationField: Locator
  public readonly noteInput: Locator
  public readonly saveButton: Locator
  public readonly jobTitleSavedMessage: Locator

  constructor(private page: Page) {
    this.jobHeading = this.page.getByRole('heading', { name: '/ Job', level: 6, exact: true })
    this.jobTitlesHeading = this.page.getByRole('heading', { name: 'Job Titles', level: 6, exact: true })
    this.addButton = this.page.getByRole('button', { name: 'Add' })
    this.jobTitlesTable = this.page.getByRole('table')
    this.deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' })
    this.confirmDeleteButton = this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' })
    this.jobTitleDeletedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Deleted' })

    this.addJobTitleHeading = this.page.getByRole('heading', { name: 'Add Job Title', level: 6 })
    this.addJobTitleForm = this.page.locator('xpath=//h6[normalize-space()="Add Job Title"]/following-sibling::form')
    this.jobTitleInput = labelledField(this.addJobTitleForm, 'Job Title').locator('input')
    this.jobDescriptionInput = labelledField(this.addJobTitleForm, 'Job Description').locator('textarea')
    this.jobSpecificationFileInput = labelledField(this.addJobTitleForm, 'Job Specification').locator('input[type="file"]')
    this.jobSpecificationField = labelledField(this.addJobTitleForm, 'Job Specification')
    this.noteInput = labelledField(this.addJobTitleForm, 'Note').locator('textarea')
    this.saveButton = this.addJobTitleForm.getByRole('button', { name: 'Save' })
    this.jobTitleSavedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Saved' })
  }

  jobTitleRow(title: string): Locator {
    return this.jobTitlesTable.getByRole('row').filter({ has: this.page.getByRole('cell', { name: title, exact: true }) })
  }

  // The row's own delete button has no accessible name (an icon only), so the row is
  // selected instead. Its checkbox input is covered by a styled span that takes the
  // click, so the cell that wraps it is the click target.
  jobTitleSelectCell(title: string): Locator {
    return this.jobTitleRow(title).getByRole('cell').filter({ has: this.page.getByRole('checkbox') })
  }

  async openAddJobTitle() {
    await this.addButton.click()
  }

  // Job titles are unique. A case that must not collide with another one creating the
  // same title asks for a random suffix; the title actually typed is returned either way.
  async fillJobTitle(
    title: string,
    description: string,
    specificationFileNamePrefix: string,
    note: string,
    { uniqueSuffix = false }: { uniqueSuffix?: boolean } = {},
  ) {
    const jobTitle = uniqueSuffix ? `${title}${faker.string.alphanumeric(6)}` : title
    const specificationFileName = `${specificationFileNamePrefix}${faker.string.alphanumeric(8)}.png`
    await this.jobTitleInput.fill(jobTitle)
    await this.jobDescriptionInput.fill(description)
    await this.jobSpecificationFileInput.setInputFiles({
      name: specificationFileName,
      mimeType: 'image/png',
      buffer: SPECIFICATION_IMAGE,
    })
    await this.noteInput.fill(note)
    return { jobTitle, specificationFileName }
  }

  async saveJobTitle() {
    await this.saveButton.click()
  }

  async deleteJobTitle(title: string) {
    await this.jobTitleSelectCell(title).click()
    await this.deleteSelectedButton.click()
    await this.confirmDeleteButton.click()
  }
}
