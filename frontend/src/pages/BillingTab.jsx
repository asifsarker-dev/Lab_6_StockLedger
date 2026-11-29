import { useState, useEffect } from 'react';
import { CheckCircle, AlertTriangle, ShoppingCart } from 'lucide-react';
import api from '../api/client';

export default function BillingTab({ products, onCheckoutSuccess }) {
  const [selectedId, setSelectedId] = useState('');
  const [qty, setQty] = useState(1);
  const [cart, setCart] = useState([]);
  const [pricingType, setPricingType] = useState('regular');
  const [paymentMethod, setPaymentMethod] = useState('bkash');
  const [customerEmail, setCustomerEmail] = useState('customer@example.com');
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (!selectedId && products.length > 0) {
      setSelectedId(products[0]._id);
    }
  }, [products, selectedId]);

  useEffect(() => {
    async function fetchPreview() {
      if (cart.length === 0) {
        setPreview(null);
        return;
      }
      try {
        const { data } = await api.post('/billing/preview', {
          pricingType,
          items: cart.map((c) => ({ unitPrice: c.unitPrice, quantity: c.quantity }))
        });
        setPreview(data);
      } catch {
        setPreview(null);
      }
    }
    fetchPreview();
  }, [cart, pricingType]);

  function addToCart() {
    const product = products.find((p) => p._id === selectedId);
    if (!product || qty <= 0) return;
    setError('');
    const existing = cart.find((c) => c.productId === product._id);
    if (existing) {
      setCart(
        cart.map((c) =>
          c.productId === product._id ? { ...c, quantity: c.quantity + Number(qty) } : c
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product._id,
          name: product.name,
          unitPrice: product.unitPrice,
          quantity: Number(qty)
        }
      ]);
    }
  }

  async function handleCheckout() {
    setError('');
    setReceipt(null);
    try {
      const { data } = await api.post('/checkout', {
        cartItems: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
        pricingType,
        paymentMethod,
        customerEmail
      });
      setReceipt(data);
      setCart([]);
      onCheckoutSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed');
    }
  }

  return (
    <div className="grid-2">
      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Build Invoice Cart</h2>
        {error && (
          <div className="alert-error" role="alert">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}
        {receipt && (
          <div className="alert-success" data-testid="checkout-receipt">
            <CheckCircle size={18} />
            <span>
              Invoice <strong>{receipt.invoiceNumber}</strong> paid ({receipt.total} BDT)
            </span>
          </div>
        )}

        <div className="grid-2" style={{ gap: '0.75rem' }}>
          <div className="form-group">
            <label htmlFor="cart-product">Product</label>
            <select
              id="cart-product"
              data-testid="cart-product"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.unitPrice} BDT, Stock: {p.stock})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="cart-qty">Quantity</label>
            <input
              id="cart-qty"
              data-testid="cart-qty"
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </div>
        </div>

        <button
          type="button"
          className="btn btn-slate"
          onClick={addToCart}
          data-testid="add-to-cart-btn"
          style={{ marginBottom: '1rem' }}
        >
          <ShoppingCart size={18} /> Add to Cart
        </button>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((c) => (
                <tr key={c.productId}>
                  <td>{c.name}</td>
                  <td className="mono">{c.quantity}</td>
                  <td className="mono">{c.unitPrice}</td>
                  <td className="mono">{c.unitPrice * c.quantity}</td>
                </tr>
              ))}
              {cart.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ color: 'var(--muted-fg)' }}>
                    Cart is empty.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Strategy &amp; Payment Checkout</h2>
        <div className="form-group">
          <label htmlFor="pricing-strategy">Pricing Strategy</label>
          <select
            id="pricing-strategy"
            data-testid="pricing-strategy"
            value={pricingType}
            onChange={(e) => setPricingType(e.target.value)}
          >
            <option value="regular">RegularPricingStrategy (5% VAT)</option>
            <option value="wholesale">WholesaleBulkStrategy (10% off &ge; 10 units)</option>
            <option value="promo">SeasonalPromoStrategy (15% off)</option>
            <option value="exempt">TaxExemptStrategy (0% VAT)</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="payment-method">Payment Method (Factory)</label>
          <select
            id="payment-method"
            data-testid="payment-method"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="bkash">bKash Mobile Wallet</option>
            <option value="card">Credit / Debit Card</option>
            <option value="cash">Cash Counter</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="customer-email">Customer Email (Receipt)</label>
          <input
            id="customer-email"
            data-testid="customer-email"
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
        </div>

        {preview && (
          <div style={{ margin: '1rem 0', padding: '0.85rem', background: 'var(--muted)', borderRadius: 6 }}>
            <div className="summary-row">
              <span>Subtotal</span>
              <span className="mono">{preview.subtotal} BDT</span>
            </div>
            <div className="summary-row">
              <span>Discount</span>
              <span className="mono" style={{ color: 'var(--accent)' }}>-{preview.discount} BDT</span>
            </div>
            <div className="summary-row">
              <span>VAT</span>
              <span className="mono">{preview.tax} BDT</span>
            </div>
            <div className="summary-row summary-total">
              <span>Grand Total</span>
              <span className="mono">{preview.total} BDT</span>
            </div>
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={cart.length === 0}
          onClick={handleCheckout}
          data-testid="confirm-checkout-btn"
        >
          Confirm &amp; Generate Invoice
        </button>
      </div>
    </div>
  );
}
