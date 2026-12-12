import { expect, test } from '@playwright/test'
import { SkillsPage } from '../../../playwright-utils/UI/pages/admin/skills-page'
import { UserManagementPage } from '../../../playwright-utils/UI/pages/admin/user-management-page'
import { LoginPage } from '../../../playwright-utils/UI/pages/auth/login-page'
import { LeftNavigationComponents } from '../../../playwright-utils/UI/pages/navigation/left-navigation-components'
import { testData } from '../../../playwright-utils/UI/test-data/admin.data'

test.describe('Qualifications', () => {
  test('QA-401 | Admin can add a skill and see it in the skills list', { tag: '@sanity' }, async ({ page }) => {
    const loginPage = new LoginPage(page)
    const leftNavigationComponents = new LeftNavigationComponents(page)
    const userManagementPage = new UserManagementPage(page)
    const skillsPage = new SkillsPage(page)
    const skillData = testData['QA-401'].skill

    await test.step('Log in to OrangeHRM', async () => {
      await loginPage.open(process.env.BASE_URL!)
      await loginPage.login(process.env.TEST_USERNAME!, process.env.TEST_PASSWORD!)
      await expect(page).toHaveURL(/\/dashboard\/index$/)
      await expect(leftNavigationComponents.menu).toBeVisible()
    })

    await test.step('Open Admin from the side navigation', async () => {
      await leftNavigationComponents.openAdmin()
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers$/)
      await expect(userManagementPage.adminHeading).toBeVisible()
      await expect(userManagementPage.userManagementHeading).toBeVisible()
    })

    await test.step('Open Skills from the Qualifications menu', async () => {
      await userManagementPage.openSkills()
      await expect(page).toHaveURL(/\/admin\/viewSkills$/)
      await expect(skillsPage.qualificationsHeading).toBeVisible()
      await expect(skillsPage.skillsHeading).toBeVisible()
    })

    await test.step('Add the skill and find it in the skills list', async () => {
      await skillsPage.openAddSkill()
      await expect(skillsPage.addSkillHeading).toBeVisible()
      await skillsPage.addSkill(skillData.name, skillData.description)
      await expect(skillsPage.skillSavedMessage).toBeVisible()
      await expect(page).toHaveURL(/\/admin\/viewSkills$/)
      await expect(skillsPage.skillRow(skillData.name)).toContainText(skillData.description)
    })

    await test.step('Delete the skill so the shared demo is left as found', async () => {
      await skillsPage.deleteSkill(skillData.name)
      await expect(skillsPage.skillDeletedMessage).toBeVisible()
      await expect(skillsPage.skillRow(skillData.name)).toHaveCount(0)
    })
  })
})
