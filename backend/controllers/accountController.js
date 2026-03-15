import { supabase } from '../config/supabaseClient.js';

export const getBalance = async (req, res) => {
  const userId = req.user.id;

  const { data: user, error } = await supabase
    .from('users')
    .select('id, name, email, balance')
    .eq('id', userId)
    .single();

  if (error || !user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({ balance: user.balance, user });
};

export const getStatement = async (req, res) => {
  const userId = req.user.id;

  const { data, error } = await supabase
    .from('transactions')
    .select('*, sender:sender_id ( id, name, email ), receiver:receiver_id ( id, name, email )')
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ message: 'Could not fetch statements', error });
  }

  const formatted = data.map((tx) => ({
    id: tx.id,
    date: tx.created_at,
    type: tx.transaction_type,
    amount: tx.amount,
    sender: tx.sender?.name || 'Unknown',
    receiver: tx.receiver?.name || 'Unknown',
    balance_after: tx.balance_after
  }));

  res.json(formatted);
};

export const transfer = async (req, res) => {
  const senderId = req.user.id;
  const { receiverEmail, amount } = req.body;

  if (!receiverEmail || !amount || isNaN(amount) || amount <= 0) {
    return res.status(400).json({ message: 'receiverEmail and positive numeric amount required' });
  }

  const transferAmount = Number(amount);

  const { data: sender, error: senderError } = await supabase
    .from('users')
    .select('*')
    .eq('id', senderId)
    .single();

  if (senderError || !sender) {
    return res.status(404).json({ message: 'Sender not found' });
  }

  if (sender.balance < transferAmount) {
    return res.status(400).json({ message: 'Insufficient balance' });
  }

  const { data: receiver, error: receiverError } = await supabase
    .from('users')
    .select('*')
    .eq('email', receiverEmail)
    .single();

  if (receiverError || !receiver) {
    return res.status(404).json({ message: 'Receiver not found' });
  }

  if (receiver.id === sender.id) {
    return res.status(400).json({ message: 'Cannot transfer to self' });
  }

  // Transaction update in serial style
  const newSenderBalance = Number(sender.balance) - transferAmount;
  const newReceiverBalance = Number(receiver.balance) + transferAmount;

  const { error: updateSenderError } = await supabase
    .from('users')
    .update({ balance: newSenderBalance })
    .eq('id', senderId);

  if (updateSenderError) {
    return res.status(500).json({ message: 'Sender balance update failed', error: updateSenderError });
  }

  const { error: updateReceiverError } = await supabase
    .from('users')
    .update({ balance: newReceiverBalance })
    .eq('id', receiver.id);

  if (updateReceiverError) {
    // rollback sender
    await supabase.from('users').update({ balance: sender.balance }).eq('id', senderId);
    return res.status(500).json({ message: 'Receiver balance update failed', error: updateReceiverError });
  }

  const txs = [
    {
      sender_id: senderId,
      receiver_id: receiver.id,
      amount: transferAmount,
      transaction_type: 'debit',
      balance_after: newSenderBalance
    },
    {
      sender_id: senderId,
      receiver_id: receiver.id,
      amount: transferAmount,
      transaction_type: 'credit',
      balance_after: newReceiverBalance
    }
  ];

  const { error: txError } = await supabase.from('transactions').insert(txs);

  if (txError) {
    await supabase.from('users').update({ balance: sender.balance }).eq('id', senderId);
    await supabase.from('users').update({ balance: receiver.balance }).eq('id', receiver.id);
    return res.status(500).json({ message: 'Transaction logging failed', error: txError });
  }

  res.json({ message: 'Transfer completed', transfer: { from: sender.email, to: receiver.email, amount: transferAmount, senderBalance: newSenderBalance, receiverBalance: newReceiverBalance } });
};

export const getUsers = async (req, res) => {
  const { data, error } = await supabase
    .from('users')
    .select('id, name, email, balance');

  if (error) {
    return res.status(500).json({ message: 'Could not fetch users', error });
  }

  res.json(data);
};
