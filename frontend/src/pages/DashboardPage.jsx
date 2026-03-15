import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';

export default function DashboardPage() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(user?.balance || 0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBalance = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/api/account/balance');
        setBalance(response.data.balance);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch balance');
      } finally {
        setLoading(false);
      }
    };

    loadBalance();
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>
      {loading ? <p>Loading...</p> : <p>Current Balance: ₹{balance}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <p>Welcome, {user?.name}!</p>
    </div>
  );
}
