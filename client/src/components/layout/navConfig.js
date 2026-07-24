import {
  LuLayoutDashboard,
  LuPencilLine,
  LuFiles,
  LuCalendarDays,
  LuChartBar,
  LuUsers,
} from 'react-icons/lu';
import { ROLES } from '../../utils/constants';

/**
 * Central nav definition consumed by the Sidebar. Each item declares which
 * roles may see it — Admin implicitly gets everything an Editor/Viewer can
 * see plus admin-only items like User Management.
 */
const NAV_ITEMS = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LuLayoutDashboard,
    roles: [ROLES.ADMIN, ROLES.EDITOR, ROLES.VIEWER],
  },
  {
    label: 'Composer',
    path: '/composer',
    icon: LuPencilLine,
    roles: [ROLES.ADMIN, ROLES.EDITOR],
  },
  {
    label: 'Drafts',
    path: '/drafts',
    icon: LuFiles,
    roles: [ROLES.ADMIN, ROLES.EDITOR, ROLES.VIEWER],
  },
  {
    label: 'Calendar',
    path: '/calendar',
    icon: LuCalendarDays,
    roles: [ROLES.ADMIN, ROLES.EDITOR, ROLES.VIEWER],
  },
  {
    label: 'Analytics',
    path: '/analytics',
    icon: LuChartBar,
    roles: [ROLES.ADMIN, ROLES.EDITOR, ROLES.VIEWER],
  },
  {
    label: 'User Management',
    path: '/users',
    icon: LuUsers,
    roles: [ROLES.ADMIN],
  },
];

export default NAV_ITEMS;
