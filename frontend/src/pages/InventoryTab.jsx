import { useState } from 'react';
import { Plus, RefreshCw, AlertTriangle } from 'lucide-react';
import api from '../api/client';

export default function InventoryTab({ products, onRefresh, userRole }) {
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    sku: '',
    name: '',
    category: 'Hardware',
    unitPrice: '',
    stock: '',
    reorderLevel: '5'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const canManage = userRole === 'Admin' || userRole === 'Manager';
  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
  );
  const lowCount = products.filter((p) => p.stock <= p.reorderLevel).length;

  async function handleAddProduct(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/products', {
        ...form,
        unitPrice: Number(form.unitPrice),
        stock: Number(form.stock),
        reorderLevel: Number(form.reorderLevel)
      });
      setForm({ sku: '', name: '', category: 'Hardware', unitPrice: '', stock: '', reorderLevel: '5' });
      setSuccess('Product SKU added to inventory.');
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add product');
    }
  }

  async function handleRestock(productId) {
    setError('');
    try {
      await api.post(`/products/${productId}/restock`, { quantity: 10 });
      setSuccess('Added +10 units to stock.');
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Restock failed');
    }
  }

  return (
    <div>
      <div className="grid-3">
        <div className="card">
          <div style={{ color: 'var(--muted-fg)', fontSize: '0.85rem' }}>Total Active SKUs</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 700 }}>{products.length}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--muted-fg)', fontSize: '0.85rem' }}>Low-Stock Warnings</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 700, color: '#b45309' }}>{lowCount}</div>
        </div>
        <div className="card">
          <div style={{ color: 'var(--muted-fg)', fontSize: '0.85rem' }}>Access Role</div>
          <div style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--accent)' }}>{userRole}</div>
        </div>
      </div>

      {error && (
        <div className="alert-error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}
      {success && <div className="alert-success">{success}</div>}

      {canManage && (
        <div className="card" style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Add New Product SKU</h2>
          <form onSubmit={handleAddProduct} className="grid-3" style={{ marginBottom: 0 }}>
            <div className="form-group">
              <label htmlFor="prod-sku">SKU</label>
              <input
                id="prod-sku"
                data-testid="prod-sku"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="SKU-101"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="prod-name">Product Name</label>
              <input
                id="prod-name"
                data-testid="prod-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Barcode Scanner"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="prod-cat">Category</label>
              <input
                id="prod-cat"
                data-testid="prod-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="prod-price">Unit Price (BDT)</label>
              <input
                id="prod-price"
                data-testid="prod-price"
                type="number"
                min="0"
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="prod-stock">Initial Stock</label>
              <input
                id="prod-stock"
                data-testid="prod-stock"
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} data-testid="add-product-btn">
                <Plus size={18} />
                Add Product
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="form-group" style={{ maxWidth: 360 }}>
          <label htmlFor="sku-search">Search SKU or Product Name</label>
          <input
            id="sku-search"
            data-testid="sku-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter inventory..."
          />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price (BDT)</th>
                <th>Stock</th>
                <th>Status</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id}>
                  <td className="mono">{p.sku}</td>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td className="mono">{p.unitPrice}</td>
                  <td className="mono">{p.stock}</td>
                  <td>
                    {p.stock <= p.reorderLevel ? (
                      <span className="pill pill-warn">Low Stock</span>
                    ) : (
                      <span className="pill pill-ok">In Stock</span>
                    )}
                  </td>
                  {canManage && (
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => handleRestock(p._id)}
                      >
                        <RefreshCw size={15} /> +10
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={canManage ? 7 : 6} style={{ color: 'var(--muted-fg)' }}>
                    No products match your search.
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
