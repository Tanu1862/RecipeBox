export default function StatsCard({label,value}){return <article className="stats-card"><span>{label}</span><strong>{value??0}</strong></article>}
