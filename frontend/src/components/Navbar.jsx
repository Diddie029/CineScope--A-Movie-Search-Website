
import { Film, Search, Heart, Menu } from "lucide-react";

export default function Navbar({ onSearch, query, setQuery }) {
  function handleSubmit(event) {
    event.preventDefault();
    onSearch();
  }

  return (
    <header className="navbar">
      <a href="/" className="brand">
        <Film size={28} />
        <span>Cine<span className="brand-accent">Scope</span></span>
      </a>

      <nav className="nav-links">
        <a href="#home">Home</a>
        <a href="#trending">Trending</a>
        <a href="#popular">Popular</a>
      </nav>

      <form className="nav-search" onSubmit={handleSubmit}>
        <Search size={19} />

        <input
          type="search"
          placeholder="Search movies..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </form>

      <div className="nav-actions">
        <button
          className="icon-button"
          title="Favorites"
          onClick={() => window.dispatchEvent(
            new Event("open-favorites")
          )}
        >
          <Heart size={21} />
        </button>

        <button className="icon-button mobile-menu" title="Menu">
          <Menu size={23} />
        </button>
      </div>
    </header>
  );
}
