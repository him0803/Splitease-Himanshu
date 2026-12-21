
import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const API_URL = import.meta.env.VITE_API_URL;
  const expenseFormRef = useRef(null);
  const [isLogin, setIsLogin] = useState(true);
  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );
  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [members, setMembers] = useState("");

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");

  const [editingExpense, setEditingExpense] = useState(null);

  const [loading, setLoading] = useState(true);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [expensesLoading, setExpensesLoading] = useState(false);
  const [error, setError] = useState("");

  // Check saved login session
  useEffect(() => {
    async function checkLogin() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error("Session expired");
        }

        setUser(data.user);
      } catch {
        localStorage.removeItem("token");
        setToken("");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkLogin();
  }, []);

  // Load groups
  useEffect(() => {
    if (!user || !token) return;

    async function loadGroups() {
      setGroupsLoading(true);

      try {
        const response = await fetch(`${API_URL}/api/groups`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load groups");
        }

        setGroups(data.groups || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setGroupsLoading(false);
      }
    }

    loadGroups();
  }, [user, token]);

  // Load expenses for selected group
  useEffect(() => {
    if (!selectedGroup || !token) return;

    async function loadExpenses() {
      setExpensesLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/api/groups/${selectedGroup._id}/expenses`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load expenses");
        }

        setExpenses(data.expenses || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setExpensesLoading(false);
      }
    }

    loadExpenses();
  }, [selectedGroup, token]);

  // Register or login
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      const endpoint = isLogin ? "login" : "register";

      const body = isLogin
        ? { email, password }
        : { name, email, password };

      const response = await fetch(
        `${API_URL}/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      localStorage.setItem("token", data.token);
      setToken(data.token);
      setUser(data.user);

      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      setError(error.message);
    }
  }

  // Create group
  async function createGroup(event) {
    event.preventDefault();
    setError("");

    const memberList = members
      .split(",")
      .map((member) => member.trim())
      .filter(Boolean);

    if (!groupName.trim()) {
      setError("Please enter a group name");
      return;
    }

    if (memberList.length < 2 || memberList.length > 6) {
      setError("A group must have between 2 and 6 members");
      return;
    }

    if (
      new Set(memberList.map((member) => member.toLowerCase())).size !==
      memberList.length
    ) {
      setError("Duplicate member names are not allowed");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/groups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: groupName.trim(),
          members: memberList,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create group");
      }

      setGroups((previousGroups) => [
        data.group,
        ...previousGroups,
      ]);

      setGroupName("");
      setMembers("");
    } catch (error) {
      setError(error.message);
    }
  }

  // Delete group
  async function deleteGroup(id) {
    if (!window.confirm("Are you sure you want to delete this group?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/groups/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete group");
      }

      setGroups((previousGroups) =>
        previousGroups.filter((group) => group._id !== id)
      );
    } catch (error) {
      setError(error.message);
    }
  }

  // Add or update expense
  async function saveExpense(event) {
    event.preventDefault();
    setError("");

    if (!description.trim()) {
      setError("Please enter an expense description");
      return;
    }

    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    if (!paidBy) {
      setError("Please select who paid");
      return;
    }

    const isEditing = Boolean(editingExpense);

    const url = isEditing
      ? `${API_URL}/api/groups/${selectedGroup._id}/expenses/${editingExpense._id}`
      : `${API_URL}/api/groups/${selectedGroup._id}/expenses`;

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          description: description.trim(),
          amount: Number(amount),
          paidBy,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save expense");
      }

      if (isEditing) {
        setExpenses((previousExpenses) =>
          previousExpenses.map((expense) =>
            expense._id === editingExpense._id
              ? data.expense
              : expense
          )
        );
      } else {
        setExpenses((previousExpenses) => [
          data.expense,
          ...previousExpenses,
        ]);
      }

      resetExpenseForm();
    } catch (error) {
      setError(error.message);
    }
  }

  // Prepare expense for editing
  function startEditing(expense) {
  console.log("Starting edit mode...");

  setEditingExpense({ ...expense });
  setDescription(expense.description || "");
  setAmount(String(expense.amount));
  setPaidBy(expense.paidBy || "");
  setError("");
}
  // Reset expense form
  function resetExpenseForm() {
    setEditingExpense(null);
    setDescription("");
    setAmount("");
    setPaidBy("");
  }

  // Delete expense
  async function deleteExpense(id) {
    if (!window.confirm("Delete this expense?")) return;

    try {
      const response = await fetch(
        `${API_URL}/api/groups/${selectedGroup._id}/expenses/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete expense");
      }

      setExpenses((previousExpenses) =>
        previousExpenses.filter((expense) => expense._id !== id)
      );

      if (editingExpense?._id === id) {
        resetExpenseForm();
      }
    } catch (error) {
      setError(error.message);
    }
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setGroups([]);
    setSelectedGroup(null);
    setExpenses([]);
    setPassword("");
    setIsLogin(true);
    setError("");
    resetExpenseForm();
  }

  // Calculations
  const totalSpent = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  const equalShare =
    selectedGroup && selectedGroup.members.length > 0
      ? totalSpent / selectedGroup.members.length
      : 0;

  const balances = selectedGroup
    ? selectedGroup.members.map((member) => {
        const totalPaid = expenses
          .filter(
            (expense) =>
              expense.paidBy.toLowerCase() === member.toLowerCase()
          )
          .reduce(
            (total, expense) => total + Number(expense.amount),
            0
          );

        return {
          name: member,
          paid: totalPaid,
          balance: totalPaid - equalShare,
        };
      })
    : [];

  if (loading) {
    return <div className="loading">Loading SplitEasy...</div>;
  }

  // Login and registration
  if (!user) {
    return (
      <div className="app">
        <header className="header">
          <div>
            <img src="/logo.png" alt="SplitEasy Logo"/>
            <p>Split expenses. Settle up. Stay friends.</p>
          </div>
        </header>

        <main className="auth-container">
          <section className="auth-card">
            <h2>{isLogin ? "Welcome Back!" : "Create Account"}</h2>

            <p>
              {isLogin
                ? "Log in to manage your expense groups."
                : "Register to start using SplitEasy."}
            </p>

            {error && <p className="error-message">{error}</p>}

            <form className="auth-form" onSubmit={handleSubmit}>
              {!isLogin && (
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              )}

              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                required
              />

              <button type="submit">
                {isLogin ? "Login" : "Register"}
              </button>
            </form>

            <div className="auth-switch">
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                }}
              >
                {isLogin ? " Register" : " Login"}
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  // Group expenses page
  if (selectedGroup) {
    return (
      <div className="app">
        <header className="header">
          <div>
            <h1>SplitEasy</h1>
            <p>Group: {selectedGroup.name}</p>
          </div>

          <div className="header-actions">
            <span className="user-name">{user.name}</span>
            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        <main className="container">
          <button
            className="back-button"
            onClick={() => {
              setSelectedGroup(null);
              setExpenses([]);
              setError("");
              resetExpenseForm();
            }}
          >
            ← Back to My Groups
          </button>

          <section className="group-card">
            <h2>{selectedGroup.name}</h2>
            <p>
              Members: {selectedGroup.members.join(", ")}
            </p>
          </section>

         <section className="group-card" ref={expenseFormRef}>
  <h2>
    {editingExpense ? "Edit Expense" : "Add an Expense"}
  </h2>

            {error && <p className="error-message">{error}</p>}

            <form className="expense-form" onSubmit={saveExpense}>
              <input
                type="text"
                placeholder="Expense description (e.g. Dinner)"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
              />

              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Amount (₹)"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />

              <select
                value={paidBy}
                onChange={(event) => setPaidBy(event.target.value)}
                required
              >
                <option value="">Who paid?</option>

                {selectedGroup.members.map((member) => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>

              <button type="submit">
                {editingExpense ? "Update Expense" : "Add Expense"}
              </button>

              {editingExpense && (
                <button
                  type="button"
                  className="back-button"
                  onClick={resetExpenseForm}
                >
                  Cancel Editing
                </button>
              )}
            </form>
          </section>

          <section className="group-card">
            <h2>Group Summary</h2>

            <div className="summary-grid">
              <div className="summary-item">
                <p>Total Spent</p>
                <h2>₹{totalSpent.toLocaleString("en-IN", {
                  maximumFractionDigits: 2,
                })}</h2>
              </div>

              <div className="summary-item">
                <p>Equal Share Per Person</p>
                <h2>₹{equalShare.toFixed(2)}</h2>
              </div>
            </div>
          </section>

          <section className="group-card">
            <h2>Balance Overview</h2>

            {balances.map((person) => (
              <div className="expense-item" key={person.name}>
                <div>
                  <h3>{person.name}</h3>
                  <p>
                    Paid: ₹{person.paid.toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}
                  </p>
                </div>

                <strong
                  style={{
                    color:
                      person.balance > 0
                        ? "green"
                        : person.balance < 0
                        ? "red"
                        : "gray",
                  }}
                >
                  {person.balance > 0
                    ? `Gets ₹${person.balance.toFixed(2)}`
                    : person.balance < 0
                    ? `Owes ₹${Math.abs(person.balance).toFixed(2)}`
                    : "Settled"}
                </strong>
              </div>
            ))}
          </section>

          <section className="group-card">
            <h2>Expenses ({expenses.length})</h2>

            {expensesLoading ? (
              <p className="empty-message">Loading expenses...</p>
            ) : expenses.length === 0 ? (
              <p className="empty-message">
                No expenses yet. Add your first expense!
              </p>
            ) : (
              expenses.map((expense) => (
                <div className="expense-item" key={expense._id}>
                  <div>
                    <h3>{expense.description}</h3>
                    <p>Paid by {expense.paidBy}</p>
                  </div>

                  <div className="expense-actions">
                    <strong>
                      ₹{Number(expense.amount).toLocaleString("en-IN")}
                    </strong>

                    <button
  type="button"
  className="back-button"
  onClick={() => {
    console.log("Edit clicked:", expense);
    startEditing(expense);
    function startEditing(expense) {
  setEditingExpense({ ...expense });
  setDescription(expense.description || "");
  setAmount(String(expense.amount));
  setPaidBy(expense.paidBy || "");
  setError("");

  setTimeout(() => {
    expenseFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, 100);
}
  }}
>
  Edit
</button>

                    <button
                      className="delete-button"
                      onClick={() => deleteExpense(expense._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>
        </main>
      </div>
    );
  }

  // Groups dashboard
  return (
    <div className="app">
      <header className="header">
<div className="brand">
  <img
    className="spliteasy-logo"
    src="/logo.png"
    alt="SplitEasy Logo"
  />
  <p>Split expenses. Settle up. Stay friends.</p>
</div>

        <div className="header-actions">
          <span className="user-name">Hello, {user.name}</span>
          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="container">
        <section className="group-card">
          <h2>My Groups</h2>
          <p>Create a group and start splitting expenses.</p>

          {error && <p className="error-message">{error}</p>}

          <form className="expense-form" onSubmit={createGroup}>
            <input
              type="text"
              placeholder="Group name (e.g. Weekend Trip)"
              value={groupName}
              onChange={(event) => setGroupName(event.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Member names separated by commas"
              value={members}
              onChange={(event) => setMembers(event.target.value)}
              required
            />

            <button type="submit">Create Group</button>
          </form>
        </section>

        <section className="group-card">
          <h2>Your Groups ({groups.length})</h2>

          {groupsLoading ? (
            <p className="empty-message">Loading groups...</p>
          ) : groups.length === 0 ? (
            <p className="empty-message">
              No groups yet. Create your first group!
            </p>
          ) : (
            <div className="group-grid">
              {groups.map((group) => (
                <div className="group-item" key={group._id}>
                  <h3>{group.name}</h3>
                  <p>{group.members.length} members</p>
                  <p>{group.members.join(", ")}</p>

                  <button
                    className="primary-button"
                    onClick={() => {
                      setSelectedGroup(group);
                      setError("");
                    }}
                  >
                    Open Group
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => deleteGroup(group._id)}
                  >
                    Delete Group
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
