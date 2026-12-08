import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import "./styles/main_style.css"

import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import App from './App.tsx'
import { Home } from './routes/Home.tsx'
import { Login } from './routes/Login.tsx'
import { Notas } from './routes/Notas.tsx'
import { SignIn } from './routes/Signin.tsx'
import { UserPage } from './routes/UserPage.tsx'
import { AuthProvider } from './routes/components/AuthProviderComponent.tsx'
import { PersonalPage } from './routes/PersonalPage.tsx'
import { PostComments } from './routes/PostComments.tsx'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element: <Home />
      },
      {
        path: "/login",
        element: <Login />
      },
      {
        path: "/cadastro",
        element: <SignIn />
      },
      {
        path: "/notas",
        element: <Notas />
      },
      {
        path: "/user/:username",
        element: <UserPage />
      },
      {
        path: "/me",
        element: <PersonalPage />
      },
      {
        path: "/notas/:id/commentarios",
        element: <PostComments />
      }
    ]
  }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router}/>
    </AuthProvider>
  </StrictMode>,
)
