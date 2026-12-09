import { test, expect } from '@playwright/test'
import { env } from 'node:process'

test.describe('Authentication - Protected Routes', () => {

  test('should redirect unauthenticated users to login', async ({ page }) => {
    await page.goto('/registrar/academic-structure')

    await expect(page).toHaveURL(/\/login$/)

    await expect(
      page.getByRole('heading', { name: 'RAMSCHED' })
    ).toBeVisible()
  })

  test('should redirect Registrar away from pages restricted to other roles', async ({ page }) => {
    const password = env.RAMSCHED_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_TEST_PASSWORD before running this test').toBeTruthy()

    // Log in as Registrar
    await page.goto('/login')

    await page.locator('#email').fill('registrar@apc.edu.ph')
    await page.locator('#password').fill(password!)

    await page.getByRole('button', {
      name: 'Sign in',
      exact: true
    }).click()

    await expect(page).toHaveURL(/\/registrar\/academic-structure$/)

    // Attempt to access the Executive Director dashboard
    await page.goto('/executive-director/schedules')

    // Registrar should be redirected to their own dashboard
    await expect(page).toHaveURL(/\/registrar\/academic-structure$/)

    // Attempt to access the Shared Faculty dashboard
    await page.goto('/shared-faculty/schedules')

    // Registrar should still be redirected to their own dashboard
    await expect(page).toHaveURL(/\/registrar\/academic-structure$/)
  })


  test('should prevent access to protected pages after logging out', async ({ page }) => {
    const password = env.RAMSCHED_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_TEST_PASSWORD before running this test').toBeTruthy()

    // Log in as Registrar
    await page.goto('/login')
    await page.locator('#email').fill('registrar@apc.edu.ph')
    await page.locator('#password').fill(password!)

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    await expect(page).toHaveURL(/\/registrar\/academic-structure$/)

    // Log out
    await page.getByRole('button', { name: 'Registrar' }).click()
    await page.getByText('Log out', { exact: true }).click()

    await expect(page).toHaveURL(/\/login$/)

    // Attempt to access the protected page directly
    await page.goto('/registrar/academic-structure')

    // Verify that the user is redirected to login
    await expect(page).toHaveURL(/\/login$/)
  })


  test('should prevent Executive Director from accessing pages restricted to other roles', async ({ page }) => {
    const password = env.RAMSCHED_ED_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_ED_TEST_PASSWORD before running this test').toBeTruthy()

    // Log in as Executive Director
    await page.goto('/login')
    await page.locator('#email').fill('soar@apc.edu.ph')
    await page.locator('#password').fill(password!)

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    await expect(page).toHaveURL(/\/executive-director\/schedules$/)

    // Attempt to access Registrar page
    await page.goto('/registrar/academic-structure')
    await expect(page).toHaveURL(/\/executive-director\/schedules$/)

    // Attempt to access Shared Faculty page
    await page.goto('/shared-faculty/schedules')
    await expect(page).toHaveURL(/\/executive-director\/schedules$/)
 })


  test('should prevent Shared Faculty from accessing pages restricted to other roles', async ({ page }) => {
    const password = env.RAMSCHED_SF_TEST_PASSWORD

    expect(password, 'Set RAMSCHED_SF_TEST_PASSWORD before running this test').toBeTruthy()

    // Log in as Shared Faculty
    await page.goto('/login')
    await page.locator('#email').fill('sharedfaculty@apc.edu.ph')
    await page.locator('#password').fill(password!)

    await page.getByRole('button', {
        name: 'Sign in',
        exact: true
    }).click()

    await expect(page).toHaveURL(/\/shared-faculty\/schedules$/)

    // Attempt to access Registrar page
    await page.goto('/registrar/academic-structure')
    await expect(page).toHaveURL(/\/shared-faculty\/schedules$/)

    // Attempt to access Executive Director page
    await page.goto('/executive-director/schedules')
    await expect(page).toHaveURL(/\/shared-faculty\/schedules$/)
  })

})