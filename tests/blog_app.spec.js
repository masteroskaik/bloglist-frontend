import { test, expect } from '@playwright/test'

const BASE = 'http://localhost:3001'

const resetDB = async (request) => {
  await request.post(`${BASE}/api/testing/reset`)
  await request.post(`${BASE}/api/users`, {
    data: { username: 'mliva', password: 'password123', name: 'Bernardin Livanirina' }
  })
}

const loginViaAPI = async (request) => {
  const res = await request.post(`${BASE}/api/login`, {
    data: { username: 'mliva', password: 'password123' }
  })
  const { token } = await res.json()
  return token
}

const loginViaUI = async (page) => {
  await page.locator('input[type="text"]').first().fill('mliva')
  await page.locator('input[type="password"]').fill('password123')
  await page.getByRole('button', { name: 'login' }).click()
  await expect(page.getByText('Bernardin Livanirina logged in')).toBeVisible()
}

test.describe('Blog app', () => {
 
  test.beforeEach(async ({ page, request }) => {
    await resetDB(request)
    await page.goto('http://localhost:5173')
  })

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginViaUI(page)
    })

    test('fails with wrong credentials', async ({ page }) => {
      await page.locator('input[type="text"]').first().fill('mliva')
      await page.locator('input[type="password"]').fill('wrong')
      await page.getByRole('button', { name: 'login' }).click()

      const errorDiv = page.locator('.error')
      await expect(errorDiv).toBeVisible()
      await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')
    })
  })

  test.describe('When logged in', () => {
    
    test.beforeEach(async ({ page }) => {
      await loginViaUI(page)
    })

    test('a new blog can be created', async ({ page }) => {
      await page.getByRole('button', { name: 'new blog' }).click()
      await page.getByPlaceholder('write title here').fill('Playwright Test')
      await page.getByPlaceholder('write author here').fill('Bernardin')
      await page.getByPlaceholder('write url here').fill('http://test.com')
      await page.getByRole('button', { name: 'create' }).click()

      await expect(
        page.locator('.blog').filter({ hasText: 'Playwright Test' }).first()
      ).toBeVisible()
    })

    test('a blog can be liked', async ({ page, request }) => {
      
      const token = await loginViaAPI(request)
      await request.post(`${BASE}/api/blogs`, {
        data: { title: 'Blog to like', author: 'Bernardin', url: 'http://test.com', likes: 0 },
        headers: { Authorization: `Bearer ${token}` }
      })

      await page.reload()
      await expect(page.getByText('Bernardin Livanirina logged in')).toBeVisible()

      const blog = page.locator('.blog').filter({ hasText: 'Blog to like' }).first()
      await expect(blog).toBeVisible()
      await blog.getByRole('button', { name: 'view' }).click()

      const likesText = blog.locator('.blog-details p').filter({ hasText: 'likes' })
      await expect(likesText).toContainText('likes 0')

      await blog.locator('.like-button').click()
      await expect(likesText).toContainText('likes 1')
    })

    test('the user who created a blog can delete it', async ({ page, request }) => {
      const token = await loginViaAPI(request)
      await request.post(`${BASE}/api/blogs`, {
        data: { title: 'Blog to delete', author: 'Bernardin', url: 'http://test.com' },
        headers: { Authorization: `Bearer ${token}` }
      })

      await page.reload()
      await expect(page.getByText('Bernardin Livanirina logged in')).toBeVisible()

      const blog = page.locator('.blog').filter({ hasText: 'Blog to delete' }).first()
      await expect(blog).toBeVisible()
      await blog.getByRole('button', { name: 'view' }).click()

      page.on('dialog', dialog => dialog.accept())
      await blog.getByRole('button', { name: 'remove' }).click()

      await expect(
        page.locator('.blog').filter({ hasText: 'Blog to delete' })
      ).toHaveCount(0)
    })

    test('blogs are ordered by likes, most likes first', async ({ page, request }) => {
      const token = await loginViaAPI(request)

      await request.post(`${BASE}/api/blogs`, {
        data: { title: 'Blog with 1 like', author: 'Author', url: 'http://test.com', likes: 1 },
        headers: { Authorization: `Bearer ${token}` }
      })
      await request.post(`${BASE}/api/blogs`, {
        data: { title: 'Blog with 3 likes', author: 'Author', url: 'http://test.com', likes: 3 },
        headers: { Authorization: `Bearer ${token}` }
      })
      await request.post(`${BASE}/api/blogs`, {
        data: { title: 'Blog with 2 likes', author: 'Author', url: 'http://test.com', likes: 2 },
        headers: { Authorization: `Bearer ${token}` }
      })

      await page.reload()
      await expect(page.getByText('Bernardin Livanirina logged in')).toBeVisible()

      const blogs = page.locator('.blog')
      await expect(blogs).toHaveCount(3)

      await expect(blogs.first()).toContainText('Blog with 3 likes')
      await expect(blogs.nth(1)).toContainText('Blog with 2 likes')
      await expect(blogs.nth(2)).toContainText('Blog with 1 like')
    })
  })
})