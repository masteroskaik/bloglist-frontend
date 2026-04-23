import { useState } from 'react'

const BlogForm = ({ createBlog }) => {
  const [newTitle, setNewTitle] = useState('')
  const [newAuthor, setNewAuthor] = useState('')
  const [newUrl, setNewUrl] = useState('')

  const addBlog = (event) => {
    event.preventDefault()
    createBlog({ title: newTitle, author: newAuthor, url: newUrl })
    setNewTitle('')
    setNewAuthor('')
    setNewUrl('')
  }

  return (
    <form onSubmit={addBlog}>
      <div>title: <input placeholder="write title here" id="title" value={newTitle} onChange={({ target }) => setNewTitle(target.value)} /></div>
      <div>author: <input placeholder="write author here" id="author" value={newAuthor} onChange={({ target }) => setNewAuthor(target.value)} /></div>
      <div>url: <input placeholder="write url here" id="url" value={newUrl} onChange={({ target }) => setNewUrl(target.value)} /></div>
      <button id="create-button" type="submit">create</button>
    </form>
  )
}

export default BlogForm