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

    // Select academic filters.
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    await page.getByRole('button', { name: 'View' }).click()

    // Confirm that the student table and Export button are visible.
    await expect(
        page.getByRole('button', { name: 'Export', exact: true })
    ).toBeVisible()
  })

  test('should open Export Students modal', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Export' })).toBeEnabled()

    await page.getByRole('button', { name: 'Export' }).click()

    await expect(
      page.getByRole('heading', { name: 'Export Student Records' })
    ).toBeVisible()

    await expect(
      page.getByRole('heading', { name: 'Select Export Format' })
    ).toBeVisible()

    await expect(
      page.getByRole('button', { name: 'Export Students' })
    ).toBeVisible()
  })

  
  test('should display the correct export summary', async ({ page }) => {
    await page.getByRole('button', { name: 'Export', exact: true }).click()

    const summary = page.locator('.export-summary')

    await expect(summary).toBeVisible()
    await expect(summary).toContainText('Block:')
    await expect(summary).toContainText('Total Students:')
    await expect(summary).toContainText('Format: XLSX')

    await expect(
        page.getByRole('button', { name: 'Excel Workbook' })
    ).toHaveClass(/selected/)
  })


  test('should select Excel Workbook format', async ({ page }) => {
    await page.getByRole('button', { name: 'Export', exact: true }).click()

    const excelButton = page.getByRole('button', {
        name: 'Excel Workbook'
    })

    await excelButton.click()

    await expect(excelButton).toHaveClass(/selected/)
    await expect(page.locator('.export-summary')).toContainText('Format: XLSX')
  })


  test('should select CSV File format', async ({ page }) => {
    await page.getByRole('button', { name: 'Export', exact: true }).click()

    const csvButton = page.getByRole('button', {
        name: 'CSV File'
    })

    await csvButton.click()

    await expect(csvButton).toHaveClass(/selected/)
    await expect(page.locator('.export-summary')).toContainText('Format: CSV')
  })


  test('should export student records as Excel', async ({ page }) => {
    await page.getByRole('button', { name: 'Export', exact: true }).click()

    const downloadPromise = page.waitForEvent('download')

    await page.getByRole('button', {
        name: 'Export Students'
    }).click()

    const download = await downloadPromise

    expect(download.suggestedFilename()).toMatch(/\.xlsx$/)
    expect(download.suggestedFilename()).toContain('Student_Records_')
  })


  test('should export student records as CSV', async ({ page }) => {
    await page.getByRole('button', { name: 'Export', exact: true }).click()

    await page.getByRole('button', {
        name: 'CSV File'
    }).click()

    const downloadPromise = page.waitForEvent('download')

    await page.getByRole('button', {
        name: 'Export Students'
    }).click()

    const download = await downloadPromise

    expect(download.suggestedFilename()).toMatch(/\.csv$/)
    expect(download.suggestedFilename()).toContain('Student_Records_')
  })


  test('should disable Export when no students are available', async ({ page }) => {
    await page.route('**/api/scheduling/students/?block_id=*', async (route) => {
        await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
        })
    })

    await page.getByRole('button', { name: 'View' }).click()

    await expect(
        page.getByText('No students found in this block.', { exact: true })
    ).toBeVisible()

    await expect(
        page.getByRole('button', { name: 'Export', exact: true })
    ).toBeDisabled()
  })


})