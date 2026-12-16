import { Avatar } from '../../atoms/Avatar'

export function UserBadge({ username, avatarUrl }: { username: string; avatarUrl?: string | null }) {
  return (
    <span className="flex items-center gap-2 text-sm font-semibold text-subtle">
      <Avatar src={avatarUrl} />
      @{username}
    </span>
  )
}
