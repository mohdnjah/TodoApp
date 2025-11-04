import './App.css';
import { TaskProvider } from './context/TaskContext';
import TaskList from './components/TaskList';

function App() {
  return (
    <TaskProvider>
      <div className="min-h-screen bg-gray-100">
        <TaskList />
      </div>
    </TaskProvider>
  );
}

export default App;
