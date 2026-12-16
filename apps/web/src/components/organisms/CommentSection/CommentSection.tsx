import { useState } from 'react'
import { Link as RouterLink, useLocation } from 'react-router'
import { useAuth } from '../../../contexts/useAuth'
import { useComments } from '../../../hooks/useComments'
import { createComment, getApiErrorMessage, type Comment, type CommentThread } from '../../../services/api'
import { loginState } from '../../../utils/redirect'
import { Alert } from '../../atoms/Alert'
import { Avatar } from '../../atoms/Avatar'
import { CommentForm } from '../../molecules/CommentForm'

type CommentSectionProps = {
  postId: string
  /** Avisa a página quando um comentário é criado (para atualizar o contador do post). */
  onCommentCreated?: () => void
}

const ERRORS = {
  401: 'Sua sessão expirou. Faça login novamente.',
  404: 'Este post ou comentário não existe mais.',
  422: 'Não é possível responder a uma resposta.',
}

export function CommentSection({ postId, onCommentCreated }: CommentSectionProps) {
  const { user } = useAuth()
  const location = useLocation()
  const { threads, loading, error, reload } = useComments(postId)
  const [replyTo, setReplyTo] = useState<{ rootId: string; username?: string } | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [submitError, setSubmitError] = useState<string>()

  async function submit(body: string, parentId?: string) {
    setSubmitError(undefined)
    try {
      await createComment(postId, body, parentId)
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, ERRORS))
      throw err
    }
    if (parentId) setExpanded((prev) => new Set(prev).add(parentId))
    setReplyTo(null)
    reload()
    onCommentCreated?.()
  }

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return (
    <section id="comentarios" aria-labelledby="comentarios-titulo" className="rounded-lg bg-panel px-4 py-8 text-on-panel">
      <div className="flex flex-col gap-6">
        <h2 id="comentarios-titulo" className="text-2xl font-semibold">
          Comentários
        </h2>

        {user ? (
          <CommentForm onSubmit={(body) => submit(body)} error={replyTo ? undefined : submitError} />
        ) : (
          <p className="text-sm">
            <RouterLink
              to="/login"
              state={loginState(`${location.pathname}${location.search}`)}
              className="font-semibold underline"
            >
              Entre
            </RouterLink>{' '}
            para comentar e responder.
          </p>
        )}

        {loading && <p role="status" className="text-sm">Carregando comentários...</p>}
        {error && <Alert>Não foi possível carregar os comentários.</Alert>}
        {!loading && !error && threads.length === 0 && <p className="text-sm">Ainda não há comentários.</p>}

        <ul className="flex flex-col gap-4">
          {threads.map((thread) => (
            <li key={thread.id} className="border-t border-on-panel pt-4 first:border-t-0 first:pt-0">
              <Thread
                thread={thread}
                canReply={!!user}
                open={expanded.has(thread.id)}
                onToggle={() => toggle(thread.id)}
                onReply={(username) => {
                  setSubmitError(undefined)
                  setReplyTo({ rootId: thread.id, username })
                }}
                replying={replyTo?.rootId === thread.id ? replyTo : null}
                onSubmitReply={(body) => submit(body, thread.id)}
                onCancelReply={() => setReplyTo(null)}
                error={replyTo?.rootId === thread.id ? submitError : undefined}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

type ThreadProps = {
  thread: CommentThread
  canReply: boolean
  open: boolean
  onToggle: () => void
  onReply: (username?: string) => void
  replying: { rootId: string; username?: string } | null
  onSubmitReply: (body: string) => Promise<void>
  onCancelReply: () => void
  error?: string
}

function Thread({ thread, canReply, open, onToggle, onReply, replying, onSubmitReply, onCancelReply, error }: ThreadProps) {
  const count = thread.replies.length
  return (
    <div className="flex flex-col gap-2">
      <CommentRow comment={thread} />
      {canReply && <ReplyButton onClick={() => onReply()} label={`Responder a @${thread.author.username}`} />}
      {count > 0 && (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex cursor-pointer items-center gap-2 text-xs"
        >
          <span aria-hidden="true" className="h-px w-8 bg-on-panel" />
          {open ? 'Ocultar respostas' : `Ver respostas (${count})`}
        </button>
      )}
      {open && count > 0 && (
        <ul className="flex flex-col gap-3 pl-10">
          {thread.replies.map((reply: Comment) => (
            <li key={reply.id} className="flex flex-col gap-1">
              <CommentRow comment={reply} />
              {canReply && (
                <ReplyButton
                  onClick={() => onReply(reply.author.username)}
                  label={`Responder a @${reply.author.username}`}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      {replying && (
        <div className="pl-10">
          <CommentForm
            autoFocus
            label="Escreva uma resposta"
            submitLabel="Responder"
            initialValue={replying.username ? `@${replying.username} ` : ''}
            onSubmit={onSubmitReply}
            onCancel={onCancelReply}
            error={error}
          />
        </div>
      )}
    </div>
  )
}

function CommentRow({ comment }: { comment: Comment }) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <Avatar />
      <p className="min-w-0 break-words pt-1">
        <span className="font-semibold">@{comment.author.username}</span> {comment.body}
      </p>
    </div>
  )
}

function ReplyButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="cursor-pointer self-start text-sm font-semibold">
      Responder
    </button>
  )
}
