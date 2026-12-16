import { BrowserRouter, Route, Routes } from 'react-router'
import { FeedPage } from './components/pages/FeedPage'
import { LoginPage } from './components/pages/LoginPage'
import { NewPostPage } from './components/pages/NewPostPage'
import { NotFoundPage } from './components/pages/NotFoundPage'
import { PostDetailPage } from './components/pages/PostDetailPage'
import { SignUpPage } from './components/pages/SignUpPage'
import { AppLayout } from './components/templates/AppLayout'
import { ProtectedRoute } from './components/templates/ProtectedRoute'
import { PublicOnlyRoute } from './components/templates/PublicOnlyRoute'
import { AuthProvider } from './contexts/AuthProvider'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<FeedPage />} />
            <Route path="/posts/:id" element={<PostDetailPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/publicar" element={<NewPostPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/cadastro" element={<SignUpPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
