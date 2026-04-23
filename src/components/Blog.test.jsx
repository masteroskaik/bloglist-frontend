import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'
import { expect, test, vi } from 'vitest'

test('renders title and author, but not URL or likes by default', () => {
  const blog = {
    title: 'Testing React components is fun',
    author: 'Bernardin',
    url: 'https://fullstackopen.com',
    likes: 10,
    user: {
      name: 'Bernardin Livanirina'
    }
  }

  render(<Blog blog={blog} />)

  expect(screen.getByText(/Testing React components is fun/)).toBeDefined()
  expect(screen.getByText(/Bernardin/)).toBeDefined()

  const url = screen.queryByText('https://fullstackopen.com')
  expect(url).toBeNull()

  const likes = screen.queryByText('likes 10')
  expect(likes).toBeNull()
})

test('clicking the view button displays URL and likes', async () => {
  const blog = {
    title: 'Testing button clicks',
    author: 'Bernardin',
    url: 'https://fullstackopen.com',
    likes: 10,
    user: {
      name: 'Bernardin Livanirina'
    }
  }

  render(<Blog blog={blog} />)

  const user = userEvent.setup()
  const button = screen.getByText('view')
  await user.click(button)

  expect(screen.getByText('https://fullstackopen.com')).toBeDefined()
  expect(screen.getByText(/likes 10/)).toBeDefined()
})

test('if the like button is clicked twice, the event handler is called twice', async () => {
  const blog = {
    title: 'Testing like button clicks',
    author: 'Bernardin',
    url: 'https://fullstackopen.com',
    likes: 10,
    user: {
      name: 'Bernardin Livanirina'
    }
  }

  const mockHandler = vi.fn()

  render(
    <Blog blog={blog} updateLikes={mockHandler} />
  )

  const user = userEvent.setup()
  
  const viewButton = screen.getByText('view')
  await user.click(viewButton)

  const likeButton = screen.getByText('like')
  await user.click(likeButton)
  await user.click(likeButton)

  expect(mockHandler.mock.calls).toHaveLength(2)
})