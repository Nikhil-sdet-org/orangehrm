import { type Locator, type Page } from '@playwright/test'

export class LeftNavigationComponents {
  public readonly menu: Locator
  public readonly myInfoLink: Locator
  public readonly recruitmentLink: Locator
  public readonly adminLink: Locator
  public readonly pimLink: Locator

  constructor(private page: Page) {
    this.menu = this.page.getByRole('navigation', { name: 'Sidepanel' })
    this.myInfoLink = this.menu.getByRole('link', { name: 'My Info' })
    this.recruitmentLink = this.menu.getByRole('link', { name: 'Recruitment' })
    this.adminLink = this.menu.getByRole('link', { name: 'Admin' })
    this.pimLink = this.menu.getByRole('link', { name: 'PIM' })
  }

  async openPim() {
    await this.pimLink.click()
  }

  async openMyInfo() {
    await this.myInfoLink.click()
  }

  async openRecruitment() {
    await this.recruitmentLink.click()
  }

  async openAdmin() {
    await this.adminLink.click()
  }
}
