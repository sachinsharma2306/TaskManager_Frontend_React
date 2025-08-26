import React, { useState, useEffect } from "react";

function TaskManager({ setIsAuthenticated }) {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("access_token");

  useEffect(() => {
    setLoading(true);
    fetch("http://localhost:8000/api/tasks/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch tasks");
        return res.json();
      })
      .then((data) => setTasks(Array.isArray(data) ? data : []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, [token]);

  const addTask = () => {
    if (!newTask.trim()) return;
    setLoading(true);
    fetch("http://localhost:8000/api/tasks/", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: newTask }),
    })
      .then((res) => res.json())
      .then((task) => {
        if (task && task.id) {
          setTasks((prev) => [task, ...prev]);
          setNewTask("");
        }
      })
      .finally(() => setLoading(false));
  };

  const deleteTask = (id) => {
    fetch(`http://localhost:8000/api/tasks/${id}/`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }).then(() => setTasks((prev) => prev.filter((t) => t.id !== id)));
  };

  const startEdit = (task) => {
    setEditingTaskId(task.id);
    setEditingText(task.title);
  };

  const saveEdit = (id) => {
    fetch(`http://localhost:8000/api/tasks/${id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: editingText }),
    })
      .then((res) => res.json())
      .then((updated) => {
        setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
        setEditingTaskId(null);
      });
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setIsAuthenticated(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      addTask();
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#f5f5f5",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      boxSizing: "border-box"
    }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "20px",
        boxSizing: "border-box"
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: "#fff",
          borderRadius: "12px",
          padding: "24px",
          marginBottom: "20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          boxSizing: "border-box"
        }}>
          <div>
            <h1 style={{
              margin: "0 0 8px 0",
              fontSize: "28px",
              fontWeight: "600",
              color: "#333"
            }}>
              Task Manager
            </h1>
            <p style={{
              margin: 0,
              color: "#666",
              fontSize: "14px"
            }}>
              Manage your tasks efficiently
            </p>
          </div>
          <button 
            onClick={logout} 
            style={{
              backgroundColor: "#dc3545",
              color: "#fff",
              border: "none",
              padding: "12px 24px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "500",
              fontSize: "14px",
              transition: "all 0.2s ease",
              flexShrink: 0
            }}
            onMouseOver={e => e.currentTarget.style.backgroundColor = "#c82333"}
            onMouseOut={e => e.currentTarget.style.backgroundColor = "#dc3545"}
          >
            Logout
          </button>
        </div>

        {/* Add Task Section */}
        <div style={{
          backgroundColor: "#fff",
          borderRadius: "12px",
          padding: "24px",
          marginBottom: "20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          boxSizing: "border-box"
        }}>
          <h3 style={{
            margin: "0 0 16px 0",
            fontSize: "18px",
            fontWeight: "500",
            color: "#333"
          }}>
            Add New Task
          </h3>
          <div style={{ 
            display: "flex", 
            gap: "12px", 
            alignItems: "center",
            flexWrap: "wrap"
          }}>
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter task description..."
              style={{
                flex: "1",
                minWidth: "250px",
                padding: "12px 16px",
                borderRadius: "8px",
                border: "1px solid #ddd",
                fontSize: "16px",
                outline: "none",
                transition: "border-color 0.2s ease",
                boxSizing: "border-box"
              }}
              onFocus={e => e.currentTarget.style.borderColor = "#007bff"}
              onBlur={e => e.currentTarget.style.borderColor = "#ddd"}
            />
            <button 
              onClick={addTask}
              disabled={loading}
              style={{
                backgroundColor: loading ? "#6c757d" : "#007bff",
                color: "#fff",
                border: "none",
                padding: "12px 24px",
                borderRadius: "8px",
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: "500",
                fontSize: "16px",
                transition: "all 0.2s ease",
                flexShrink: 0,
                boxSizing: "border-box"
              }}
              onMouseOver={e => {
                if (!loading) e.currentTarget.style.backgroundColor = "#0056b3";
              }}
              onMouseOut={e => {
                if (!loading) e.currentTarget.style.backgroundColor = "#007bff";
              }}
            >
              {loading ? "Adding..." : "Add Task"}
            </button>
          </div>
        </div>

        {/* Tasks Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "20px",
          boxSizing: "border-box"
        }}>
          {loading ? (
            <div style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "40px",
              color: "#666",
              backgroundColor: "#fff",
              borderRadius: "12px"
            }}>
              Loading tasks...
            </div>
          ) : tasks.length > 0 ? (
            tasks.map((task) => (
              <div
                key={task.id}
                style={{
                  backgroundColor: "#fff",
                  borderRadius: "12px",
                  padding: "20px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  transition: "all 0.2s ease",
                  border: "1px solid #e9ecef",
                  boxSizing: "border-box"
                }}
                onMouseOver={e => {
                  e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.15)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseOut={e => {
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {editingTaskId === task.id ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      style={{
                        padding: "10px 12px",
                        borderRadius: "6px",
                        border: "2px solid #007bff",
                        fontSize: "14px",
                        outline: "none",
                        boxSizing: "border-box",
                        width: "100%"
                      }}
                      autoFocus
                    />
                    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                      <button
                        onClick={() => saveEdit(task.id)}
                        style={{
                          backgroundColor: "#28a745",
                          color: "#fff",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                          boxSizing: "border-box"
                        }}
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingTaskId(null)}
                        style={{
                          backgroundColor: "#6c757d",
                          color: "#fff",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                          boxSizing: "border-box"
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ marginBottom: "16px" }}>
                      <h4 style={{
                        margin: "0 0 12px 0",
                        fontSize: "16px",
                        fontWeight: "500",
                        color: "#333",
                        lineHeight: "1.4",
                        wordWrap: "break-word"
                      }}>
                        {task.title}
                      </h4>
                      
                      <div style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                        fontSize: "12px",
                        color: "#666"
                      }}>
                        <div>
                          <strong>Created:</strong> {formatDate(task.created_at || task.date_created)}
                        </div>
                        {task.updated_at !== task.created_at && (
                          <div>
                            <strong>Modified:</strong> {formatDate(task.updated_at || task.date_modified)}
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{
                      display: "flex",
                      gap: "8px",
                      justifyContent: "flex-end",
                      paddingTop: "12px",
                      borderTop: "1px solid #e9ecef"
                    }}>
                      <button
                        onClick={() => startEdit(task)}
                        style={{
                          backgroundColor: "#ffc107",
                          color: "#212529",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                          fontWeight: "500",
                          boxSizing: "border-box"
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        style={{
                          backgroundColor: "#dc3545",
                          color: "#fff",
                          border: "none",
                          padding: "6px 12px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                          fontWeight: "500",
                          boxSizing: "border-box"
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          ) : (
            <div style={{
              gridColumn: "1 / -1",
              backgroundColor: "#fff",
              borderRadius: "12px",
              padding: "40px",
              textAlign: "center",
              border: "2px dashed #dee2e6",
              boxSizing: "border-box"
            }}>
              <h3 style={{ color: "#666", fontSize: "18px", marginBottom: "8px" }}>
                No tasks yet
              </h3>
              <p style={{ color: "#999", margin: 0 }}>
                Add your first task above to get started!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskManager;
