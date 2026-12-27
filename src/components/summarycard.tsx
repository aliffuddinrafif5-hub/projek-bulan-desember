
interface SummaryCardProps {
  title: string;
  amount: number;
  icon: string;
  color: string;
}

function SummaryCard({
  title,
  amount,
  icon,
  color,
}: SummaryCardProps) {
  return (
    <div className="summary-card">
      <div className="summary-top">
        <span>{title}</span>
        <span className="summary-icon" style={{ background: color }}>
          {icon}
        </span>
      </div>

      <h2>
        Rp {amount.toLocaleString("id-ID")}
      </h2>
    </div>
  );
}

export default SummaryCard;
