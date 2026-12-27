
import type { Transaction } from "../types/transaction";

interface TransactionListProps {
  transactions: Transaction[];
}

function TransactionList({ transactions }: TransactionListProps) {
  return (
    <div className="transaction-card">
      <h3>Transaksi Terbaru</h3>

      {transactions.length === 0 ? (
        <p className="empty-state">Belum ada transaksi.</p>
      ) : (
        transactions.map((transaction) => (
          <div className="transaction-item" key={transaction.id}>
            <div>
              <strong>{transaction.title}</strong>
              <p>{transaction.category} • {transaction.date}</p>
            </div>

            <strong
              className={
                transaction.type === "income" ? "income" : "expense"
              }
            >
              {transaction.type === "income" ? "+" : "-"}
              Rp {transaction.amount.toLocaleString("id-ID")}
            </strong>
          </div>
        ))
      )}
    </div>
  );
}

export default TransactionList;
