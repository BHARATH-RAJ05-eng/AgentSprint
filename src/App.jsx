// App.jsx — Root view router
import './index.css';
import { SprintProvider, useSprint } from './context/SprintContext';
import SetupScreen from './components/setup/SetupScreen';
import Dashboard from './components/dashboard/Dashboard';

function AppInner() {
  const { view } = useSprint();
  return view === 'sprint' ? <Dashboard /> : <SetupScreen />;
}

export default function App() {
  return (
    <SprintProvider>
      <AppInner />
    </SprintProvider>
  );
}
