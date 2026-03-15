import { useState } from 'react';
import axios from 'axios';

export default function TransferPage() {
  const [receiverEmail, setReceiverEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setStatus('');
    setLoading(true);
    try {
      const res = await axios.post('/api/account/transfer', { receiverEmail, amount: Number(amount) });
      setStatus(`Transfer successful: ₹${amount} to ${receiverEmail}`);
      setReceiverEmail('');
      setAmount('');
    } catch (err) {
      setStatus(err.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Send Money</h2>
      <form onSubmit={handleTransfer}>
        <div>
          <label>Receiver Email</label>
          <input value={receiverEmail} onChange={(e) => setReceiverEmail(e.target.value)} required />
        </div>
        <div>
          <label>Amount</label>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} min="1" required />
        </div>
        <button type="submit" disabled={loading}>Send</button>
      </form>
      {loading && <p>Processing...</p>}
      {status && <p>{status}</p>}
    </div>
  );
}
