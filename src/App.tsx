import { AppShell } from './components/layout/AppShell'
import { DataProvider } from './contexts/DataContext'
import { NavigationProvider } from './contexts/NavigationContext'
import { PreferencesProvider } from './contexts/PreferencesContext'
import { ToastProvider } from './contexts/ToastContext'
import { UIProvider } from './contexts/UIContext'

export function App() {
  return (
    <PreferencesProvider>
      <ToastProvider>
        <DataProvider>
          <UIProvider>
            <NavigationProvider>
              <AppShell />
            </NavigationProvider>
          </UIProvider>
        </DataProvider>
      </ToastProvider>
    </PreferencesProvider>
  )
}
