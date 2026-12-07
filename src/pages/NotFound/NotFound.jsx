import { Link } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  return (
    <section className="not-found">
      <h1 className="not-found__title">404</h1>
      <p className="not-found__text">Page not found.</p>
      <Link className="not-found__link" to="/">
        Go back home
      </Link>
    </section>
  );
}

export default NotFound;