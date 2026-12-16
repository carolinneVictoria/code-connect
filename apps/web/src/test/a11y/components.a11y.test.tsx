import { Button } from '../../components/atoms/Button'
import { Checkbox } from '../../components/atoms/Checkbox'
import { Divider } from '../../components/atoms/Divider'
import { Link } from '../../components/atoms/Link'
import { Logo } from '../../components/atoms/Logo'
import { FooterCta } from '../../components/molecules/FooterCta'
import { FormField } from '../../components/molecules/FormField'
import { RememberMeRow } from '../../components/molecules/RememberMeRow'
import { SocialLoginButton } from '../../components/molecules/SocialLoginButton'
import { AuthBanner } from '../../components/organisms/AuthBanner'
import { LoginForm } from '../../components/organisms/LoginForm'
import { SignUpForm } from '../../components/organisms/SignUpForm'
import { SocialLogin } from '../../components/organisms/SocialLogin'
import { AuthLayout } from '../../components/templates/AuthLayout'
import { Avatar } from '../../components/atoms/Avatar'
import { CodeBlock } from '../../components/atoms/CodeBlock'
import { Tag } from '../../components/atoms/Tag'
import { Textarea } from '../../components/atoms/Textarea'
import { ThumbnailPlaceholder } from '../../components/atoms/ThumbnailPlaceholder'
import { CommentForm } from '../../components/molecules/CommentForm'
import { ImageUpload } from '../../components/molecules/ImageUpload'
import { NavItem } from '../../components/molecules/NavItem'
import { PostStat } from '../../components/molecules/PostStat'
import { PostThumbnail } from '../../components/molecules/PostThumbnail'
import { SearchBox } from '../../components/molecules/SearchBox'
import { TagInput } from '../../components/molecules/TagInput'
import { UserBadge } from '../../components/molecules/UserBadge'
import { FeedFilters } from '../../components/organisms/FeedFilters'
import { FeedTabs } from '../../components/organisms/FeedTabs'
import { PostActions } from '../../components/organisms/PostActions'
import { PostCard } from '../../components/organisms/PostCard'
import { PostForm } from '../../components/organisms/PostForm'
import { PostGrid } from '../../components/organisms/PostGrid'
import { SideMenu } from '../../components/organisms/SideMenu'
import { renderWithRouter } from '../renderWithRouter'
import { axe } from '../axe'

const noop = () => {}

const post = {
  id: 'p1',
  title: 'React do zero ao herói',
  body: 'Um passo a passo de componentes e hooks.',
  tags: ['react', 'front-end'],
  thumbnailUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  author: { id: 'u1', username: 'julio', name: 'Júlio Andrade' },
  likesCount: 12,
  commentsCount: 3,
  likedByMe: false,
}

const cases: [string, () => React.ReactElement][] = [
  ['Button', () => <Button>Entrar</Button>],
  ['Checkbox', () => <Checkbox label="Lembrar-me" />],
  ['Divider', () => <Divider label="ou entre com outras contas" />],
  ['Link', () => <Link to="/login">Faça seu login!</Link>],
  ['Logo', () => <Logo />],
  ['FormField', () => <FormField label="Nome" placeholder="Nome completo" />],
  ['RememberMeRow', () => <RememberMeRow />],
  ['SocialLoginButton', () => <SocialLoginButton label="Github" iconSrc="/github.svg" onClick={noop} />],
  ['FooterCta', () => <FooterCta text="Já tem conta?" linkLabel="Faça seu login!" to="/login" />],
  ['AuthBanner', () => <AuthBanner src="/signUpPageBanner.png" alt="Pessoa programando" />],
  ['LoginForm', () => <LoginForm onSubmit={noop} />],
  ['SignUpForm', () => <SignUpForm onSubmit={noop} />],
  ['SocialLogin', () => <SocialLogin onSelect={noop} />],
  ['Tag', () => <Tag>react</Tag>],
  ['Tag removível', () => <Tag active onRemove={noop}>front-end</Tag>],
  ['Avatar', () => <Avatar />],
  ['Textarea', () => <Textarea aria-label="Descrição" />],
  ['CodeBlock', () => <CodeBlock code="const a = 1" />],
  ['ThumbnailPlaceholder', () => <ThumbnailPlaceholder />],
  ['SearchBox', () => <SearchBox value="" onChange={noop} />],
  ['PostStat', () => <PostStat icon="code" label="Curtir" count={12} onClick={noop} />],
  ['UserBadge', () => <UserBadge username="julio" />],
  ['NavItem', () => <NavItem icon="feed" label="Feed" to="/" active />],
  ['PostThumbnail', () => <PostThumbnail src={null} />],
  ['TagInput', () => <TagInput value={['react']} onChange={noop} />],
  ['ImageUpload', () => <ImageUpload file={null} onChange={noop} />],
  ['CommentForm', () => <CommentForm onSubmit={async () => {}} />],
  ['FeedFilters', () => <FeedFilters query="" onQueryChange={noop} selectedTags={['css']} suggestedTags={['react']} onToggleTag={noop} onClear={noop} />],
  ['FeedTabs', () => <FeedTabs value="recent" onChange={noop} />],
  ['PostActions', () => <PostActions post={post} />],
  ['PostCard (feed)', () => <PostCard post={post} />],
  ['PostCard (detalhes)', () => <PostCard post={{ ...post, code: null }} variant="detail" />],
  ['PostGrid', () => <PostGrid posts={[post]} loading={false} error={false} hasMore onLoadMore={noop} />],
  ['PostForm', () => <PostForm onSubmit={noop} onDiscard={noop} />],
  ['SideMenu', () => <SideMenu />],
  [
    'AuthLayout',
    () => (
      <AuthLayout banner={<AuthBanner src="/signUpPageBanner.png" alt="Pessoa programando" />} title="Título" subtitle="Subtítulo">
        <p>conteúdo</p>
      </AuthLayout>
    ),
  ],
]

describe('a11y (WCAG 2.x AA) — componentes', () => {
  it.each(cases)('%s não tem violações', async (_name, ui) => {
    const { container } = renderWithRouter(ui())
    expect(await axe(container)).toHaveNoViolations()
  })
})
