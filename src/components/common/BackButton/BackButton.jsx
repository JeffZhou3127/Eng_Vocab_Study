import { Link } from "react-router";
import "./BackButton.css";

const BackButton = ({ to, children }) => {
  return (
    <Link className="back-button" to={to}>
      <span className="back-button__arrow" aria-hidden="true">
        ←
      </span>
      {children}
    </Link>
  );
};

export default BackButton;
