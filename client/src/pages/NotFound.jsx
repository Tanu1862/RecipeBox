import { Link } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";

export default function NotFound() { return <section className="not-found section"><div className="big-number">404</div><EmptyState title="This page isn't on the menu" message="The page may have moved, or never existed." /><Link className="button" to="/">Back home</Link></section>; }
