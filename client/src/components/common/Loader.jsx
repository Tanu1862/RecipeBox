export default function Loader({ fullPage = false }) {
  return <div className={fullPage ? "loader-wrap full" : "loader-wrap"} role="status"><span className="loader" /><span className="sr-only">Loading</span></div>;
}
