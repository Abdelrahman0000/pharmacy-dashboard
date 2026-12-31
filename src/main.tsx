import React from 'react'
import ReactDOM from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import App from './app/App'
import {ErrorBoundary} from './app/ErrorBoundary'
import {AuthProvider} from './features/auth/AuthProvider'
import {DirectionProvider} from './app/DirectionProvider'
import './styles/global.css'
const rootElement=document.getElementById('root')
if(!rootElement)throw new Error('Application root element was not found')
const queryClient=new QueryClient({defaultOptions:{queries:{refetchOnWindowFocus:false}}})
ReactDOM.createRoot(rootElement).render(<React.StrictMode><ErrorBoundary><QueryClientProvider client={queryClient}><BrowserRouter><DirectionProvider><AuthProvider><App/></AuthProvider></DirectionProvider></BrowserRouter></QueryClientProvider></ErrorBoundary></React.StrictMode>)
