export const PRIVILEGED_ROLES = ['staff', 'admin', 'management'];

export const isPrivilegedUser = (user) => PRIVILEGED_ROLES.includes(user?.role);

export const getStaffDepartment = (user) => {
    if (user?.role !== 'staff') return null;
    return user?.department === 'stationery' ? 'stationery' : 'canteen';
};

export const getStaffDashboardPath = (user) => {
    if (user?.role === 'staff') {
        if (getStaffDepartment(user) === 'stationery') {
            return '/unimart/staff/stationery-dashboard';
        }

        return '/unimart/staff/canteen-dashboard';
    }

    // Admin/management default dashboard entry point
    return '/unimart/staff/canteen-dashboard';
};

export const getDashboardMeta = (department) => {
    if (department === 'stationery') {
        return {
            title: 'UniMart Stationery Staff Dashboard',
            subtitle: 'Manage stationery inventory and stationery-related complaints.',
            category: 'stationery',
            routePath: '/unimart/staff/stationery-dashboard',
            sectionLabel: 'Stationery'
        };
    }

    return {
        title: 'UniMart Canteen Staff Dashboard',
        subtitle: 'Manage food and beverage inventory and canteen complaints.',
        category: 'food',
        routePath: '/unimart/staff/canteen-dashboard',
        sectionLabel: 'Canteen'
    };
};
