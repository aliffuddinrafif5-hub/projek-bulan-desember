
interface TransactionFilterProps {
  type: string;
  month: string;
  onTypeChange: (value: string) => void;
  onMonthChange: (value: string) => void;
}

function TransactionFilter({
  type,
  month,
  onTypeChange,
  onMonthChange,
}: TransactionFilterProps) {
  return (
    <div className="transaction-filter">
      <select
        value={type}
        onChange={(event) => onTypeChange(event.target.value)}
      >
        <option value="all">Semua Transaksi</option>
        <option value="income">Pemasukan</option>
        <option value="expense">Pengeluaran</option>
      </select>

      <input
        type="month"
        value={month}
        onChange={(event) => onMonthChange(event.target.value)}
      />

      <button
        type="button"
        onClick={() => {
          onTypeChange("all");
          onMonthChange("");
        }}
      >
        Reset Filter
      </button>
    </div>
  );
}

export default TransactionFilter;
