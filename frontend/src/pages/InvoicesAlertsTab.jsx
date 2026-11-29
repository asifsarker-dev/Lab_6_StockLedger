import { useState } from 'react';
import { Truck, Bell, FileText } from 'lucide-react';
import api from '../api/client';

export default function InvoicesAlertsTab({ invoices, notifications, suppliers, onRefresh, userRole }) {
  const [supForm, setSupForm] = useState({ name: '', contactEmail: '', phone: '' });
  const canManage = userRole === 'Admin' || userRole === 'Manager';

  async function handleAddSupplier(e) {
    e.preventDefault();
    await api.post('/suppliers', { ...supForm, suppliedCategories: ['Hardware'] });
    setSupForm({ name: '', contactEmail: '', phone: '' });
    onRefresh();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <FileText size={18} />
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Recent Invoices</h2>
          </div>
          {invoices.map((inv) => (
            <div key={inv._id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
              <div className="mono">
                {inv.invoiceNumber} — {inv.total} BDT ({inv.paymentMethod})
              </div>
              <div style={{ color: 'var(--muted-fg)', fontSize: '0.85rem' }}>
                Strategy: {inv.strategyName}
              </div>
            </div>
          ))}
          {invoices.length === 0 && <p style={{ color: 'var(--muted-fg)' }}>No invoices yet.</p>}
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Bell size={18} />
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Notifications &amp; Low-Stock Alerts</h2>
          </div>
          {notifications.map((n) => (
            <div key={n._id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
              <span className={n.type === 'LOW_STOCK' ? 'pill pill-warn' : 'pill pill-ok'}>
                {n.type}
              </span>{' '}
              <span>{n.message}</span>
            </div>
          ))}
          {notifications.length === 0 && (
            <p style={{ color: 'var(--muted-fg)' }}>No notifications recorded yet.</p>
          )}
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <Truck size={18} />
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Registered Suppliers</h2>
        </div>

        {canManage && (
          <form onSubmit={handleAddSupplier} className="grid-3" style={{ marginBottom: '1rem' }}>
            <input
              placeholder="Supplier Name"
              value={supForm.name}
              onChange={(e) => setSupForm({ ...supForm, name: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Contact Email"
              value={supForm.contactEmail}
              onChange={(e) => setSupForm({ ...supForm, contactEmail: e.target.value })}
              required
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                placeholder="Phone"
                value={supForm.phone}
                onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })}
                required
              />
              <button type="submit" className="btn btn-primary">
                Add
              </button>
            </div>
          </form>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td>
                  <td className="mono">{s.contactEmail}</td>
                  <td className="mono">{s.phone}</td>
                </tr>
              ))}
              {suppliers.length === 0 && (
                <tr>
                  <td colSpan={3} style={{ color: 'var(--muted-fg)' }}>
                    No suppliers registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
