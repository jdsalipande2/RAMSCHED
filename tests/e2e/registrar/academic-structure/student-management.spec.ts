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

  test('should display the correct student table headers', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Verify table headers
    const expectedHeaders = [
        'Block',
        'Student Name',
        'Student ID',
        'Email',
        'Status',
        'Actions'
    ]

    for (const header of expectedHeaders) {
        await expect(
        page.getByRole('columnheader', { name: header, exact: true })
        ).toBeVisible()
    }

    // Verify Edit buttons are displayed
    await expect(
        page.getByRole('button', { name: 'Edit' }).first()
    ).toBeVisible()
  })

  test('should display student management controls', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Verify search bar
    await expect(
        page.getByRole('textbox', { name: 'Search student names...' })
    ).toBeVisible()

    // Verify Add Student button
    await expect(
        page.getByRole('button', { name: '+ Add Student' })
    ).toBeVisible()

    // Verify Import and Export buttons
    await expect(
        page.getByRole('button', { name: 'Import' })
    ).toBeVisible()

    await expect(
        page.getByRole('button', { name: 'Export' })
    ).toBeVisible()

    // Verify Edit button
    await expect(
        page.getByRole('button', { name: 'Edit' }).first()
    ).toBeVisible()
  })


  test('should search student by full name', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Search for the student
    const searchBox = page.getByRole('textbox', {
        name: 'Search student names...'
    })

    await searchBox.fill('Jose Marie Alonzo Ballesteros')

    // Verify the matching student is displayed
    await expect(
        page.getByRole('row').filter({
        hasText: 'Jose Marie Alonzo Ballesteros'
        })
    ).toBeVisible()
  })


  test('should search student using a partial name', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Search using a partial name
    const searchBox = page.getByRole('textbox', {
        name: 'Search student names...'
    })

    await searchBox.fill('Jose Marie')

    // Verify the matching student is displayed
    await expect(
        page.getByRole('row').filter({
        hasText: 'Jose Marie Alonzo Ballesteros'
        })
    ).toBeVisible()
  })


  test('should display no matching records for nonexistent student', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Search for a nonexistent student
    const searchBox = page.getByRole('textbox', {
        name: 'Search student names...'
    })

    await searchBox.fill('Nonexistent Student XYZ')

    // Verify the searched student is not displayed
    await expect(
        page.getByRole('row').filter({
        hasText: 'Nonexistent Student XYZ'
        })
    ).toHaveCount(0)
  })


  test('should open the Add Student modal', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Add Student modal
    await page.getByRole('button', { name: '+ Add Student' }).click()

    // Verify that the modal is displayed
    await expect(
        page.getByRole('heading', { name: 'Add Student', exact: true })
    ).toBeVisible()
  })


  test('should validate required fields when adding a student', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Add Student modal
    await page.getByRole('button', { name: '+ Add Student' }).click()

    // Click Save without entering any information
    await page.getByRole('button', { name: 'Save Student' }).click()

    // Verify required-field validation messages
    await expect(page.getByText('First name is required.')).toBeVisible()
    await expect(page.getByText('Last name is required.')).toBeVisible()
    await expect(page.getByText('Email address is required.')).toBeVisible()

    // Verify modal remains open
    await expect(
        page.getByRole('heading', { name: 'Add Student', exact: true })
    ).toBeVisible()
  })


  test('should reject an invalid email address', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Add Student modal
    await page.getByRole('button', { name: '+ Add Student' }).click()

    // Fill in the required fields with an invalid email
    await page.locator('.add-student-modal input').nth(0).fill('Juan')
    await page.locator('.add-student-modal input').nth(2).fill('Dela Cruz')
    await page.locator('.add-student-modal input[type="email"]').fill('invalid-email')

    // Attempt to save
    await page.getByRole('button', { name: 'Save Student' }).click()

    // Verify email validation message
    await expect(
        page.getByText('Please enter a valid email address.')
    ).toBeVisible()

    // Verify modal remains open
    await expect(
        page.getByRole('heading', { name: 'Add Student', exact: true })
    ).toBeVisible()
  })


  test('should successfully add a student with an automatically generated Student ID', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Add Student modal
    await page.getByRole('button', { name: '+ Add Student' }).click()

    // Fill in student information
    const uniqueEmail = `playwright.test.${Date.now()}@student.apc.edu.ph`

    const modal = page.locator('.add-student-modal')

    await modal.locator('input').nth(0).fill('Playwright')
    await modal.locator('input').nth(1).fill('Test')
    await modal.locator('input').nth(2).fill('Student')
    await modal.locator('input[type="email"]').fill(uniqueEmail)

    // Verify default status
    await expect(modal.locator('select')).toHaveValue('ACTIVE')

    // Verify Student ID is generated automatically
    await expect(
        modal.locator('input').nth(4)
    ).toHaveValue('Generated automatically')

    // Save student
    await modal.getByRole('button', { name: 'Save Student' }).click()

    // Verify the new student appears in the table
    const studentRow = page.getByRole('row').filter({
        hasText: uniqueEmail
    })

    await expect(studentRow).toBeVisible()

    // Verify generated Student ID is not empty
    await expect(
        studentRow.locator('td').nth(2)
    ).not.toBeEmpty()
  })


  test('should open Edit Student modal with existing information', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Search for the student created in TC-AS-012
    const searchBox = page.getByRole('textbox', {
        name: 'Search student names...'
    })

    await searchBox.fill('Playwright Test Student')

    // Locate the student's row
    const studentRows = page.getByRole('row').filter({
        hasText: 'Playwright Test Student'
    })

    const studentRow = studentRows.last()

    await expect(studentRow).toBeVisible()

    // Open Edit Student modal
    await studentRow.getByRole('button', { name: 'Edit' }).click()

    // Verify modal heading
    await expect(
        page.getByRole('heading', { name: 'Edit Student', exact: true })
    ).toBeVisible()

    // Verify prepopulated information
    const modal = page.locator('.add-student-modal')

    await expect(modal.locator('input').nth(0)).toHaveValue('Playwright')
    await expect(modal.locator('input').nth(1)).toHaveValue('Test')
    await expect(modal.locator('input').nth(2)).toHaveValue('Student')
    await expect(modal.locator('input[type="email"]')).toHaveValue(
        /^playwright\.test\.\d+@student\.apc\.edu\.ph$/
    )

    // Verify existing Student ID is populated
    await expect(modal.locator('input').nth(4)).not.toBeEmpty()

    // Verify Update Student button
    await expect(
        modal.getByRole('button', { name: 'Update Student' })
    ).toBeVisible()
  })


})