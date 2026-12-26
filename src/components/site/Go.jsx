import { Link as RouterLink, NavLink as RouterNavLink } from "react-router-dom";

/** Every link inside the shop moves with a page transition. Browsers without View Transitions just change the page. */
export const Link = (props) => <RouterLink viewTransition {...props} />;
export const NavLink = (props) => <RouterNavLink viewTransition {...props} />;
