import { type Locator, type Page } from '@playwright/test'
import { faker } from '@faker-js/faker'
import { chooseDropdownOption, chooseFirstSuggestion, labelledField } from '../../helpers/methods'

// The Recruitment > Candidates screens: the list, the Add Candidate form, the
// candidate profile a saved candidate lands on, and the status-change form its
// Application Stage buttons open
export class CandidatesPage {
  public readonly candidatesHeading: Locator
  public readonly addButton: Locator
  public readonly candidatesFilterForm: Locator
  public readonly jobTitleFilterSelect: Locator
  public readonly candidateNameInput: Locator
  public readonly searchButton: Locator
  public readonly recordsFoundLabel: Locator

  public readonly addCandidateHeading: Locator
  public readonly addCandidateForm: Locator
  public readonly firstNameInput: Locator
  public readonly middleNameInput: Locator
  public readonly lastNameInput: Locator
  public readonly vacancySelect: Locator
  public readonly emailInput: Locator
  public readonly contactNumberInput: Locator
  public readonly resumeFileInput: Locator
  public readonly keywordsInput: Locator
  public readonly dateOfApplicationInput: Locator
  public readonly notesInput: Locator
  public readonly consentCheckbox: Locator
  public readonly saveCandidateButton: Locator
  public readonly candidateSavedMessage: Locator

  public readonly applicationStageForm: Locator
  public readonly applicationStageName: Locator
  public readonly applicationStageVacancy: Locator
  public readonly applicationStageHiringManager: Locator
  public readonly candidateProfileForm: Locator
  public readonly candidateProfileResume: Locator
  public readonly applicationStatus: Locator
  public readonly candidateHistoryRows: Locator
  // Only rendered while a row is selected
  public readonly deleteSelectedButton: Locator
  public readonly confirmDeleteButton: Locator
  public readonly candidateDeletedMessage: Locator
  public readonly candidatesLink: Locator
  public readonly vacanciesLink: Locator

  public readonly statusChangeForm: Locator
  public readonly currentStatusInput: Locator
  public readonly interviewTitleInput: Locator
  public readonly interviewerInput: Locator
  public readonly interviewDateInput: Locator
  public readonly statusNotesInput: Locator
  public readonly saveStatusChangeButton: Locator
  public readonly statusUpdatedMessage: Locator

