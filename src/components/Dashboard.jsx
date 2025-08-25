import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';
import TaskForm from './TaskForm';
import CalendarView from './CalendarView';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [sortBy, setSortBy] = useState('deadline');
  const [showCalendar, setShowCalendar] = useState(false);
  const [reminders, setReminders] = useState([]);

  const navigateToProfile = () => {
    navigate('/profile');
  };

  useEffect(() => {
    fetchTasks();
    fetchReminders();
    const interval = setInterval(fetchReminders, 60000); // Check reminders every minute
    return () => clearInterval(interval);
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/tasks', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setTasks(data);
      setFilteredTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchReminders = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/reminders/upcoming?hours=24', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setReminders(data);
    } catch (error) {
      console.error('Error fetching reminders:', error);
    }
  };

  const handleTaskCreated = (newTask) => {
    setTasks([...tasks, newTask]);
    setShowTaskForm(false);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks(tasks.map(task => task.id === updatedTask.id ? updatedTask : task));
    setEditingTask(null);
    setShowTaskForm(false);
  };

  const handleTaskDeleted = async (taskId) => {
    try {
      await fetch(`http://localhost:8080/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setTasks(tasks.filter(task => task.id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleTaskStatusChange = async (taskId, completed) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      const response = await fetch(`http://localhost:8080/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ ...task, completed })
      });
      const updatedTask = await response.json();
      setTasks(tasks.map(task => task.id === taskId ? updatedTask : task));
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const exportTasks = () => {
    const csvContent = [
      ['Title', 'Description', 'Deadline', 'Priority', 'Status'],
      ...tasks.map(task => [
        task.title,
        task.description,
        task.deadline,
        task.priority,
        task.completed ? 'Completed' : 'Pending'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tasks.csv';
    a.click();
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'HIGH': return '🔴';
      case 'MEDIUM': return '🟡';
      case 'LOW': return '🟢';
      default: return '⚪';
    }
  };

  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const overdue = tasks.filter(task => 
      !task.completed && task.deadline && new Date(task.deadline) < new Date()
    ).length;

    return { total, completed, pending, overdue };
  };

  const stats = getTaskStats();

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Task Dashboard</h1>
            <p className="subtitle">Manage your tasks efficiently</p>
          </div>
          <div className="header-actions">
            <button 
              onClick={() => setShowCalendar(!showCalendar)} 
              className="btn btn-secondary"
            >
              <span className="btn-icon">📅</span>
              {showCalendar ? 'List View' : 'Calendar View'}
            </button>
            <button onClick={exportTasks} className="btn btn-secondary">
              <span className="btn-icon">📊</span>
              Export
            </button>
            <button onClick={navigateToProfile} className="btn btn-secondary">
              <span className="btn-icon">👤</span>
              Profile
            </button>
            <button onClick={() => logout(navigate)} className="btn btn-logout">
              <span className="btn-icon">🚪</span>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card stat-total">
            <div className="stat-icon">📋</div>
            <div className="stat-info">
              <h3>{stats.total}</h3>
              <p>Total Tasks</p>
            </div>
          </div>
          <div className="stat-card stat-completed">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <h3>{stats.completed}</h3>
              <p>Completed</p>
            </div>
          </div>
          <div className="stat-card stat-pending">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <h3>{stats.pending}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-card stat-overdue">
            <div className="stat-icon">🚨</div>
            <div className="stat-info">
              <h3>{stats.overdue}</h3>
              <p>Overdue</p>
            </div>
          </div>
        </div>

        {/* Reminders */}
        {reminders.length > 0 && (
          <div className="reminders-section">
            <div className="section-header">
              <h2>🔔 Upcoming Reminders</h2>
            </div>
            <div className="reminders-list">
              {reminders.map(reminder => (
                <div key={reminder.id} className="reminder-item">
                  <div className="reminder-content">
                    <strong className="reminder-title">{reminder.task.title}</strong>
                    <span className="reminder-time">
                      {new Date(reminder.reminderTime).toLocaleString()}
                    </span>
                  </div>
                  <div className="reminder-indicator"></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Controls Section */}
        <div className="controls-section">
          <div className="search-container">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          <div className="filter-controls">
            <div className="filter-group">
              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            <div className="filter-group">
              <select 
                value={filterPriority} 
                onChange={(e) => setFilterPriority(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Priorities</option>
                <option value="HIGH">High Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="LOW">Low Priority</option>
              </select>
            </div>

            <div className="filter-group">
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="deadline">Sort by Deadline</option>
                <option value="priority">Sort by Priority</option>
                <option value="title">Sort by Title</option>
              </select>
            </div>

            <button 
              onClick={() => setShowTaskForm(true)} 
              className="btn btn-primary create-task-btn"
            >
              <span className="btn-icon">➕</span>
              New Task
            </button>
          </div>
        </div>

        {/* Calendar View */}
        {showCalendar && (
          <div className="calendar-section">
            <div className="section-header">
              <h2>Calendar View</h2>
            </div>
            <CalendarView 
              tasks={tasks}
              onDateSelect={(date) => {
                console.log('Selected date:', date);
                // You can implement date-specific actions here
              }}
              onTaskClick={(task) => {
                setEditingTask(task);
                setShowTaskForm(true);
              }}
            />
          </div>
        )}

        {/* Tasks Section - Only show when calendar is not visible */}
        {!showCalendar && (
          <div className="tasks-section">
            <div className="section-header">
              <h2>Your Tasks ({filteredTasks.length})</h2>
            </div>

            <div className="tasks-grid">
              {filteredTasks.map(task => (
                <div key={task.id} className={`task-card ${task.completed ? 'task-completed' : ''}`}>
                  <div className="task-header">
                    <div className="task-title-section">
                      <div className="task-priority">
                        {getPriorityIcon(task.priority)}
                      </div>
                      <h3 className="task-title">{task.title}</h3>
                    </div>
                    <div className="task-actions">
                      <button
                        onClick={() => handleTaskStatusChange(task.id, !task.completed)}
                        className={`action-btn ${task.completed ? 'btn-pending' : 'btn-complete'}`}
                        title={task.completed ? 'Mark as Pending' : 'Mark as Complete'}
                      >
                        {task.completed ? '↩️' : '✅'}
                      </button>
                      <button
                        onClick={() => setEditingTask(task)}
                        className="action-btn btn-edit"
                        title="Edit Task"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleTaskDeleted(task.id)}
                        className="action-btn btn-delete"
                        title="Delete Task"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="task-body">
                    <p className="task-description">{task.description}</p>
                  </div>

                  <div className="task-footer">
                    <div className="task-meta">
                      <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                      {task.deadline && (
                        <span className={`deadline-badge ${
                          new Date(task.deadline) < new Date() && !task.completed ? 'overdue' : ''
                        }`}>
                          📅 {new Date(task.deadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredTasks.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">📝</div>
                <h3>No tasks found</h3>
                <p>Create your first task to get started!</p>
                <button 
                  onClick={() => setShowTaskForm(true)} 
                  className="btn btn-primary"
                >
                  Create Task
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Task Form Modal */}
      {showTaskForm && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-content">
              <button 
                className="modal-close"
                onClick={() => setShowTaskForm(false)}
              >
                ✕
              </button>
              <TaskForm
                task={editingTask}
                onTaskCreated={handleTaskCreated}
                onTaskUpdated={handleTaskUpdated}
                onCancel={() => {
                  setShowTaskForm(false);
                  setEditingTask(null);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
