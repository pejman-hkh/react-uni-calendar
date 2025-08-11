import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ReactUniCalendar from './ReactUniCalendar'
import './ReactUniCalendar.css'
createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <ReactUniCalendar />
    </StrictMode>,
)
