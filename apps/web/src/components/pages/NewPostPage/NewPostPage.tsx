import { useState } from 'react'
import { useNavigate } from 'react-router'
import { createPost, getApiErrorMessage, type NewPostInput } from '../../../services/api'
import { PostForm } from '../../organisms/PostForm'

const ERRORS = {
  400: 'Verifique os campos e a imagem (PNG, JPEG ou WebP, até 2 MB).',
  401: 'Sua sessão expirou. Faça login novamente.',
}

export function NewPostPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string>()

  async function handleSubmit(input: NewPostInput) {
    setError(undefined)
    try {
      const post = await createPost(input)
      navigate(`/posts/${post.id}`)
    } catch (err) {
      setError(getApiErrorMessage(err, ERRORS))
    }
  }

  return <PostForm onSubmit={handleSubmit} onDiscard={() => navigate('/')} error={error} />
}
