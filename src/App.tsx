import { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ChartNoAxesCombined,
  Sparkles,
  Settings,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Menu,
  X,
  Trash2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import './App.css';

type Transaction = {
  id: number;
  title: string;
  category: string;
  date: string;
  amount: number;
  type: 'Income' | 'Expense';
};

const initialTransactions: Transaction[] = [
  {
    id: 1,
    title: 'Monthly Salary',
    category: 'Salary',
    date: 'Dec 02, 2026',
    amount: 45000,
    type: 'Income',
  },
  {
    id: 2,
    title: 'Apartment Rent',
    category: 'Housing',
    date: 'Dec 02, 2026',
    amount: 12000,
    type: 'Expense',
  },
  {
    id: 3,
    title: 'Grocery Shopping',
    category: 'Food',
    date: 'Dec 01, 2026',
    amount: 2500,
    type: 'Expense',
  },
  {
    id: 4,
    title: 'Freelance Project',
    category: 'Freelance',
    date: 'Nov 28, 2026',
    amount: 8500,
    type: 'Income',
  },
  {
    id: 5,
    title: 'Netflix Subscription',
    category: 'Entertainment',
    date: 'Nov 26, 2026',
    amount: 649,
    type: 'Expense',
  },
  {
    id: 6,
    title: 'Electricity Bill',
    category: 'Utilities',
    date: 'Nov 24, 2026',
    amount: 1800,
    type: 'Expense',
  },
];

const monthlyData = [
  { month: 'Jul', income: 38000, expenses: 22000 },
  { month: 'Aug', income: 42000, expenses: 25000 },
  { month: 'Sep', income: 40000, expenses: 21000 },
  { month: 'Oct', income: 46000, expenses: 28000 },
  { month: 'Nov', income: 44000, expenses: 26000 },
  { month: 'Dec', income: 53500, expenses: 16949 },
];

const categoryColors = ['#4f8cff', '#a78bfa', '#22c99a', '#f5a65b', '#f06b83'];

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Transactions', icon: ArrowLeftRight },
  { label: 'Budgets', icon: Wallet },
  { label: 'Analytics', icon: ChartNoAxesCombined },
  { label: 'AI Insights', icon: Sparkles },
  { label: 'Settings', icon: Settings },
];

