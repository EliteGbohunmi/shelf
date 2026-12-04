import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, type = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setItems(s => [...s, { id, message, type }]);
    setTimeout(() => setItems(s => s.filter(x => x.id !== id)), 3200);
  }, []);
  return (
    <ToastContext.Provider value={{ toast: push }}>
      {children}
      <div className="toast-wrap">
        {items.map(t => <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>)}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
