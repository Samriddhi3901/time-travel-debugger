import { useState } from 'react';
import { ShoppingCart, Plus, Minus, Trash2 } from 'lucide-react';

export default function DemoApp({ state, updateState, trackEvent }) {
  const [inputName, setInputName] = useState('');

  const addItem = () => {
    if (!inputName.trim()) return;
    
    trackEvent('ADD_ITEM', { name: inputName });
    
    const newItem = {
      id: Date.now(),
      name: inputName,
      quantity: 1,
      price: Math.floor(Math.random() * 50) + 10
    };
    
    updateState(prev => ({
      ...prev,
      cart: {
        ...prev.cart,
        items: [...(prev.cart?.items || []), newItem]
      }
    }));
    
    setInputName('');
  };

  const updateQuantity = (id, delta) => {
    trackEvent('UPDATE_QUANTITY', { id, delta });
    
    updateState(prev => ({
      ...prev,
      cart: {
        ...prev.cart,
        items: prev.cart.items.map(item =>
          item.id === id
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        ).filter(item => item.quantity > 0)
      }
    }));
  };

  const removeItem = (id) => {
    trackEvent('REMOVE_ITEM', { id });
    
    updateState(prev => ({
      ...prev,
      cart: {
        ...prev.cart,
        items: prev.cart.items.filter(item => item.id !== id)
      }
    }));
  };

  const clearCart = () => {
    trackEvent('CLEAR_CART', {});
    
    updateState(prev => ({
      ...prev,
      cart: {
        ...prev.cart,
        items: []
      }
    }));
  };

  const simulateError = () => {
    trackEvent('SIMULATE_ERROR', {});
    
    // This will cause an error by accessing undefined
    updateState(prev => ({
      ...prev,
      cart: undefined
    }));
    
    // This will throw an error
    setTimeout(() => {
      try {
        const items = state.cart.items; // Will fail if cart is undefined
        console.log(items);
      } catch (err) {
        console.error('Simulated error:', err);
      }
    }, 100);
  };

  const items = state?.cart?.items || [];
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-neon-purple/20 rounded-xl">
            <ShoppingCart className="text-neon-purple" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Demo Shopping Cart</h1>
            <p className="text-gray-400">Try adding items, changing quantities, or triggering errors</p>
          </div>
        </div>

        {/* Add Item */}
        <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6 mb-6 border border-gray-700">
          <div className="flex gap-3">
            <input
              type="text"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addItem()}
              placeholder="Enter item name..."
              className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-neon-blue transition-colors"
            />
            <button
              onClick={addItem}
              className="px-6 py-3 bg-gradient-to-r from-neon-blue to-neon-purple rounded-lg font-semibold hover:shadow-lg hover:shadow-neon-blue/50 transition-all"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6 mb-6 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Cart Items ({items.length})</h2>
            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg flex items-center gap-2 transition-colors"
              >
                <Trash2 size={16} />
                <span>Clear Cart</span>
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Your cart is empty. Add some items!
            </div>
          ) : (
            <div className="space-y-3">
              {items.map(item => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-700 hover:border-neon-blue/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-sm text-gray-400">${item.price} each</div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-gray-800 rounded-lg p-1">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-2 hover:bg-gray-700 rounded transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-8 text-center font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-2 hover:bg-gray-700 rounded transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="text-lg font-bold text-neon-blue w-20 text-right">
                      ${item.price * item.quantity}
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-2 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Total & Actions */}
        <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="text-2xl font-bold">Total:</div>
            <div className="text-3xl font-bold text-neon-blue">${total}</div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                trackEvent('CHECKOUT', { total, itemCount: items.length });
                alert(`Checkout: $${total}`);
              }}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-green-500/50 transition-all"
            >
              Checkout
            </button>
            <button
              onClick={simulateError}
              className="px-6 py-3 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-red-500/50 transition-all"
            >
              Simulate Error
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}