import { useAuth } from '../../../contexts/useAuth'
import { Button } from '../../atoms/Button'
import { Heading } from '../../atoms/Heading'
import { Text } from '../../atoms/Text'

export function HomePage() {
  const { user, logout } = useAuth()
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 p-8">
      <Heading>Olá, {user?.name}!</Heading>
      <Text variant="muted">{user?.email}</Text>
      <Button onClick={logout}>Sair</Button>
    </main>
  )
}
