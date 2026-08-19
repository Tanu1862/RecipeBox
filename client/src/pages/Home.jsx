import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FiBookmark, FiHeart, FiUsers } from "react-icons/fi";

export default function Home() {
  const authenticated = useSelector((state) => state.auth.isAuthenticated);
  return <>
    <section className="hero"><div className="hero-copy"><span className="eyebrow">Your recipes. Your people.</span><h1>A home for every recipe you <em>love.</em></h1><p>RecipeBox is the social recipe space where food lovers share inspiration and make everyday cooking feel special.</p><div className="hero-actions">{authenticated ? <Link className="button" to="/profile">View your profile</Link> : <><Link className="button" to="/register">Start your collection</Link><Link className="button secondary" to="/login">Sign in</Link></>}</div></div><div className="hero-art" aria-hidden="true"><div className="plate">🍝</div><div className="note">Made with love <span>♥</span></div></div></section>
    <section className="features section"><div className="section-heading"><span className="eyebrow">Coming together</span><h2>Everything foodies need, in one beautiful place.</h2></div><div className="feature-grid"><article><FiHeart /><h3>Share inspiration</h3><p>Build a profile that celebrates your cooking story.</p></article><article><FiBookmark /><h3>Keep favorites</h3><p>Your future cookbook will be organized and close at hand.</p></article><article><FiUsers /><h3>Find your people</h3><p>Connect around the meals and flavors you love.</p></article></div></section>
  </>;
}
