import { useState } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import GreetingSplash from './components/GreetingSplash'
import { FitnessProvider } from './context/FitnessContext'
import { NutritionProvider } from './context/NutritionContext'
import { ProfileProvider } from './context/ProfileContext'
import Home from './pages/Home'
import WorkoutsHub from './pages/WorkoutsHub'
import Meals from './pages/Meals'
import Planner from './pages/Planner'
import Profile from './pages/Profile'

function App() {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <ProfileProvider>
      <FitnessProvider>
        <NutritionProvider>
          {showSplash && <GreetingSplash onDone={() => setShowSplash(false)} />}
          <HashRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="workouts" element={<WorkoutsHub />} />
                <Route path="meals" element={<Meals />} />
                <Route path="plan" element={<Planner />} />
                <Route path="profile" element={<Profile />} />
              </Route>
            </Routes>
          </HashRouter>
        </NutritionProvider>
      </FitnessProvider>
    </ProfileProvider>
  )
}

export default App
