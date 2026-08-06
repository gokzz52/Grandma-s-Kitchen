import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar     from './components/Navbar'
import Home       from './pages/Home'
import Interview  from './pages/Interview'
import RecipeView from './pages/RecipeView'
import ScentLab   from './pages/ScentLab'
import MyKitchen  from './pages/MyKitchen'

/* Pages that render their own full-screen layout (no shared navbar) */
const FULL_SCREEN_ROUTES = ['/interview']

export default function App() {
  const { pathname } = useLocation()
  const isFullScreen = FULL_SCREEN_ROUTES.some(r => pathname.startsWith(r))

  return (
    <div className="min-h-screen flex flex-col">
      {!isFullScreen && <Navbar />}

      <main className={isFullScreen ? '' : 'flex-1'}>
        <Routes>
          <Route path="/"                  element={<Home />}       />
          <Route path="/interview"         element={<Interview />}  />
          <Route path="/recipe/:recipeId"  element={<RecipeView />} />
          <Route path="/scent/:scentId"    element={<ScentLab />}   />
          <Route path="/kitchen"           element={<MyKitchen />}  />
          {/* 404 */}
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center min-h-[60vh]
                            text-center space-y-4 px-4">
              <span className="text-6xl">🍽️</span>
              <h1 className="text-3xl font-serif text-smoke">Page not found</h1>
              <p className="text-smoke/60 text-sm">This dish isn't on the menu.</p>
              <a href="/" className="btn-primary">Go home</a>
            </div>
          } />
        </Routes>
      </main>
    </div>
  )
}
