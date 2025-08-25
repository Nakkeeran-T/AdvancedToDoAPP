import React, { useState } from "react";
import { createTask, updateTask, createReminder,setupRecurrence } from "../api/taskApi";
import "../styles/TaskForm.css";

const TaskForm = ({ 
  task = null, 
  onTaskCreated, 
  onTaskUpdated, 
  onCancel, 
  fetchTasks 
}) => {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [deadlineDate, setDeadlineDate] = useState(task?.deadline?.split('T')[0] || "");
  const [priority, setPriority] = useState(task?.priority || "MEDIUM");
  const [enableReminder, setEnableReminder] = useState(false);
  const [reminderTime, setReminderTime] = useState("");
  const [reminderType, setReminderType] = useState("IN_APP");
  const [enableRecurrence, setEnableRecurrence] = useState(false);
  const [recurrencePattern, setRecurrencePattern] = useState("DAILY");
  const [recurrenceEndDate, setRecurrenceEndDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const isEditing = !!task;

  const getPriorityIcon = (priorityLevel) => {
    switch (priorityLevel) {
      case 'HIGH': return '🔴';
      case 'MEDIUM': return '🟡';
      case 'LOW': return '🟢';
      default: return '⚪';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const taskData = { 
        title, 
        description, 
        deadline: deadlineDate ? new Date(deadlineDate).toISOString() : null, 
        priority 
      };

      let createdTask;
      if (isEditing) {
        createdTask = await updateTask(task.id, taskData);
        onTaskUpdated?.(createdTask);
      } else {
        createdTask = await createTask(taskData);
        onTaskCreated?.(createdTask);
      }

      // // Setup recurrence if enabled
      // if (enableRecurrence && createdTask) {
      //   try {
      //     const recurrenceData = {
      //       recurrencePattern,
      //       endDate: recurrenceEndDate ? new Date(recurrenceEndDate).toISOString() : null
      //     };
      //     // Call recurrence setup API
      //     await fetch(`http://localhost:8080/api/recurring-tasks/${createdTask.id}/setup?recurrencePattern=${recurrencePattern}${recurrenceEndDate ? `&endDate=${new Date(recurrenceEndDate).toISOString()}` : ''}`, {
      //       method: 'POST',
      //       headers: {
      //         'Authorization': `Bearer ${localStorage.getItem('token')}`,
      //         'Content-Type': 'application/json'
      //       }
      //     });
      //   } catch (recurrenceError) {
      //     console.error('Error setting up recurrence:', recurrenceError);
      //     // Don't fail the whole operation if recurrence setup fails
      //   }
      // }

      // Setup recurrence if enabled
      if (enableRecurrence && createdTask) {
      try {
        const endDate = recurrenceEndDate ? new Date(recurrenceEndDate).toISOString() : null;
        await setupRecurrence(createdTask.id, recurrencePattern, endDate);
      } catch (recurrenceError) {
        console.error("Error setting up recurrence:", recurrenceError);
        // Don't fail the whole operation if recurrence setup fails
      }
    }


      // Create reminder if enabled
      if (enableReminder && reminderTime && createdTask) {
        try {
          const reminderData = {
            reminderTime: new Date(reminderTime).toISOString(),
            type: reminderType,
            message: `Reminder for task: ${title}`
          };
          await createReminder(createdTask.id, reminderData);
        } catch (reminderError) {
          console.error('Error creating reminder:', reminderError);
          // Don't fail the whole operation if reminder creation fails
        }
      }

      if (fetchTasks) {
        fetchTasks();
      }

      // Reset form if creating new task
      if (!isEditing) {
        setTitle("");
        setDescription("");
        setDeadlineDate("");
        setPriority("MEDIUM");
        setEnableReminder(false);
        setReminderTime("");
        setReminderType("IN_APP");
      }
    } catch (error) {
      console.error('Error submitting task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      // Reset form
      setTitle("");
      setDescription("");
      setDeadlineDate("");
      setPriority("MEDIUM");
    }
  };

  return (
    <div className="task-form-container">
      <div className="form-header">
        <h2 className="form-title">
          <span className="form-icon">{isEditing ? '✏️' : '➕'}</span>
          {isEditing ? 'Edit Task' : 'Create New Task'}
        </h2>
        <p className="form-subtitle">
          {isEditing ? 'Update your task details' : 'Add a new task to your list'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            <span className="label-icon">📝</span>
            Task Title
          </label>
          <input
            type="text"
            id="title"
            className="form-input"
            placeholder="Enter your task title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description" className="form-label">
            <span className="label-icon">📄</span>
            Description
          </label>
          <textarea
            id="description"
            className="form-textarea"
            placeholder="Describe your task in detail..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            disabled={isSubmitting}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="deadline" className="form-label">
              <span className="label-icon">📅</span>
              Deadline
            </label>
            <input
              type="date"
              id="deadline"
              className="form-input"
              value={deadlineDate}
              onChange={(e) => setDeadlineDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="priority" className="form-label">
              <span className="label-icon">⭐</span>
              Priority
            </label>
            <div className="priority-select-wrapper">
              <select
                id="priority"
                className="form-select priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                disabled={isSubmitting}
              >
                <option value="HIGH">🔴 High Priority</option>
                <option value="MEDIUM">🟡 Medium Priority</option>
                <option value="LOW">🟢 Low Priority</option>
              </select>
              <div className="priority-preview">
                {getPriorityIcon(priority)}
              </div>
            </div>
          </div>
        </div>

        {/* Reminder Settings */}
        <div className="form-group">
          <label className="form-label">
            <span className="label-icon">⏰</span>
            Reminder Settings
          </label>
          <div className="reminder-settings">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={enableReminder}
                onChange={(e) => setEnableReminder(e.target.checked)}
                disabled={isSubmitting}
              />
              <span className="checkmark"></span>
              Set Reminder
            </label>
            
            {enableReminder && (
              <div className="reminder-fields">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="reminderTime" className="form-label">
                      Reminder Time
                    </label>
                    <input
                      type="datetime-local"
                      id="reminderTime"
                      className="form-input"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      min={new Date().toISOString().slice(0, 16)}
                      disabled={isSubmitting}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="reminderType" className="form-label">
                      Reminder Type
                    </label>
                    <select
                      id="reminderType"
                      className="form-select"
                      value={reminderType}
                      onChange={(e) => setReminderType(e.target.value)}
                      disabled={isSubmitting}
                    >
                      <option value="IN_APP">In-App Notification</option>
                      <option value="EMAIL">Email</option>
                      <option value="PUSH">Push Notification</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recurrence Settings */}
        <div className="form-group">
          <label className="form-label">
            <span className="label-icon">🔄</span>
            Recurrence Settings
          </label>
          <div className="recurrence-settings">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={enableRecurrence}
                onChange={(e) => setEnableRecurrence(e.target.checked)}
                disabled={isSubmitting}
              />
              <span className="checkmark"></span>
              Make this task recurring
            </label>
            
            {enableRecurrence && (
              <div className="recurrence-fields">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="recurrencePattern" className="form-label">
                      Recurrence Pattern
                    </label>
                    <select
                      id="recurrencePattern"
                      className="form-select"
                      value={recurrencePattern}
                      onChange={(e) => setRecurrencePattern(e.target.value)}
                      disabled={isSubmitting}
                    >
                      <option value="DAILY">Daily</option>
                      <option value="WEEKLY">Weekly</option>
                      <option value="MONTHLY">Monthly</option>
                      <option value="YEARLY">Yearly</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="recurrenceEndDate" className="form-label">
                      End Date (Optional)
                    </label>
                    <input
                      type="date"
                      id="recurrenceEndDate"
                      className="form-input"
                      value={recurrenceEndDate}
                      onChange={(e) => setRecurrenceEndDate(e.target.value)}
                      min={deadlineDate || new Date().toISOString().split('T')[0]}
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
                <p className="form-hint">
                  This task will automatically repeat {recurrencePattern.toLowerCase()} until {recurrenceEndDate ? new Date(recurrenceEndDate).toLocaleDateString() : 'you cancel it'}.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-cancel"
            onClick={handleCancel}
            disabled={isSubmitting}
          >
            <span className="btn-icon">✕</span>
            Cancel
          </button>
          
          <button
            type="submit"
            className={`btn btn-submit ${isSubmitting ? 'btn-loading' : ''}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="btn-spinner"></span>
                {isEditing ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <span className="btn-icon">{isEditing ? '💾' : '✨'}</span>
                {isEditing ? 'Update Task' : 'Create Task'}
              </>
            )}
          </button>
        </div>

        {/* Progress indicator */}
        <div className="form-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ 
                width: `${((title ? 25 : 0) + (description ? 25 : 0) + (deadlineDate ? 25 : 0) + 25)}%` 
              }}
            ></div>
          </div>
          <p className="progress-text">
            Form completion: {((title ? 25 : 0) + (description ? 25 : 0) + (deadlineDate ? 25 : 0) + 25)}%
          </p>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;