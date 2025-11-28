import { LEAVE_TYPE_ALLOCATION, LEAVE_TYPES, TOTAL_LEAVE_ALLOCATION } from './leaveConfig';

const ensureLeaveCategory = (leaves = {}, type) => {
  const category = leaves[type] || {};
  return {
    quota: typeof category.quota === 'number' ? category.quota : LEAVE_TYPE_ALLOCATION[type],
    taken: typeof category.taken === 'number' ? category.taken : 0,
  };
};

const normalizeLeaveStructure = (leaves = {}) => {
  const normalized = {
    sick: ensureLeaveCategory(leaves, 'sick'),
    casual: ensureLeaveCategory(leaves, 'casual'),
    public: ensureLeaveCategory(leaves, 'public'),
  };

  return normalized;
};

const buildLeaveBreakdown = (leaves) => ({
  sick: {
    used: leaves.sick.taken,
    remaining: Math.max(leaves.sick.quota - leaves.sick.taken, 0),
    total: leaves.sick.quota,
  },
  casual: {
    used: leaves.casual.taken,
    remaining: Math.max(leaves.casual.quota - leaves.casual.taken, 0),
    total: leaves.casual.quota,
  },
  public: {
    used: leaves.public.taken,
    remaining: Math.max(leaves.public.quota - leaves.public.taken, 0),
    total: leaves.public.quota,
  },
});

const formatLogs = (logs = []) => {
  return logs.map((log, index) => {
    const timestamp = log.timestamp || log.date || log.createdAt;
    return {
      id: log.id || `${log.type || 'leave'}-${index}`,
      type: log.type || 'casual',
      date: log.date || (timestamp ? new Date(timestamp).toISOString().split('T')[0] : null),
      timestamp: timestamp || null,
      duration: log.duration || log.hours || 1,
      meta: log.meta || null,
    };
  });
};

export const formatEmployee = (employee) => {
  if (!employee) return null;

  const leaves = normalizeLeaveStructure(employee.leaves);
  const leaveBreakdown = buildLeaveBreakdown(leaves);
  const totalQuota = leaves.sick.quota + leaves.casual.quota + leaves.public.quota;
  const totalTaken = leaves.sick.taken + leaves.casual.taken + leaves.public.taken;

  return {
    id: employee.id || employee.employeeId,
    employeeId: employee.employeeId || employee.id,
    name: employee.name || 'Unknown Employee',
    designation: employee.designation || 'N/A',
    nationality: employee.nationality || employee.country || 'Not specified',
    country: employee.country || employee.nationality || 'Not specified',
    avatar:
      employee.avatar ||
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(employee.name || 'employee')}`,
    leaves,
    leaveBreakdown,
    totalLeaves: employee.totalLeaves || TOTAL_LEAVE_ALLOCATION || totalQuota,
    leavesUsed: totalTaken,
    leavesRemaining: Math.max((employee.totalLeaves || totalQuota) - totalTaken, 0),
    leaveLogs: formatLogs(employee.leaveLogs || employee.logs || []),
    createdAt: employee.createdAt || null,
    updatedAt: employee.updatedAt || null,
  };
};

export const formatEmployees = (employees = []) =>
  employees.map((employee) => formatEmployee(employee)).filter(Boolean);

export const buildLeaveSummaries = (employee) => {
  const formatted = formatEmployee(employee);
  if (!formatted) {
    return {
      taken: { sick: 0, casual: 0, public: 0 },
      remaining: { sick: 0, casual: 0, public: 0 },
    };
  }

  const taken = {};
  const remaining = {};
  LEAVE_TYPES.forEach((type) => {
    taken[type] = formatted.leaveBreakdown[type].used;
    remaining[type] = formatted.leaveBreakdown[type].remaining;
  });

  return { taken, remaining };
};
