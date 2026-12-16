// Sab pages yahin se hisaab ka logic use karte hain
export const TYPES = {
  LENT: { label: "You Lent Money", color: "text-green-400", sign: 1 },
  BORROWED: { label: "You Borrowed Money", color: "text-red-400", sign: -1 },
  RECEIVED: { label: "Payment Received", color: "text-blue-400", sign: -1 },
  PAID: { label: "Payment Made", color: "text-orange-400", sign: 1 },
};

export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
export const getDate = (t) => t.transactionDate || t.date;
export const getContactId = (t) => Number(t.contactId ?? t.contact?.id);

// Positive balance = samne wale se lena hai, negative = usko dena hai
export const getBalances = (transactions) => {
  const balances = {};
  transactions.forEach((t) => {
    const id = getContactId(t);
    balances[id] = (balances[id] || 0) + (TYPES[t.type]?.sign || 0) * Number(t.amount);
  });
  return balances;
};

export const getTotals = (balances) => {
  let toReceive = 0;
  let toPay = 0;
  Object.values(balances).forEach((v) => {
    if (v > 0) toReceive += v;
    else toPay -= v;
  });
  return { toReceive, toPay };
};

export const balanceText = (name, balance) => {
  if (balance > 0) return `${name} owes you ${money(balance)}`;
  if (balance < 0) return `You owe ${name} ${money(-balance)}`;
  return "All settled";
};