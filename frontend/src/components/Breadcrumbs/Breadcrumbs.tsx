import { Link } from "react-router-dom";
import "./Breadcrumbs.css";

export interface Crumb {
  label: string;
  to?: string;
}

function Breadcrumbs({ items }: { items: Crumb[] }) {
  const crumbs = items.filter((crumb) => crumb.label); 

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <li key={`${crumb.label}-${i}`}>
              {crumb.to && !isLast ? (
                <Link to={crumb.to}>{crumb.label}</Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined}>{crumb.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Breadcrumbs;