  constructor(private page: Page) {
    this.candidatesHeading = this.page.getByRole('heading', { name: 'Candidates', level: 5 })
    // The button's accessible name carries an icon glyph before "Add", so exact matching
    // fails; it is the only button on the list page whose name contains "Add"
    this.addButton = this.page.getByRole('button', { name: 'Add' })
    // The list page renders one form, the filter; its Search button names it
    this.candidatesFilterForm = this.page.locator('form', { has: this.page.getByRole('button', { name: 'Search', exact: true }) })
    // The custom select is a focusable div with no role; tabindex is the only authored hook on it
    this.jobTitleFilterSelect = labelledField(this.candidatesFilterForm, 'Job Title').locator('[tabindex="0"]')
    // The filter's label is not tied to its input; the placeholder is unique on the page
    this.candidateNameInput = this.page.getByPlaceholder('Type for hints...')
    this.searchButton = this.page.getByRole('button', { name: 'Search', exact: true })
    this.recordsFoundLabel = this.page.getByText(/Records? Found$/)

    this.addCandidateHeading = this.page.getByRole('heading', { name: 'Add Candidate', level: 6 })
    // The form is the heading's sibling, not its descendant, so `has` cannot scope it.
    // Anchored on the heading text; there is no role, label or test id on the form.
    this.addCandidateForm = this.page.locator('xpath=//h6[normalize-space()="Add Candidate"]/following-sibling::form')
    this.firstNameInput = this.addCandidateForm.getByRole('textbox', { name: 'First Name' })
    this.middleNameInput = this.addCandidateForm.getByRole('textbox', { name: 'Middle Name' })
    this.lastNameInput = this.addCandidateForm.getByRole('textbox', { name: 'Last Name' })
    // The custom select is a focusable div with no role; tabindex is the only authored hook on it
    this.vacancySelect = labelledField(this.addCandidateForm, 'Vacancy').locator('[tabindex="0"]')
    this.emailInput = labelledField(this.addCandidateForm, 'Email').locator('input')
    this.contactNumberInput = labelledField(this.addCandidateForm, 'Contact Number').locator('input')
    this.resumeFileInput = labelledField(this.addCandidateForm, 'Resume').locator('input[type="file"]')
    this.keywordsInput = labelledField(this.addCandidateForm, 'Keywords').locator('input')
    this.dateOfApplicationInput = labelledField(this.addCandidateForm, 'Date of Application').locator('input')
    this.notesInput = labelledField(this.addCandidateForm, 'Notes').locator('textarea')
    // The checkbox input is covered by a styled span that takes the click; its wrapping
    // <label> has no text, so it is reached through the field's visible label
    this.consentCheckbox = labelledField(this.addCandidateForm, 'Consent to keep data').locator('label')
    this.saveCandidateButton = this.addCandidateForm.getByRole('button', { name: 'Save' })
    // Toasts render in an aria-live region with no role; the region plus its text identifies one
    this.candidateSavedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Saved' })

    this.applicationStageForm = this.page.locator('form', { has: this.page.getByRole('heading', { name: 'Application Stage', level: 6 }) })
    this.applicationStageName = labelledField(this.applicationStageForm, 'Name')
    this.applicationStageVacancy = labelledField(this.applicationStageForm, 'Vacancy')
    this.applicationStageHiringManager = labelledField(this.applicationStageForm, 'Hiring Manager')
    // The heading sits in a header div beside the Edit toggle, and the form is that div's
    // sibling, so neither `has` nor the heading's own siblings reach it. Anchored on the
    // heading text; there is no role, label or test id on the form.
    this.candidateProfileForm = this.page.locator('xpath=//h6[normalize-space()="Candidate Profile"]/../following-sibling::form')
    this.candidateProfileResume = labelledField(this.candidateProfileForm, 'Resume')
    // A bare paragraph, "Status: <stage>", with no label of its own
    this.applicationStatus = this.applicationStageForm.getByText(/^Status: /)
    // Only body rows have cells; the header row has column headers
    this.candidateHistoryRows = this.page.getByRole('table').getByRole('row').filter({ has: this.page.getByRole('cell') })
    this.deleteSelectedButton = this.page.getByRole('button', { name: 'Delete Selected' })
    this.confirmDeleteButton = this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' })
    this.candidateDeletedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Deleted' })
    this.candidatesLink = this.page.getByRole('navigation', { name: 'Topbar Menu' }).getByRole('link', { name: 'Candidates' })
    this.vacanciesLink = this.page.getByRole('navigation', { name: 'Topbar Menu' }).getByRole('link', { name: 'Vacancies' })

    // Shortlist, Schedule Interview, Mark Interview Passed, Offer Job and Hire all open the
    // same form: read-only candidate details, the action's own fields, and Notes. Its heading
    // changes with the action, but every action's form carries a read-only "Current Status"
    // field, and the route renders no other form
    this.statusChangeForm = this.page.locator('form', { has: this.page.getByText('Current Status', { exact: true }) })
    this.currentStatusInput = labelledField(this.statusChangeForm, 'Current Status').locator('input')
    this.interviewTitleInput = labelledField(this.statusChangeForm, 'Interview Title').locator('input')
    this.interviewerInput = labelledField(this.statusChangeForm, 'Interviewer').locator('input')
    this.interviewDateInput = labelledField(this.statusChangeForm, 'Date').locator('input')
    this.statusNotesInput = labelledField(this.statusChangeForm, 'Notes').locator('textarea')
    this.saveStatusChangeButton = this.statusChangeForm.getByRole('button', { name: 'Save' })
    // Toasts render in an aria-live region with no role; the region plus its text identifies one
    this.statusUpdatedMessage = this.page.locator('[aria-live="assertive"]', { hasText: 'Successfully Updated' })
  }

  candidateRow(fullName: string): Locator {
    return this.page.getByRole('row').filter({ has: this.page.getByRole('cell', { name: fullName, exact: true }) })
  }

  // The row's own delete button has no accessible name (an icon only), so the row is
  // selected instead. Its checkbox input is covered by a styled span that takes the
  // click, so the cell that wraps it is the click target.
  candidateSelectCell(fullName: string): Locator {
    return this.candidateRow(fullName).getByRole('cell').filter({ has: this.page.getByRole('checkbox') })
  }

