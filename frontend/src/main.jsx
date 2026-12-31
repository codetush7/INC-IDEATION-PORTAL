import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource/montserrat/600.css'
import '@fontsource/montserrat/700.css'
import '@fontsource/cabin/400.css'
import '@fontsource/cabin/600.css'
import './styles/global.css'

createRoot(document.getElementById('root')).render(<App />)
