import React, { useState, useEffect } from 'react';
import '../styles/CalendarView.css';

const CalendarView = ({ tasks, onDateSelect, onTaskClick }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const getTasksForDate = (date) => {
    return tasks.filter(task => {
      if (!task.deadline) return false;
      const taskDate = new Date(task.deadline);
      return (
        taskDate.getDate() === date.getDate() &&
        taskDate.getMonth() === date.getMonth() &&
        taskDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    onDateSelect?.(date);
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const calendarDays = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      calendarDays.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dayTasks = getTasksForDate(date);
      const isToday = new Date().toDateString() === date.toDateString();
      const isSelected = selectedDate && selectedDate.toDateString() === date.toDateString();

      calendarDays.push(
        <div
          key={day}
          className={`calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${dayTasks.length > 0 ? 'has-tasks' : ''}`}
          onClick={() => handleDateClick(date)}
        >
          <div className="day-number">{day}</div>
          {dayTasks.length > 0 && (
            <div className="task-indicators">
              {dayTasks.slice(0, 3).map((task, index) => (
                <div
                  key={index}
                  className={`task-indicator priority-${task.priority.toLowerCase()}`}
                  title={task.title}
                  onClick={(e) => {
                    e.stopPropagation();
                    onTaskClick?.(task);
                  }}
                />
              ))}
              {dayTasks.length > 3 && (
                <div className="more-tasks">+{dayTasks.length - 3}</div>
              )}
            </div>
          )}
        </div>
      );
    }

    return calendarDays;
  };

  const getMonthName = () => {
    return currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  const getWeekDays = () => {
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  };

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <button className="nav-button" onClick={() => navigateMonth(-1)}>
          ◀
        </button>
        <h2 className="calendar-title">{getMonthName()}</h2>
        <button className="nav-button" onClick={() => navigateMonth(1)}>
          ▶
        </button>
      </div>

      <div className="calendar-weekdays">
        {getWeekDays().map(day => (
          <div key={day} className="weekday-header">
            {day}
          </div>
        ))}
      </div>

      <div className="calendar-grid">
        {renderCalendar()}
      </div>

      {selectedDate && (
        <div className="selected-date-tasks">
          <h3>Tasks for {selectedDate.toLocaleDateString()}</h3>
          <div className="tasks-list">
            {getTasksForDate(selectedDate).map(task => (
              <div
                key={task.id}
                className={`task-item ${task.completed ? 'completed' : ''}`}
                onClick={() => onTaskClick?.(task)}
              >
                <div className="task-title">{task.title}</div>
                <div className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                  {task.priority}
                </div>
              </div>
            ))}
            {getTasksForDate(selectedDate).length === 0 && (
              <div className="no-tasks">No tasks scheduled for this date</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