function money(value: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem('finsight-transactions');
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });
  const [activePage, setActivePage] = useState('Dashboard');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [type, setType] = useState<'Income' | 'Expense'>('Expense');

  const income = transactions
    .filter((t) => t.type === 'Income')
    .reduce((s, t) => s + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((s, t) => s + t.amount, 0);
  const balance = income - expenses;

  const filtered = useMemo(
    () =>
      transactions.filter((t) =>
        `${t.title} ${t.category} ${t.type}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [transactions, search]
  );

  const categories = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const pieData = Object.entries(categories).map(([name, value]) => ({
    name,
    value,
  }));

  function saveTransactions(next: Transaction[]) {
    setTransactions(next);
    localStorage.setItem('finsight-transactions', JSON.stringify(next));
  }

  function addTransaction(e: React.FormEvent) {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0)
      return;
    saveTransactions([
      {
        id: Date.now(),
        title: title.trim(),
        category,
        date: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        amount: parsedAmount,
        type,
      },
      ...transactions,
    ]);
    setTitle('');
    setAmount('');
    setShowForm(false);
  }

  function deleteTransaction(id: number) {
    saveTransactions(transactions.filter((t) => t.id !== id));
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <Wallet size={21} />
          </div>
          <span>
            Fin<span className="brand-accent">Sight</span>
          </span>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X />
          </button>
        </div>
        <p className="nav-caption">WORKSPACE</p>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={`nav-link ${
                  activePage === item.label ? 'active' : ''
                }`}
                onClick={() => {
                  setActivePage(item.label);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.label === 'AI Insights' && (
                  <span className="new-tag">NEW</span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Sparkles size={19} />
            </div>
            <strong>Smart money moves</strong>
            <p>Understand your spending and build better habits.</p>
            <button onClick={() => setActivePage('AI Insights')}>
              Explore insights <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="profile">
            <div className="avatar">ST</div>
            <div>
              <strong>Surya Teja</strong>
              <small>Personal Account</small>
            </div>
            <MoreHorizontal size={20} />
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileMenu(true)}>
            <Menu />
          </button>
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activePage}</strong>
          </div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={17} />
              <input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <i />
            </button>
            <div className="avatar top-avatar">ST</div>
          </div>
        </header>

        <section className="page-content">
          {activePage === 'Dashboard' && (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">OVERVIEW</p>
                  <h1>
                    Good afternoon, Surya <span>✦</span>
                  </h1>
                  <p className="subheading">
                    Here's what's happening with your money today.
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => setShowForm(true)}
                >
                  <Plus size={18} /> Add transaction
                </button>
              </div>

              <div className="stats-grid">
                <StatCard
                  title="Total Balance"
                  value={money(balance)}
                  icon={<Wallet />}
                  note="Across all transactions"
                />
                <StatCard
                  title="Total Income"
                  value={money(income)}
                  icon={<ArrowDownRight />}
                  note="Recorded income"
                  positive
                />
                <StatCard
                  title="Total Expenses"
                  value={money(expenses)}
                  icon={<ArrowUpRight />}
                  note="Recorded expenses"
                />
                <StatCard
                  title="Net Savings"
                  value={money(balance)}
                  icon={<Sparkles />}
                  note="Income minus expenses"
                  positive
                />
              </div>

              <div className="charts-grid">
                <div className="panel trend-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Financial overview</h3>
                      <p>Income vs expenses over time</p>
                    </div>
                    <span className="period-pill">Last 6 months⌄</span>
                  </div>
                  <div className="chart-legend">
                    <span>
                      <i className="legend-income" /> Income
                    </span>
                    <span>
                      <i className="legend-expense" /> Expenses
                    </span>
                  </div>
                  <div className="line-chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyData}>
                        <defs>
                          <linearGradient
                            id="incomeFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#4f8cff"
                              stopOpacity={0.22}
                            />
                            <stop
                              offset="100%"
                              stopColor="#4f8cff"
                              stopOpacity={0}
                            />
                          </linearGradient>
                          <linearGradient
                            id="expenseFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#a78bfa"
                              stopOpacity={0.2}
                            />
                            <stop
                              offset="100%"
                              stopColor="#a78bfa"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          stroke="#263449"
                          strokeDasharray="4 4"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="month"
                          stroke="#78869b"
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          stroke="#78869b"
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(v) => `${v / 1000}k`}
                        />
                        <Tooltip
                          contentStyle={{
                            background: '#172337',
                            border: '1px solid #30415b',
                            borderRadius: 12,
                            color: '#fff',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="income"
                          stroke="#4f8cff"
                          strokeWidth={2.5}
                          fill="url(#incomeFill)"
                        />
                        <Area
                          type="monotone"
                          dataKey="expenses"
                          stroke="#a78bfa"
                          strokeWidth={2.5}
                          fill="url(#expenseFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="panel category-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Spending breakdown</h3>
                      <p>Expenses by category</p>
                    </div>
                    <MoreHorizontal size={20} />
                  </div>
                  {pieData.length ? (
                    <>
                      <div className="donut-wrap">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              dataKey="value"
                              nameKey="name"
                              innerRadius={65}
                              outerRadius={91}
                              paddingAngle={4}
                              stroke="none"
                            >
                              {pieData.map((entry, index) => (
                                <Cell
                                  key={entry.name}
                                  fill={
                                    categoryColors[
                                      index % categoryColors.length
                                    ]
                                  }
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                background: '#172337',
                                border: '1px solid #30415b',
                                borderRadius: 12,
                                color: '#fff',
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="donut-center">
                          <strong>{money(expenses)}</strong>
                          <span>Total spent</span>
                        </div>
                      </div>
                      <div className="category-list">
                        {pieData.slice(0, 4).map((item, i) => (
                          <div key={item.name}>
                            <span>
                              <i
                                style={{
                                  background:
                                    categoryColors[i % categoryColors.length],
                                }}
                              />
                              {item.name}
                            </span>
                            <strong>{money(item.value)}</strong>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="empty-note">
                      Add an expense to see your breakdown.
                    </p>
                  )}
                </div>
              </div>

              <div className="panel transactions-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent transactions</h3>
                    <p>Your latest financial activity</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setActivePage('Transactions')}
                  >
                    View all <ArrowUpRight size={15} />
                  </button>
                </div>
                <TransactionTable
                  transactions={filtered.slice(0, 5)}
                  onDelete={deleteTransaction}
                />
              </div>
            </>
          )}

          {activePage === 'Transactions' && (
            <div className="section-page">
              <div className="page-heading">
                <div>
                  <p className="eyebrow">YOUR ACTIVITY</p>
                  <h1>Transactions</h1>
                  <p className="subheading">Track and manage your money.</p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => setShowForm(true)}
                >
                  <Plus size={18} /> Add transaction
                </button>
              </div>
              <div className="panel transactions-panel">
                <TransactionTable
                  transactions={filtered}
                  onDelete={deleteTransaction}
                />
              </div>
            </div>
          )}

          {activePage === 'Budgets' && <Budgets transactions={transactions} />}

          {activePage === 'Analytics' && (
            <div className="section-page">
              <p className="eyebrow">YOUR NUMBERS</p>
              <h1>Analytics</h1>
              <p className="subheading">
                A closer look at your financial activity.
              </p>
              <div className="stats-grid">
                <StatCard
                  title="Total Income"
                  value={money(income)}
                  icon={<ArrowDownRight />}
                  positive
                />
                <StatCard
                  title="Total Expenses"
                  value={money(expenses)}
                  icon={<ArrowUpRight />}
                />
                <StatCard
                  title="Savings Rate"
                  value={`${
                    income > 0 ? Math.round((balance / income) * 100) : 0
                  }%`}
                  icon={<ChartNoAxesCombined />}
                  positive
                />
              </div>
              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Monthly performance</h3>
                    <p>Sample monthly trend</p>
                  </div>
                </div>
                <div className="line-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData}>
                      <CartesianGrid stroke="#263449" strokeDasharray="4 4" />
                      <XAxis dataKey="month" stroke="#78869b" />
                      <YAxis stroke="#78869b" />
                      <Tooltip />
                      <Area
                        dataKey="income"
                        stroke="#4f8cff"
                        fill="#4f8cff"
                        fillOpacity={0.15}
                      />
                      <Area
                        dataKey="expenses"
                        stroke="#a78bfa"
                        fill="#a78bfa"
                        fillOpacity={0.15}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activePage === 'AI Insights' && (
            <div className="section-page">
              <p className="eyebrow">SMART MONEY</p>
              <h1>
                AI Insights <span>✦</span>
              </h1>
              <p className="subheading">
                Helpful observations based on your recorded transactions.
              </p>
              <div className="insight-grid">
                <div className="insight-card">
                  <Sparkles />
                  <h3>Your financial position</h3>
                  <p>
                    You have {money(balance)} remaining from recorded income and
                    expenses.
                  </p>
                </div>
                <div className="insight-card">
                  <ChartNoAxesCombined />
                  <h3>Spending awareness</h3>
                  <p>
                    {pieData.length
                      ? `Your recorded spending spans ${pieData.length} categories. Review the breakdown to identify where you can save.`
                      : 'Add expenses to discover your spending patterns.'}
                  </p>
                </div>
                <div className="insight-card">
                  <Wallet />
                  <h3>Build a budget</h3>
                  <p>
                    Set category limits and check your spending regularly to
                    stay on track.
                  </p>
                </div>
              </div>
              <p className="disclaimer">
                These are basic summaries, not personalized financial advice or
                predictions.
              </p>
            </div>
          )}

          {activePage === 'Settings' && (
            <div className="section-page">
              <p className="eyebrow">PREFERENCES</p>
              <h1>Settings</h1>
              <p className="subheading">Manage your FinSight workspace.</p>
              <div className="panel settings-panel">
                <div className="profile large-profile">
                  <div className="avatar">ST</div>
                  <div>
                    <strong>Surya Teja</strong>
                    <small>Personal Account</small>
                  </div>
                </div>
                <div className="settings-row">
                  <div>
                    <strong>Currency</strong>
                    <p>
                      Financial values are displayed in Indian Rupees (INR).
                    </p>
                  </div>
                  <span className="period-pill">INR ₹</span>
                </div>
                <div className="settings-row">
                  <div>
                    <strong>Data storage</strong>
                    <p>Your transactions are stored in this browser.</p>
                  </div>
                  <span className="status-label">Local storage</span>
                </div>
                <button
                  className="danger-button"
                  onClick={() => {
                    if (confirm('Reset all transactions to the sample data?')) {
                      saveTransactions(initialTransactions);
                    }
                  }}
                >
                  <Trash2 size={16} /> Reset sample data
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form
            className="transaction-modal"
            onSubmit={addTransaction}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>Add transaction</h2>
                <p>Record your latest financial activity.</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowForm(false)}
              >
                <X />
              </button>
            </div>
            <label>
              Transaction name
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Grocery shopping"
                required
              />
            </label>
            <label>
              Amount (₹)
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                required
              />
            </label>
            <label>
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {[
                  'Food',
                  'Housing',
                  'Transport',
                  'Entertainment',
                  'Utilities',
                  'Shopping',
                  'Salary',
                  'Freelance',
                  'Other',
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Type
              <select
                value={type}
                onChange={(e) =>
                  setType(e.target.value as 'Income' | 'Expense')
                }
              >
                <option>Expense</option>
                <option>Income</option>
              </select>
            </label>
            <button className="primary-button submit-button" type="submit">
              Save transaction
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  note,
  positive = false,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  note?: string;
  positive?: boolean;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className={`stat-icon ${positive ? 'green-icon' : ''}`}>
          {icon}
        </div>
      </div>
      <strong className="stat-value">{value}</strong>
      <p className="stat-note">{note || 'Based on recorded transactions'}</p>
    </div>
  );
}

function TransactionTable({
  transactions,
  onDelete,
}: {
  transactions: Transaction[];
  onDelete: (id: number) => void;
}) {
  if (!transactions.length)
    return (
      <p className="empty-note">
        No transactions found. Add one to get started.
      </p>
    );
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>TRANSACTION</th>
            <th>CATEGORY</th>
            <th>DATE</th>
            <th>AMOUNT</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id}>
              <td>
                <div className="transaction-name">
                  <div
                    className={`transaction-symbol ${
                      t.type === 'Income' ? 'income-symbol' : ''
                    }`}
                  >
                    {t.type === 'Income' ? (
                      <ArrowDownRight size={17} />
                    ) : (
                      <ArrowUpRight size={17} />
                    )}
                  </div>
                  <strong>{t.title}</strong>
                </div>
              </td>
              <td>
                <span className="category-pill">{t.category}</span>
              </td>
              <td>{t.date}</td>
              <td
                className={
                  t.type === 'Income' ? 'amount-income' : 'amount-expense'
                }
              >
                {t.type === 'Income' ? '+' : '−'}
                {money(t.amount)}
              </td>
              <td>
                <button
                  className="delete-button"
                  title="Delete transaction"
                  onClick={() => onDelete(t.id)}
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Budgets({ transactions }: { transactions: Transaction[] }) {
  const [limits, setLimits] = useState([
    { name: 'Food', limit: 8000 },
    { name: 'Housing', limit: 15000 },
    { name: 'Entertainment', limit: 3000 },
    { name: 'Transport', limit: 2500 },
  ]);
  const [newName, setNewName] = useState('Shopping');
  const [newLimit, setNewLimit] = useState('3000');
  const spent = (name: string) =>
    transactions
      .filter((t) => t.type === 'Expense' && t.category === name)
      .reduce((s, t) => s + t.amount, 0);
  return (
    <div className="section-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SPENDING CONTROL</p>
          <h1>Budgets</h1>
          <p className="subheading">Set limits and stay in control.</p>
        </div>
      </div>
      <div className="budget-grid">
        {limits.map((b) => {
          const value = spent(b.name);
          const percent = Math.min((value / b.limit) * 100, 100);
          return (
            <div className="panel budget-card" key={b.name}>
              <div className="panel-heading">
                <div>
                  <h3>{b.name}</h3>
                  <p>
                    {money(value)} spent of {money(b.limit)}
                  </p>
                </div>
                <span className="category-pill">
                  {Math.round((value / b.limit) * 100)}%
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${
                    percent >= 100 ? 'over-budget' : ''
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="budget-remaining">
                {value > b.limit
                  ? `${money(value - b.limit)} over budget`
                  : `${money(b.limit - value)} remaining`}
              </p>
            </div>
          );
        })}
      </div>
      <div className="panel add-budget">
        <h3>Create a budget</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const value = Number(newLimit);
            if (
              value > 0 &&
              newName.trim() &&
              !limits.some((b) => b.name === newName)
            ) {
              setLimits([...limits, { name: newName.trim(), limit: value }]);
            }
          }}
        >
          <select value={newName} onChange={(e) => setNewName(e.target.value)}>
            {[
              'Food',
              'Housing',
              'Entertainment',
              'Transport',
              'Shopping',
              'Utilities',
              'Other',
            ].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            value={newLimit}
            onChange={(e) => setNewLimit(e.target.value)}
          />
          <button className="primary-button" type="submit">
            <Plus size={17} /> Add budget
          </button>
        </form>
      </div>
    </div>
  );
}
