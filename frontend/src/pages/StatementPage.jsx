import { useEffect, useState } from 'react';
import axios from 'axios';

export default function StatementPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStatement = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/api/account/statement');
        setTransactions(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not fetch statement');
      } finally {
        setLoading(false);
      }
    };
    fetchStatement();
  }, []);

  return (
    <div>
      <h2>Account Statement</h2>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && !error && (
        <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Amount</th>
              <th>From</th>
              <th>To</th>
              <th>Balance After</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} style={{ color: tx.type === 'credit' ? 'green' : 'red' }}>
                <td>{new Date(tx.date).toLocaleString()}</td>
                <td>{tx.type}</td>
                <td>₹{tx.amount}</td>
                <td>{tx.sender}</td>
                <td>{tx.receiver}</td>
                <td>₹{tx.balance_after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
