type Props = {
  label: string;
  value: string;
  sublabel?: string;
};

const StatCard = ({ label, value, sublabel }: Props) => (
  <div className="stat-slab">
    <p style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--gilas-gray)', fontFamily: "'Oswald', sans-serif" }}>
      {label}
    </p>
    <h2 style={{ margin: '0.5rem 0', fontSize: '2.5rem', fontFamily: "'Oswald', sans-serif", fontWeight: 700, background: 'linear-gradient(135deg, var(--gilas-red) 0%, var(--gilas-blue) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '1px' }}>{value}</h2>
    {sublabel && <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{sublabel}</p>}
  </div>
);

export default StatCard;

