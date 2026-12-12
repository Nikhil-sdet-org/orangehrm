import { type Locator, type Page } from '@playwright/test'

// Admin > User Management, the page the Admin side-panel link lands on. Its top bar
// is the way into every other Admin screen.
export class UserManagementPage {
  public readonly adminHeading: Locator
  public readonly userManagementHeading: Locator
  public readonly systemUsersHeading: Locator
  public readonly topbarMenu: Locator
  public readonly jobMenu: Locator
  public readonly jobTitlesMenuItem: Locator
  public readonly qualificationsMenu: Locator
  public readonly skillsMenuItem: Locator

  constructor(private page: Page) {
    // The top bar renders the module and the section as two sibling h6 headings
    this.adminHeading = this.page.getByRole('heading', { name: 'Admin', level: 6, exact: true })
    this.userManagementHeading = this.page.getByRole('heading', { name: '/ User Management', level: 6 })
    this.systemUsersHeading = this.page.getByRole('heading', { name: 'System Users', level: 5 })
    this.topbarMenu = this.page.getByRole('navigation', { name: 'Topbar Menu' })
    // Each dropdown trigger is a listitem with a plain text node and no role or name,
    // so its visible text inside the top bar is the most specific hook on it. Exact
    // matching keeps "Job" from also matching the "Job Titles" / "Job Categories" items.
    this.jobMenu = this.topbarMenu.getByText('Job', { exact: true })
    this.jobTitlesMenuItem = this.topbarMenu.getByRole('menuitem', { name: 'Job Titles', exact: true })
    this.qualificationsMenu = this.topbarMenu.getByText('Qualifications', { exact: true })
    this.skillsMenuItem = this.topbarMenu.getByRole('menuitem', { name: 'Skills', exact: true })
  }

  async openJobTitles() {
    await this.jobMenu.click()
    await this.jobTitlesMenuItem.click()
  }

  async openSkills() {
    await this.qualificationsMenu.click()
    await this.skillsMenuItem.click()
  }
}
