import { Heading } from '../../atoms/Heading'
import { Link } from '../../atoms/Link'
import { Text } from '../../atoms/Text'

/** Perfil e Sobre nós ainda não existem; qualquer rota desconhecida cai aqui. */
export function NotFoundPage() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Heading size="md">Página não encontrada</Heading>
      <Text variant="muted">Esta página não existe ou ainda está em construção.</Text>
      <Link to="/" variant="primary">Voltar ao feed</Link>
    </div>
  )
}
