import { test, expect } from '@playwright/test'
import { env } from 'node:process'

test.describe('Registrar - Academic Structure', () => {

  test.beforeEach(async ({ page }) => {
    const password = env.RAMSCHED_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_TEST_PASSWORD before running this test').toBeTruthy()

    await page.goto('/login')

    await page.getByRole('textbox', { name: 'Email' })
      .fill('registrar@apc.edu.ph')

    await page.getByRole('textbox', { name: 'Password' })
      .fill(password!)

    await page.getByRole('button', {
      name: 'Sign in',
      exact: true
    }).click()

    await expect(page).toHaveURL(/\/registrar\/academic-structure$/)
  })

  test('should display Academic Structure page and filters', async ({ page }) => {

    // Verify the page heading
    await expect(
      page.locator('div').filter({ hasText: 'Academic Structure' }).nth(5)
    ).toBeVisible()

    // Verify filter dropdowns
    await expect(page.getByLabel('Academic Year & Term')).toBeVisible()
    await expect(page.getByLabel('School')).toBeVisible()
    await expect(page.getByLabel('Program')).toBeVisible()
    await expect(page.getByLabel('Block')).toBeVisible()

    // Verify View button
    await expect(
      page.getByRole('button', { name: 'View' })
    ).toBeVisible()
  })

  test('should allow selecting Academic Structure filters', async ({ page }) => {

    // Select filter options
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Verify selected values
    await expect(page.getByLabel('Academic Year & Term')).toHaveValue('1')
    await expect(page.getByLabel('School')).toHaveValue('1')
    await expect(page.getByLabel('Program')).toHaveValue('1')
    await expect(page.getByLabel('Block')).toHaveValue('3')
  })

  test('should display student records after clicking View', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Click View
    await page.getByRole('button', { name: 'View' }).click()

    // Verify that the student records table is displayed
    await expect(page.getByRole('table')).toBeVisible()
  })

})
