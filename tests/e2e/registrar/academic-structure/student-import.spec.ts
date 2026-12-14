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

  test('should open Import Students modal', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Verify modal heading
    await expect(
      page.getByRole('heading', { name: 'Import Students' })
    ).toBeVisible()

    // Verify upload instructions
    await expect(page.getByText('Upload Student File')).toBeVisible()

    await expect(
      page.getByText('Supported formats: Excel (.xlsx) and CSV (.csv)')
    ).toBeVisible()

    // Verify Download and Cancel buttons
    await expect(
      page.getByRole('button', { name: 'Download' })
    ).toBeVisible()

    await expect(
      page.getByRole('button', { name: 'Cancel' })
    ).toBeVisible()
  })


  
  test('should download Excel import template', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Wait for the download event
    const downloadPromise = page.waitForEvent('download')

    // Click Download
    await page.getByRole('button', { name: 'Download' }).click()

    const download = await downloadPromise

    // Verify downloaded filename
    expect(download.suggestedFilename()).toBe('student_import_template.xlsx')
  })


  test('should upload valid CSV file and display preview', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Upload valid CSV file
    const csvContent = [
        'First Name,Middle Name,Last Name,Email,Status',
        'ImportTest,Alpha,Student,import.test.alpha.001@example.com,ACTIVE',
        'ImportTest,Beta,Student,import.test.beta.001@example.com,INACTIVE',
    ].join('\n')

    await page.locator('input[type="file"]').setInputFiles({
        name: 'valid_students.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(csvContent),
    })

    // Verify Import Preview
    await expect(
        page.getByRole('heading', { name: 'Import Preview' })
    ).toBeVisible()

    // Verify summary
    await expect(page.getByText('Total Records')).toBeVisible()
    await expect(
        page.getByText('Valid Records', { exact: true })
    ).toBeVisible()
    await expect(page.getByText('Invalid Records')).toBeVisible()

    // Verify both records are valid
    await expect(page.getByText('ImportTest')).toHaveCount(2)
    await expect(page.getByText('All records validated')).toBeVisible()

    // Verify Import Students button is enabled
    await expect(
        page.getByRole('button', { name: 'Import Students' })
    ).toBeEnabled()
  })


  test('should upload valid Excel file and display preview', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Upload valid Excel file
    await page.locator('input[type="file"]').setInputFiles(
        'tests/fixtures/valid_students.xlsx'
    )

    // Verify Import Preview
    await expect(
        page.getByRole('heading', { name: 'Import Preview' })
    ).toBeVisible()

    // Verify summary
    await expect(page.getByText('Total Records')).toBeVisible()
    await expect(
        page.getByText('Valid Records', { exact: true })
    ).toBeVisible()
    await expect(page.getByText('Invalid Records')).toBeVisible()

    // Verify both records are valid
    await expect(page.getByText('ImportExcel')).toHaveCount(2)
    await expect(page.getByText('All records validated')).toBeVisible()

    // Verify Import Students button is enabled
    await expect(
        page.getByRole('button', { name: 'Import Students' })
    ).toBeEnabled()
  })


  test('should display validation errors for missing required fields', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Create CSV with missing First Name
    const csvContent = [
        'First Name,Middle Name,Last Name,Email,Status',
        ',Alpha,Student,import.test.missingname.001@example.com,ACTIVE',
    ].join('\n')

    // Upload CSV file
    await page.locator('input[type="file"]').setInputFiles({
        name: 'missing_first_name.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(csvContent),
    })

    // Verify Import Preview
    await expect(
        page.getByRole('heading', { name: 'Import Preview' })
    ).toBeVisible()

    // Verify record is invalid
    await expect(page.getByText('Invalid Records')).toBeVisible()
    await expect(page.getByText('First name is required.')).toBeVisible()

    // Verify Import Students button is disabled
    await expect(
        page.getByRole('button', { name: 'Import Students' })
    ).toBeDisabled()
  })


  test('should display validation errors for invalid email addresses', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Create CSV with invalid email
    const csvContent = [
        'First Name,Middle Name,Last Name,Email,Status',
        'Invalid,Email,Student,invalid-email-address,ACTIVE',
    ].join('\n')

    // Upload CSV file
    await page.locator('input[type="file"]').setInputFiles({
        name: 'invalid_email.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(csvContent),
    })

    // Verify Import Preview
    await expect(
        page.getByRole('heading', { name: 'Import Preview' })
    ).toBeVisible()

    // Verify record is invalid
    await expect(page.getByText('Invalid Records')).toBeVisible()
    await expect(page.getByText('Invalid email address.')).toBeVisible()

    // Verify Import Students button is disabled
    await expect(
        page.getByRole('button', { name: 'Import Students' })
    ).toBeDisabled()
  })


  test('TC-AS-020: should display validation errors for duplicate emails', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Create CSV with duplicate emails
    const csvContent = [
        'First Name,Middle Name,Last Name,Email,Status',
        'Duplicate,Alpha,Student,duplicate.email.001@example.com,ACTIVE',
        'Duplicate,Beta,Student,duplicate.email.001@example.com,INACTIVE',
    ].join('\n')

    // Upload CSV file
    await page.locator('input[type="file"]').setInputFiles({
        name: 'duplicate_emails.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(csvContent),
    })

    // Verify Import Preview
    await expect(
        page.getByRole('heading', { name: 'Import Preview' })
    ).toBeVisible()

    // Verify duplicate email errors
    await expect(
        page.getByText('Duplicate email in uploaded file.')
    ).toHaveCount(2)

    // Verify Import Students button is disabled
    await expect(
        page.getByRole('button', { name: 'Import Students' })
    ).toBeDisabled()
  })


  test('should display validation errors for invalid student status', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Create CSV with invalid status
    const csvContent = [
        'First Name,Middle Name,Last Name,Email,Status',
        'Invalid,Status,Student,invalid.status.001@example.com,PENDING',
    ].join('\n')

    // Upload CSV file
    await page.locator('input[type="file"]').setInputFiles({
        name: 'invalid_status.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(csvContent),
    })

    // Verify Import Preview
    await expect(
        page.getByRole('heading', { name: 'Import Preview' })
    ).toBeVisible()

    // Verify invalid status error
    await expect(
        page.getByText('Status must be ACTIVE or INACTIVE.')
    ).toBeVisible()

    // Verify Import Students button is disabled
    await expect(
        page.getByRole('button', { name: 'Import Students' })
    ).toBeDisabled()
  })


  test('should reject emails that already exist in the database', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Create a student with a unique email
    const uniqueEmail = `playwright.import.${Date.now()}@student.apc.edu.ph`

    await page.getByRole('button', { name: '+ Add Student' }).click()

    const addModal = page.locator('.add-student-modal')

    await addModal.locator('input').nth(0).fill('Existing')
    await addModal.locator('input').nth(1).fill('Import')
    await addModal.locator('input').nth(2).fill('Student')
    await addModal.locator('input[type="email"]').fill(uniqueEmail)

    await addModal.getByRole('button', { name: 'Save Student' }).click()

    // Verify student was created
    await expect(
        page.getByRole('row').filter({ hasText: uniqueEmail })
    ).toBeVisible()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Create CSV containing the existing email
    const csvContent = [
        'First Name,Middle Name,Last Name,Email,Status',
        `Duplicate,Existing,Student,${uniqueEmail},ACTIVE`,
    ].join('\n')

    // Upload CSV file
    await page.locator('input[type="file"]').setInputFiles({
        name: 'existing_email.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(csvContent),
    })

    // Verify Import Preview
    await expect(
        page.getByRole('heading', { name: 'Import Preview' })
    ).toBeVisible()

    // Verify existing email validation error
    await expect(
        page.getByText('Email already exists in the database.')
    ).toBeVisible()

    // Verify Import Students button is disabled
    await expect(
        page.getByRole('button', { name: 'Import Students' })
    ).toBeDisabled()
  })


  test('should reject files exceeding the 500-student limit', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Generate 501 student records
    const rows = [
        'First Name,Middle Name,Last Name,Email,Status',
        ...Array.from({ length: 501 }, (_, index) =>
        `Student,,Test,student.${index + 1}.001@example.com,ACTIVE`
        ),
    ]

    const csvContent = rows.join('\n')

    // Upload CSV file
    await page.locator('input[type="file"]').setInputFiles({
        name: 'exceed_student_limit.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(csvContent),
    })

    // Verify maximum-record limit error
    await expect(
        page.getByText(
        'Your file contains 501 records. The maximum allowed is 500 students per import.'
        )
    ).toBeVisible()
  })

  test('should reject unsupported file formats', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Upload unsupported TXT file
    await page.locator('input[type="file"]').setInputFiles({
        name: 'unsupported_file.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('This is an unsupported file format.'),
    })

    // Verify unsupported format error
    await expect(
        page.getByText(
        'Unsupported file format. Please upload a CSV or Excel file.'
        )
    ).toBeVisible()

    // Verify Import Preview is not displayed
    await expect(
        page.getByRole('heading', { name: 'Import Preview' })
    ).not.toBeVisible()
  })

  
  test('should display an error for corrupted Excel files', async ({ page }) => {

    // Select filters
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')

    // Display student records
    await page.getByRole('button', { name: 'View' }).click()

    // Open Import Students modal
    await page.getByRole('button', { name: 'Import' }).click()

    // Upload corrupted Excel file
    await page.locator('input[type="file"]').setInputFiles({
        name: 'corrupted_students.xlsx',
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        buffer: Buffer.from('This is not a valid Excel workbook.'),
    })

    // Verify unreadable file error
    await expect(
        page.getByText(
        'Unable to read the uploaded file. Please check the file and try again.'
        )
    ).toBeVisible()

    // Verify Import Preview is not displayed
    await expect(
        page.getByRole('heading', { name: 'Import Preview' })
    ).not.toBeVisible()
  })


  test('should disable Import Students when uploaded records contain validation errors', async ({ page }) => {
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')
    await page.getByRole('button', { name: 'View' }).click()

    await page.getByRole('button', { name: 'Import' }).click()

    // Upload a CSV containing an invalid student record.
    const csvContent = [
        'First Name,Last Name,Email,Status',
        'Playwright,Test,invalid-email,ACTIVE',
    ].join('\n')

    await page.locator('input[type="file"]').setInputFiles({
        name: 'invalid-student.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(csvContent),
    })

    // Verify that the validation error is displayed.
    await expect(page.getByText('Invalid email address.')).toBeVisible()

    // Verify that importing is disabled.
    await expect(
        page.getByRole('button', { name: 'Import Students' })
    ).toBeDisabled()
  })


  test('should successfully import valid student records', async ({ page }) => {
    await page.getByLabel('Academic Year & Term').selectOption('1')
    await page.getByLabel('School').selectOption('1')
    await page.getByLabel('Program').selectOption('1')
    await page.getByLabel('Block').selectOption('3')
    await page.getByRole('button', { name: 'View' }).click()

    await page.getByRole('button', { name: 'Import' }).click()

    const uniqueEmail = `playwright.import.${Date.now()}@student.apc.edu.ph`

    const csvContent = [
        'First Name,Middle Name,Last Name,Email,Status',
        `Playwright,Import,Test,${uniqueEmail},ACTIVE`,
    ].join('\n')

    await page.locator('input[type="file"]').setInputFiles({
        name: 'valid-student-import.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(csvContent),
    })

    // Verify the uploaded record appears in the preview.
    await expect(page.getByRole('heading', { name: 'Import Preview' })).toBeVisible()
    await expect(page.getByText(uniqueEmail)).toBeVisible()

    // Listen for the success alert.
    page.on('dialog', async (dialog) => {
        expect(dialog.message()).toContain('1 students successfully imported!')
        await dialog.accept()
    })

    // Import the student.
    await page.getByRole('button', { name: 'Import Students' }).click()

    // Verify that the modal closes.
    await expect(page.getByRole('heading', { name: 'Import Preview' })).not.toBeVisible()

    // Verify that the imported student appears in the refreshed table.
    const importedStudentRow = page.getByRole('row').filter({
        hasText: uniqueEmail,
    })

    await expect(importedStudentRow).toBeVisible()
    await expect(importedStudentRow).toContainText('Playwright')
    await expect(importedStudentRow).toContainText('Test')
  })

})