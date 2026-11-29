import { useState, useEffect, useCallback } from 'react';
import { Package, ShoppingCart, Bell, LogOut, Box } from 'lucide-react';
import api from './api/client';
import AuthPage from './pages/AuthPage';
import InventoryTab from './pages/InventoryTab';
import BillingTab from './pages/BillingTab';
import InvoicesAlertsTab from './pages/InvoicesAlertsTab';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('stockledger_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [tab, setTab] = useState('inventory');
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [prodRes, invRes, notifRes, supRes] = await Promise.all([
        api.get('/products'),
        api.get('/billing/invoices'),
        api.get('/notifications'),
        api.get('/suppliers')
      ]);
      setProducts(prodRes.data);
      setInvoices(invRes.data);
      setNotifications(notifRes.data);
      setSuppliers(supRes.data);
    } catch {
      // Handled when token expires or backend is offline
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleLogout() {
    localStorage.removeItem('stockledger_token');
    localStorage.removeItem('stockledger_user');
    setUser(null);
  }

  return (
    <div>
      <header className="app-header">
        <div className="brand">
          <Box size={22} />
          <span>StockLedger</span>
        </div>

        {user && (
          <nav className="nav-tabs" aria-label="Primary Navigation">
            <button
              type="button"
              className={`tab-btn ${tab === 'inventory' ? 'active' : ''}`}
              onClick={() => setTab('inventory')}
              data-testid="nav-inventory"
            >
              <Package size={16} /> Inventory
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'billing' ? 'active' : ''}`}
              onClick={() => setTab('billing')}
              data-testid="nav-billing"
            >
              <ShoppingCart size={16} /> POS Billing
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'alerts' ? 'active' : ''}`}
              onClick={() => setTab('alerts')}
              data-testid="nav-alerts"
            >
              <Bell size={16} /> Invoices &amp; Alerts
            </button>
            <button
              type="button"
              className="tab-btn"
              onClick={handleLogout}
              data-testid="nav-logout"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </nav>
        )}
      </header>

      {!user ? (
        <AuthPage onAuthSuccess={(loggedInUser) => setUser(loggedInUser)} />
      ) : (
        <main className="container">
          {tab === 'inventory' && (
            <InventoryTab products={products} onRefresh={loadData} userRole={user.role} />
          )}
          {tab === 'billing' && (
            <BillingTab
              products={products}
              onCheckoutSuccess={() => {
                loadData();
              }}
            />
          )}
          {tab === 'alerts' && (
            <InvoicesAlertsTab
              invoices={invoices}
              notifications={notifications}
              suppliers={suppliers}
              onRefresh={loadData}
              userRole={user.role}
            />
          )}
        </main>
      )}
    </div>
  );
}
