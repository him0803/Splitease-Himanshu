
import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const API_URL = import.meta.env.VITE_API_URL;

  // Group state
  const [friends, setFriends] = useState([]);
  const [friendName, setFriendName] = useState("");

  // Expense state
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [expenses, setExpenses] = useState([]);

  // Loading state
  const [loading, setLoading] = useState(true);

  // Load friends and expenses from MongoDB
  useEffect(() => {
    async function loadData() {
      try {
        const [peopleResponse, expensesResponse] = await Promise.all([
          fetch(`${API_URL}/api/people`),
          fetch(`${API_URL}/api/expenses`),
        ]);

        if (!peopleResponse.ok || !expensesResponse.ok) {
          throw new Error("Failed to load data");
        }

        const peopleData = await peopleResponse.json();
        const expensesData = await expensesResponse.json();

        setFriends(peopleData.people);
        setExpenses(expensesData.expenses);
      } catch (error) {
        console.error("Loading error:", error);
        alert("Unable to load data from server.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Add friend
  async function addFriend() {
    const name = friendName.trim();

    if (!name) {
      alert("Please enter a friend's name");
      return;
    }

    if (friends.length >= 6) {
      alert("Maximum 6 people allowed");
      return;
    }

    if (
      friends.some(
        (friend) => friend.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      alert("This friend is already added");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/people`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add friend");
      }

      setFriends((previousFriends) => [...previousFriends, data.person]);
      setFriendName("");
    } catch (error) {
      alert(error.message);
    }
  }

  // Add expense
  async function addExpense() {
    if (friends.length < 2) {
      alert("Please add at least 2 friends first");
      return;
    }

    if (!description.trim()) {
      alert("Please enter an expense description");
      return;
    }

    if (
      !amount ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      alert("Please enter a valid amount");
      return;
    }

    if (!paidBy) {
      alert("Please select who paid");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: description.trim(),
          amount: Number(amount),
          paidBy,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add expense");
      }

      setExpenses((previousExpenses) => [
        data.expense,
        ...previousExpenses,
      ]);

      setDescription("");
      setAmount("");
      setPaidBy("");
    } catch (error) {
      alert(error.message);
    }
  }

  // Delete friend and their expenses
  async function deleteFriend(id) {
    const confirmDelete = window.confirm(
      "Are you sure? This will also delete expenses paid by this person."
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/api/people/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete friend");
      }

      setFriends((previousFriends) =>
        previousFriends.filter((friend) => friend._id !== id)
      );

      setExpenses((previousExpenses) =>
        previousExpenses.filter((expense) => expense.paidBy?._id !== id)
      );

      if (paidBy === id) {
        setPaidBy("");
      }
    } catch (error) {
      alert(error.message);
    }
  }

  // Delete expense
  async function deleteExpense(id) {
    try {
      const response = await fetch(`${API_URL}/api/expenses/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete expense");
      }

      setExpenses((previousExpenses) =>
        previousExpenses.filter((expense) => expense._id !== id)
      );
    } catch (error) {
      alert(error.message);
    }
  }

  // Calculate total spent
  const totalSpent = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  // Calculate equal share
  const equalShare =
    friends.length > 0 ? totalSpent / friends.length : 0;

  // Calculate balances
  const balances = friends.map((friend) => {
    const totalPaid = expenses
      .filter((expense) => expense.paidBy?._id === friend._id)
      .reduce((total, expense) => total + Number(expense.amount), 0);

    return {
      id: friend._id,
      name: friend.name,
      paid: totalPaid,
      balance: totalPaid - equalShare,
    };
  });

  if (loading) {
    return (
      <div className="app">
        <p className="empty-message">Loading SplitEasy...</p>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1>SplitEasy</h1>
        <p>Split expenses. Settle up. Stay friends.</p>
      </header>

      <main className="container">
        {/* 1. Group Setup */}
        <section className="group-card">
          <h2>Create your group</h2>
          <p>Add 2 to 6 friends to start splitting expenses.</p>

          <div className="add-friend">
            <input
              type="text"
              placeholder="Enter friend's name"
              value={friendName}
              onChange={(event) => setFriendName(event.target.value)}
            />

            <button onClick={addFriend}>Add Friend</button>
          </div>

          <div className="friend-list">
            <h3>Group Members ({friends.length}/6)</h3>

            {friends.length === 0 ? (
              <p className="empty-message">No friends added yet.</p>
            ) : (
              friends.map((friend) => (
                <div className="friend-item" key={friend._id}>
                  <span>{friend.name}</span>

                  <button
                    className="delete-button"
                    onClick={() => deleteFriend(friend._id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>

          {friends.length >= 2 && (
            <p className="success-message">
              Your group is ready! 🎉
            </p>
          )}
        </section>

        {/* 2. Add Expense */}
        <section className="group-card">
          <h2>Add an expense</h2>

          <div className="expense-form">
            <input
              type="text"
              placeholder="Expense description (e.g. Dinner)"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />

            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Amount (₹)"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />

            <select
              value={paidBy}
              onChange={(event) => setPaidBy(event.target.value)}
            >
              <option value="">Who paid?</option>

              {friends.map((friend) => (
                <option key={friend._id} value={friend._id}>
                  {friend.name}
                </option>
              ))}
            </select>

            <button onClick={addExpense}>Add Expense</button>
          </div>
        </section>

        {/* 3. Group Summary */}
        <section className="group-card">
          <h2>Group Summary</h2>

          <div className="summary-item">
            <p>Total Spent</p>
            <h2>₹{totalSpent.toLocaleString("en-IN")}</h2>
          </div>

          <div className="summary-item">
            <p>Equal Share Per Person</p>
            <h2>₹{equalShare.toFixed(2)}</h2>
          </div>
        </section>

        {/* 4. Balance Overview */}
        <section className="group-card">
          <h2>Balance Overview</h2>

          {balances.length === 0 ? (
            <p className="empty-message">
              Add friends to see balances.
            </p>
          ) : (
            balances.map((person) => (
              <div className="expense-item" key={person.id}>
                <div>
                  <h3>{person.name}</h3>
                  <p>
                    Paid: ₹{person.paid.toLocaleString("en-IN")}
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
            ))
          )}
        </section>

        {/* 5. Expense List */}
        <section className="group-card">
          <h2>Expenses</h2>

          {expenses.length === 0 ? (
            <p className="empty-message">
              No expenses added yet.
            </p>
          ) : (
            expenses.map((expense) => (
              <div className="expense-item" key={expense._id}>
                <div>
                  <h3>{expense.description}</h3>
                  <p>Paid by {expense.paidBy?.name || "Unknown"}</p>
                </div>

                <div className="expense-actions">
                  <strong>
                    ₹{Number(expense.amount).toLocaleString("en-IN")}
                  </strong>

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

export default App;
