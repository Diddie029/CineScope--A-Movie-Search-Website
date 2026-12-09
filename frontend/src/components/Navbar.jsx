import { useState } from "react";
import { Film, Search, Heart, Menu, X } from "lucide-react";

export default function Navbar({
  onSearch,
  onNavigate,
  query,
  setQuery
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  function handleSubmit(event) {
    onSearch(event);
    setMenuOpen(false);
  }

  function openFavorites() {
    window.dispatchEvent(new Event("open-favorites"));
    setMenuOpen(false);
  }

  function navigateTo(event, sectionId) {
    event.preventDefault();
    onNavigate(sectionId);
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <a
        href="#home"
        className="brand"
        onClick={(event) => navigateTo(event, "home")}
      >
        <Film size={28} aria-hidden="true" />
        <span>Cine<span className="brand-accent">Scope</span></span>
      </a>

      <nav
        className={`nav-links${menuOpen ? " is-open" : ""}`}
        id="primary-navigation"
        aria-label="Main navigation"
      >
        <a href="#home" onClick={(event) => navigateTo(event, "home")}>Home</a>
        <a href="#trending" onClick={(event) => navigateTo(event, "trending")}>
          Trending
        </a>
        <a href="#popular" onClick={(event) => navigateTo(event, "popular")}>
          Popular
        </a>
        <button className="mobile-favorites-link" onClick={openFavorites}>
          <Heart size={16} />
          Favorites
        </button>
      </nav>

      <form className="nav-search" onSubmit={handleSubmit} role="search">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          placeholder="Search movies..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search movies"
        />
        {query && (
          <button
            className="clear-search"
            type="button"
            aria-label="Clear search"
            title="Clear search"
            onClick={() => setQuery("")}
          >
            <X size={15} />
          </button>
        )}
      </form>

      <div className="nav-actions">
        <button
          className="icon-button favorites-nav-button"
          aria-label="Open favorites"
          title="Favorites"
          onClick={openFavorites}
        >
          <Heart size={20} />
          <span>Favorites</span>
        </button>

        <button
          className="icon-button mobile-menu"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={23} />}
        </button>
      </div>
    </header>
  );
}
