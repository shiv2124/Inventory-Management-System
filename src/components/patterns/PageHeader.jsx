import { Children, Fragment, isValidElement } from 'react';

function hasVisibleActions(actions) {
  return Children.toArray(actions).some(action => {
    if (isValidElement(action) && action.type === Fragment) return hasVisibleActions(action.props.children);
    return typeof action !== 'string' || action.trim().length > 0;
  });
}

export default function PageHeader({ title, subtitle, actions, className = '', titleClassName = '', children }) {
  const showActions = hasVisibleActions(actions);
  return <div className={`page-header ${showActions ? 'page-header-with-actions' : ''} ${className}`.trim()}>
    <div className="page-heading"><h2 className={`page-title ${titleClassName}`.trim()}>{title}</h2>{subtitle && <p className="page-subtitle">{subtitle}</p>}</div>
    {showActions && <div className="page-actions">{actions}</div>}{children}
  </div>;
}
