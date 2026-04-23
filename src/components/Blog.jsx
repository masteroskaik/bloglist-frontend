import { useState } from 'react'

const Blog = ({ blog, updateLikes, deleteBlog, user }) => {
  const [visible, setVisible] = useState(false)

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5
  }

  return (
    <div style={blogStyle} className="blog">
      <div className="blog-title-author">
        {blog.title} {blog.author}
        <button onClick={() => setVisible(!visible)}>
          {visible ? 'hide' : 'view'}
        </button>
      </div>
      {visible && (
        <div className="blog-details">
          <p>{blog.url}</p>
          <p>
            likes {blog.likes}
            <button className="like-button" onClick={() => updateLikes(blog)}>like</button>
          </p>
          <p>{blog.user.name}</p>
          {user && blog.user.username === user.username && (
            <button onClick={() => deleteBlog(blog)}>remove</button>
          )}
        </div>
      )}
    </div>
  )
}

export default Blog