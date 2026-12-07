import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Header.css";
import logo from "../../assets/ss-logo.png";

const DEFAULT_NAV = [
  { id: "home", label: "Home", path: "/" },
  { id: "cakes", label: "Cakes", path: "/products" },
  { id: "celebrations", label: "Celebrations", path: "/celebrations" },
  { id: "login", label: "Login", path: "/login" },
];

function Logo() {
  return (
    <div className="sscf-logo">
      <img src={logo} alt="SS Cake Factory" className="sscf-logo-img" />
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.6" y2="16.6" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function Header({ active = "home" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const pathname = location.pathname;
  const activeKey =
    pathname === "/"
      ? "home"
      : pathname.startsWith("/products") || pathname.startsWith("/product")
      ? "cakes"
      : pathname === "/cart"
      ? "cart"
      : pathname === "/login"
      ? "login"
      : active;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [menuOpen]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  return (
    <>
      <header className={`sscf-header ${scrolled ? "sscf-header--scrolled" : ""}`}>
        <div className="sscf-header__container">
          <Link to="/" className="sscf-header__brand" onClick={closeMenu}>
    <Logo />
    <span className="sscf-header__brand-name">
        SS Cake Factory
    </span>
</Link>

          <nav className="sscf-header__nav">
            {DEFAULT_NAV.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                className={`sscf-header__link ${activeKey === item.id ? "active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="sscf-header__actions">
            <button
              className="sscf-header__icon"
              aria-label="Search cakes"
              onClick={() => navigate("/products#search")}
            >
              <SearchIcon />
            </button>

            <button
              className="sscf-header__menuButton"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      <nav className="sscf-mobileNav" aria-label="Mobile quick navigation">
        {DEFAULT_NAV.filter((item) => item.id === "home" || item.id === "cakes").map((item) => (
          <Link
            key={item.id}
            to={item.path}
            className={`sscf-mobileNav__item ${activeKey === item.id ? "active" : ""}`}
            onClick={closeMenu}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {menuOpen && (
        <>
          <div className="sscf-header__overlay" onClick={closeMenu} />

          <aside className="sscf-header__drawer">
            <div className="sscf-header__drawerTop">
              <Logo />
              <button
                className="sscf-header__closeButton"
                onClick={closeMenu}
                aria-label="Close menu"
              >
                <CloseIcon />
              </button>
            </div>

            <nav className="sscf-header__drawerNav">
              {DEFAULT_NAV.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`sscf-header__drawerLink ${activeKey === item.id ? "active" : ""}`}
                  onClick={closeMenu}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </>
      )}
    </>
  );
}