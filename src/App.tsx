import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { FitnessProvider } from './context/FitnessContext'
import Dashboard from './pages/Dashboard'
import Exercises from './pages/Exercises'
import History from './pages/History'
import LogWorkout from './pages/LogWorkout'
import Progress from './pages/Progress'

function App() {
  return (
    <FitnessProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="log" element={<LogWorkout />} />
            <Route path="history" element={<History />} />
            <Route path="progress" element={<Progress />} />
            <Route path="exercises" element={<Exercises />} />
          </Route>
        </Routes>
      </HashRouter>
    </FitnessProvider>
  )
}

export default App