  // The Application Stage offers only the actions the current status allows
  statusActionButton(action: string): Locator {
    return this.applicationStageForm.getByRole('button', { name: action, exact: true })
  }

  // Each action names its form: "Shortlist Candidate", "Schedule Interview", "Hire Candidate"...
  statusChangeHeading(name: string): Locator {
    return this.page.getByRole('heading', { name, level: 6, exact: true })
  }

  // The select's options render in a page-level listbox with real roles
  jobTitleFilterOption(jobTitle: string): Locator {
    return this.page.getByRole('listbox').getByRole('option', { name: jobTitle, exact: true })
  }

  candidateNameOption(fullName: string): Locator {
    return this.page.getByRole('listbox').getByRole('option', { name: fullName, exact: true })
  }

  async openVacancies() {
    await this.vacanciesLink.click()
  }

  // One click, but it opens a widget whose options the spec then reads
  async openJobTitleFilter() {
    await this.jobTitleFilterSelect.click()
  }

  async openAddCandidate() {
    await this.addButton.click()
  }

  // First names start with a data prefix so runs are recognisable; the rest is random
  // so every run creates a candidate the name search can find uniquely
  async fillCandidateName(firstNamePrefix: string) {
    const firstName = `${firstNamePrefix}${faker.string.alpha(6).toLowerCase()}`
    const middleName = faker.person.middleName()
    const lastName = faker.person.lastName()
    await this.firstNameInput.fill(firstName)
    await this.middleNameInput.fill(middleName)
    await this.lastNameInput.fill(lastName)
    return { firstName, middleName, lastName, fullName: `${firstName} ${middleName} ${lastName}` }
  }

  async selectVacancy(vacancy: string) {
    await chooseDropdownOption(this.page, this.vacancySelect, vacancy)
  }

  async fillContactDetails(emailDomain: string) {
    const email = `${faker.string.alphanumeric(10).toLowerCase()}@${emailDomain}`
    const contactNumber = faker.string.numeric(10)
    await this.emailInput.fill(email)
    await this.contactNumberInput.fill(contactNumber)
    return { email, contactNumber }
  }

  async uploadResume(fileNamePrefix: string) {
    const fileName = `${fileNamePrefix}${faker.string.alphanumeric(8)}.txt`
    await this.resumeFileInput.setInputFiles({
      name: fileName,
      mimeType: 'text/plain',
      buffer: Buffer.from(faker.lorem.paragraph()),
    })
    return fileName
  }

  async fillApplicationDetails(keywords: string, dateOfApplication: string, notes: string) {
    await this.keywordsInput.fill(keywords)
    await this.dateOfApplicationInput.fill(dateOfApplication)
    await this.notesInput.fill(notes)
  }

  async giveConsentAndSave() {
    await this.consentCheckbox.click()
    await this.saveCandidateButton.click()
  }

  // Opens the status-change form for one Application Stage action
  async openStatusAction(action: string) {
    await this.statusActionButton(action).click()
  }

  // Shortlist, Mark Interview Passed, Offer Job and Hire ask for nothing but an optional note
  async saveStatusChange(notes: string) {
    await this.statusNotesInput.fill(notes)
    await this.saveStatusChangeButton.click()
  }

  // Any employee can interview; the helper says why the first suggestion is taken
  async scheduleInterview(title: string, interviewerHint: string, date: string, notes: string) {
    await this.interviewTitleInput.fill(title)
    const interviewerName = await chooseFirstSuggestion(this.page, this.interviewerInput, interviewerHint)
    await this.interviewDateInput.fill(date)
    await this.statusNotesInput.fill(notes)
    await this.saveStatusChangeButton.click()
    return interviewerName
  }

  async openCandidates() {
    await this.candidatesLink.click()
  }

  async deleteCandidate(fullName: string) {
    await this.candidateSelectCell(fullName).click()
    await this.deleteSelectedButton.click()
    await this.confirmDeleteButton.click()
  }

  // The hint search matches on the start of a name, not the full name with spaces,
  // so the first name is typed and the full name is picked from the suggestions
  async searchByCandidateName(firstName: string, fullName: string) {
    await this.candidateNameInput.pressSequentially(firstName)
    await this.candidateNameOption(fullName).click()
    await this.searchButton.click()
  }
}
