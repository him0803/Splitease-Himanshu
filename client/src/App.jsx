
import { useState } from "react";
import "./App.css";

function App() {
  // Group state
  const [friends, setFriends] = useState([]);
  const [friendName, setFriendName] = useState("");

  // Expense state
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [expenses, setExpenses] = useState([]);

  // Add friend
  function addFriend() {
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
        (friend) => friend.toLowerCase() === name.toLowerCase()
      )
    ) {
      alert("This friend is already added");
      return;
    }

    setFriends([...friends, name]);
    setFriendName("");
  }

  // Add expense
  function addExpense() {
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

    const newExpense = {
      id: Date.now(),
      description: description.trim(),
      amount: Number(amount),
      paidBy,
    };

    setExpenses([...expenses, newExpense]);

    // Reset form
    setDescription("");
    setAmount("");
    setPaidBy("");
  }

  // Delete expense
  function deleteExpense(id) {
    const updatedExpenses = expenses.filter(
      (expense) => expense.id !== id
    );

    setExpenses(updatedExpenses);
  }

  // Calculate total spent
  const totalSpent = expenses.reduce(
    (total, expense) => total + expense.amount,
    0
  );

  // Calculate equal share per person
  const equalShare =
    friends.length > 0 ? totalSpent / friends.length : 0;

  // Calculate each person's balance
  const balances = friends.map((friend) => {
    const totalPaid = expenses
      .filter((expense) => expense.paidBy === friend)
      .reduce((total, expense) => total + expense.amount, 0);

    return {
      name: friend,
      paid: totalPaid,
      balance: totalPaid - equalShare,
    };
  });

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
              friends.map((friend, index) => (
                <div className="friend-item" key={index}>
                  {friend}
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

              {friends.map((friend, index) => (
                <option key={index} value={friend}>
                  {friend}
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
              <div className="expense-item" key={person.name}>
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
              <div className="expense-item" key={expense.id}>
                <div>
                  <h3>{expense.description}</h3>
                  <p>Paid by {expense.paidBy}</p>
                </div>

                <div className="expense-actions">
                  <strong>
                    ₹{expense.amount.toLocaleString("en-IN")}
                  </strong>

                  <button
                    className="delete-button"
                    onClick={() => deleteExpense(expense.id)}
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
