import { Link } from 'react-router-dom';

/** Internal paths ("/login") use client-side routing; "#hash" and external links stay plain anchors. */
export function A({ href = '', children, ...props }) {
  if (href.startsWith('/')) return <Link to={href} {...props}>{children}</Link>;
  return <a href={href} {...props}>{children}</a>;
}
