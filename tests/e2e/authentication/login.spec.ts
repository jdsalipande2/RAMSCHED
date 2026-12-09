import { test, expect } from '@playwright/test'
import { env } from 'node:process'

test.describe('Authentication - Login Page', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('should display the login page correctly', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'RAMSCHED' })
    ).toBeVisible()

    await expect(page.locator('#email')).toBeVisible()
    await expect(page.locator('#password')).toBeVisible()

    await expect(
      page.getByRole('button', {
        name: 'Sign in',
        exact: true
     })
    ).toBeVisible()

    await expect(
      page.getByRole('button', { name: 'Sign in with Microsoft' })
    ).toBeVisible()
  })

  test('should require email and password fields', async ({ page }) => {
    const emailInput = page.locator('#email')
    const passwordInput = page.locator('#password')

    await expect(emailInput).toHaveAttribute('required', '')
    await expect(passwordInput).toHaveAttribute('required', '')

    await expect(emailInput).toHaveAttribute('type', 'email')
    await expect(passwordInput).toHaveAttribute('type', 'password')
  })

  test('should toggle password visibility', async ({ page }) => {
    const passwordInput = page.locator('#password')

    await expect(passwordInput).toHaveAttribute('type', 'password')

    await page.getByRole('button', {
      name: 'Show password'
    }).click()

    await expect(passwordInput).toHaveAttribute('type', 'text')

    await page.getByRole('button', {
      name: 'Hide password'
    }).click()

    await expect(passwordInput).toHaveAttribute('type', 'password')
  })


  test('should display an error when credentials are incorrect', async ({ page }) => {
    await page.locator('#email').fill('nonexistent@example.com')
    await page.locator('#password').fill('WrongPassword123')

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    await expect(page.getByRole('alert')).toHaveText(
        'Invalid email or password.'
    )

    await expect(page).toHaveURL(/\/login$/)
  })


  test('should successfully log in as Registrar', async ({ page }) => {
    const password = env.RAMSCHED_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_TEST_PASSWORD before running this test').toBeTruthy()

    await page.locator('#email').fill('registrar@apc.edu.ph')
    await page.locator('#password').fill(password!)

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    // Verify successful redirection
    await expect(page).toHaveURL(/\/registrar\/academic-structure$/)

    // Verify authentication data is stored
    const accessToken = await page.evaluate(() =>
        sessionStorage.getItem('accessToken')
    )

    const refreshToken = await page.evaluate(() =>
        sessionStorage.getItem('refreshToken')
    )

    const user = await page.evaluate(() =>
        JSON.parse(sessionStorage.getItem('user') || 'null')
    )

    expect(accessToken).toBeTruthy()
    expect(refreshToken).toBeTruthy()
    expect(user.email).toBe('registrar@apc.edu.ph')
    expect(user.role).toBe('REGISTRAR')
  })

  test('should successfully log out', async ({ page }) => {
    const password = env.RAMSCHED_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_TEST_PASSWORD before running this test').toBeTruthy()

    // Log in as Registrar
    await page.locator('#email').fill('registrar@apc.edu.ph')
    await page.locator('#password').fill(password!)

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    // Confirm that login was successful
    await expect(page).toHaveURL(/\/registrar\/academic-structure$/)

    // Open the account dropdown
    await page.getByRole('button', {
        name: 'Registrar'
    }).click()

    // Click the Log out button
    await page.getByRole('button', {
        name: 'Log out'
    }).click()

    // Confirm that the user was redirected to login
    await expect(page).toHaveURL(/\/login$/)

    // Verify that authentication data was cleared
    const authData = await page.evaluate(() => ({
        accessToken: sessionStorage.getItem('accessToken'),
        refreshToken: sessionStorage.getItem('refreshToken'),
        user: sessionStorage.getItem('user')
    }))

    expect(authData.accessToken).toBeNull()
    expect(authData.refreshToken).toBeNull()
    expect(authData.user).toBeNull()
  })

  test('should prevent login submission when fields are empty', async ({ page }) => {
    const emailInput = page.locator('#email')
    const passwordInput = page.locator('#password')

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    // Both fields should fail browser validation because they are required
    await expect(emailInput).toHaveJSProperty('validity.valueMissing', true)
    await expect(passwordInput).toHaveJSProperty('validity.valueMissing', true)

    // The user should remain on the login page
    await expect(page).toHaveURL(/\/login$/)
    })

  test('should prevent login submission with an invalid email format', async ({ page }) => {
    const emailInput = page.locator('#email')

    await emailInput.fill('invalid-email')
    await page.locator('#password').fill('SomePassword123')

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    // The email should fail browser format validation
    await expect(emailInput).toHaveJSProperty('validity.typeMismatch', true)

    // The user should remain on the login page
    await expect(page).toHaveURL(/\/login$/)
  })


  test('should successfully log in as Executive Director', async ({ page }) => {
    const password = env.RAMSCHED_ED_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_ED_TEST_PASSWORD before running this test').toBeTruthy()

    await page.locator('#email').fill('soar@apc.edu.ph')
    await page.locator('#password').fill(password!)

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    // Verify the correct dashboard redirect
    await expect(page).toHaveURL(/\/executive-director\/schedules$/)

    // Verify the authentication data
    const user = await page.evaluate(() =>
        JSON.parse(sessionStorage.getItem('user') || 'null')
    )

    const accessToken = await page.evaluate(() =>
        sessionStorage.getItem('accessToken')
    )

    expect(accessToken).toBeTruthy()
    expect(user.email).toBe('soar@apc.edu.ph')
    expect(user.role).toBe('EXECUTIVE_DIRECTOR')
  })


  test('should successfully log in as Shared Faculty', async ({ page }) => {
    const password = env.RAMSCHED_SF_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_SF_TEST_PASSWORD before running this test').toBeTruthy()

    await page.locator('#email').fill('sharedfaculty@apc.edu.ph')
    await page.locator('#password').fill(password!)

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    // Verify the correct dashboard redirect
    await expect(page).toHaveURL(/\/shared-faculty\/schedules$/)

    // Verify the authentication data
    const user = await page.evaluate(() =>
        JSON.parse(sessionStorage.getItem('user') || 'null')
    )

    const accessToken = await page.evaluate(() =>
        sessionStorage.getItem('accessToken')
    )

    expect(accessToken).toBeTruthy()
    expect(user.email).toBe('sharedfaculty@apc.edu.ph')
    expect(user.role).toBe('SHARED_FACULTY')
  })


  test('should maintain the authenticated session after refreshing the page', async ({ page }) => {
    const password = env.RAMSCHED_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_TEST_PASSWORD before running this test').toBeTruthy()

    // Log in as Registrar
    await page.locator('#email').fill('registrar@apc.edu.ph')
    await page.locator('#password').fill(password!)

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    await expect(page).toHaveURL(/\/registrar\/academic-structure$/)

    // Refresh the browser
    await page.reload()

    // Verify that the user remains authenticated
    await expect(page).toHaveURL(/\/registrar\/academic-structure$/)

    // Verify that the authentication data still exists
    const authData = await page.evaluate(() => ({
        accessToken: sessionStorage.getItem('accessToken'),
        refreshToken: sessionStorage.getItem('refreshToken'),
        user: JSON.parse(sessionStorage.getItem('user') || 'null')
    }))

    expect(authData.accessToken).toBeTruthy()
    expect(authData.refreshToken).toBeTruthy()
    expect(authData.user.email).toBe('registrar@apc.edu.ph')
    expect(authData.user.role).toBe('REGISTRAR')
  })

})