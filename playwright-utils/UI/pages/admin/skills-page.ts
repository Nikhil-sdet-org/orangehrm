import { type Locator, type Page } from '@playwright/test'
import { labelledField } from '../../helpers/methods'

// Admin > Qualifications > Skills: the list and the Add Skill form. A saved skill
// lands back on the list.
export class SkillsPage {
  public readonly qualificationsHeading: Locator
  public readonly skillsHeading: Locator
  // The button's accessible name carries an icon glyph before "Add", so exact matching
  // fails; it is the only button on the list page whose name contains "Add"
  public readonly addButton: Locator
  public readonly skillsTable: Locator
  // Only rendered while a row is selected
  public readonly deleteSelectedButton: Locator
  public readonly confirmDeleteButton: Locator
  // Toasts render in an aria-live region with no role; the region plus its text identifies one
  public readonly skillDeletedMessage: Locator

  public readonly addSkillHeading: Locator
  // The form is the heading's sibling, not its descendant, so `has` cannot scope it.
  // Anchored on the heading text; there is no role, label or test id on the form.
  public readonly addSkillForm: Locator
  public readonly nameInput: Locator
  public readonly descriptionInput: Locator
  public readonly saveButton: Locator
  public readonly skillSavedMessage: Locator

  constructor(private page: Page) {
    this.qualificationsHeading = this.page.getByRole('heading', { name: '/ Qualifications', level: 6 })
    this.skillsHeading = this.page.getByRole('heading', { name: 'Skills', level: 6, exact: true })
    this.addButton = this.page.getByRole('button', { name: 'Add' })
    this.skillsTable = this.page.getByRole('table')
    this.deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' })
    this.confirmDeleteButton = this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' })
    this.skillDeletedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Deleted' })

    this.addSkillHeading = this.page.getByRole('heading', { name: 'Add Skill', level: 6 })
    this.addSkillForm = this.page.locator('xpath=//h6[normalize-space()="Add Skill"]/following-sibling::form')
    // Name's label is not tied to its input and the input has no placeholder
    this.nameInput = labelledField(this.addSkillForm, 'Name').locator('input')
    this.descriptionInput = labelledField(this.addSkillForm, 'Description').locator('textarea')
    this.saveButton = this.addSkillForm.getByRole('button', { name: 'Save' })
    this.skillSavedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Saved' })
  }

  skillRow(name: string): Locator {
    return this.skillsTable.getByRole('row').filter({ has: this.page.getByRole('cell', { name, exact: true }) })
  }

  // The row's own delete button has no accessible name (an icon only), so the row is
  // selected instead. Its checkbox input is covered by a styled span that takes the
  // click, so the cell that wraps it is the click target.
  skillSelectCell(name: string): Locator {
    return this.skillRow(name).getByRole('cell').filter({ has: this.page.getByRole('checkbox') })
  }

  async openAddSkill() {
    await this.addButton.click()
  }

  async addSkill(name: string, description: string) {
    await this.nameInput.fill(name)
    await this.descriptionInput.fill(description)
    await this.saveButton.click()
  }

  async deleteSkill(name: string) {
    await this.skillSelectCell(name).click()
    await this.deleteSelectedButton.click()
    await this.confirmDeleteButton.click()
  }
}
