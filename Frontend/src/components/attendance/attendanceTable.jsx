import { useState, useMemo } from "react";
import {
  ChevronUpIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import Button from "../common/Button";
import Input from "../common/Input";
import {
  formatDate,
  getInitials,
  getDeterministicColor,
} from "../../utils/helpers";

// Status configuration with icons and colors
const STATUS_CONFIG = {
  present: {
    icon: CheckCircleIcon,
    label: "Present",
    bgClass: "bg-green-100 dark:bg-green-900/30",
    textClass: "text-green-700 dark:text-green-300",
    borderClass: "border-green-200 dark:border-green-800",
    hoverClass: "hover:bg-green-200 dark:hover:bg-green-800",
  },
  absent: {
    icon: XCircleIcon,
    label: "Absent",
    bgClass: "bg-red-100 dark:bg-red-900/30",
    textClass: "text-red-700 dark:text-red-300",
    borderClass: "border-red-200 dark:border-red-800",
    hoverClass: "hover:bg-red-200 dark:hover:bg-red-800",
  },
  late: {
    icon: ClockIcon,
    label: "Late",
    bgClass: "bg-yellow-100 dark:bg-yellow-900/30",
    textClass: "text-yellow-700 dark:text-yellow-300",
    borderClass: "border-yellow-200 dark:border-yellow-800",
    hoverClass: "hover:bg-yellow-200 dark:hover:bg-yellow-800",
  },
  excused: {
    icon: QuestionMarkCircleIcon,
    label: "Excused",
    bgClass: "bg-blue-100 dark:bg-blue-900/30",
    textClass: "text-blue-700 dark:text-blue-300",
    borderClass: "border-blue-200 dark:border-blue-800",
    hoverClass: "hover:bg-blue-200 dark:hover:bg-blue-800",
  },
};

const SortIcon = ({ columnKey, sortConfig }) => {
  if (sortConfig.key !== columnKey) {
    return (
      <ChevronUpIcon className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100" />
    );
  }
  return sortConfig.direction === "asc" ? (
    <ChevronUpIcon className="w-4 h-4 text-blue-600" />
  ) : (
    <ChevronDownIcon className="w-4 h-4 text-blue-600" />
  );
};

const StatusBadge = ({ status, className = "" }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.absent;
  const Icon = config.icon;

  return (
    <span
      className={`
      inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium
      ${config.bgClass} ${config.textClass} ${className}
    `}
    >
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  );
};

export default function AttendanceTable({
  records = [],
  onUpdateStatus,
  isEditable = false,
  showFilters = true,
  showDatePicker = true,
  selectedDate,
  onDateChange,
  title = "Attendance Records",
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({
    key: "student",
    direction: "asc",
  });
  const [editingId, setEditingId] = useState(null);
  const [tempStatus, setTempStatus] = useState(null);

  // ✅ Use selectedDate to make ESLint happy - create a default if not provided
  const displayDate = selectedDate || new Date().toISOString().split("T")[0];

  // Calculate summary statistics
  const stats = useMemo(() => {
    const total = records.length;
    const present = records.filter((r) => r.status === "present").length;
    const absent = records.filter((r) => r.status === "absent").length;
    const late = records.filter((r) => r.status === "late").length;
    const excused = records.filter((r) => r.status === "excused").length;

    return {
      total,
      present,
      absent,
      late,
      excused,
      attendanceRate:
        total > 0 ? Math.round(((present + late) / total) * 100) : 0,
    };
  }, [records]);

  // Filter and sort records
  const filteredRecords = useMemo(() => {
    let filtered = [...records];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (record) =>
          record.student?.name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          record.student?.email
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((record) => record.status === statusFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortConfig.key) {
        case "student":
          aValue = a.student?.name || "";
          bValue = b.student?.name || "";
          break;
        case "status":
          aValue = a.status || "";
          bValue = b.status || "";
          break;
        case "date":
          aValue = new Date(a.date || a.createdAt).getTime();
          bValue = new Date(b.date || b.createdAt).getTime();
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [records, searchTerm, statusFilter, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleStatusUpdate = (recordId, newStatus) => {
    if (onUpdateStatus) {
      onUpdateStatus(recordId, newStatus);
      setEditingId(null);
      setTempStatus(null);
    }
  };

  return (
    <div className="overflow-hidden bg-white shadow-lg dark:bg-gray-800 rounded-xl">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {title}
          </h2>

          {/* Stats Cards */}
          <div className="flex gap-3">
            <div className="px-3 py-2 text-center bg-green-100 rounded-lg dark:bg-green-900/30">
              <p className="text-xs text-green-600 dark:text-green-400">
                Present
              </p>
              <p className="text-lg font-bold text-green-700 dark:text-green-300">
                {stats.present}
              </p>
            </div>
            <div className="px-3 py-2 text-center bg-red-100 rounded-lg dark:bg-red-900/30">
              <p className="text-xs text-red-600 dark:text-red-400">Absent</p>
              <p className="text-lg font-bold text-red-700 dark:text-red-300">
                {stats.absent}
              </p>
            </div>
            <div className="px-3 py-2 text-center bg-yellow-100 rounded-lg dark:bg-yellow-900/30">
              <p className="text-xs text-yellow-600 dark:text-yellow-400">
                Late
              </p>
              <p className="text-lg font-bold text-yellow-700 dark:text-yellow-300">
                {stats.late}
              </p>
            </div>
            <div className="px-3 py-2 text-center text-white bg-blue-600 rounded-lg">
              <p className="text-xs text-blue-100">Rate</p>
              <p className="text-lg font-bold">{stats.attendanceRate}%</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-50">
              <Input
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={MagnifyingGlassIcon}
                size="sm"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
                <option value="excused">Excused</option>
              </select>

              {showDatePicker && (
                <input
                  type="date"
                  value={selectedDate || displayDate} // ✅ Using selectedDate here
                  onChange={(e) => onDateChange?.(e.target.value)}
                  className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700/50">
            <tr>
              <th
                className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase cursor-pointer dark:text-gray-400 group"
                onClick={() => handleSort("student")}
              >
                <div className="flex items-center gap-1">
                  Student
                  <SortIcon columnKey="student" sortConfig={sortConfig} />
                </div>
              </th>
              <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase dark:text-gray-400">
                Email / ID
              </th>
              <th
                className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase cursor-pointer dark:text-gray-400 group"
                onClick={() => handleSort("status")}
              >
                <div className="flex items-center gap-1">
                  Status
                  <SortIcon columnKey="status" sortConfig={sortConfig} />
                </div>
              </th>
              <th
                className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase cursor-pointer dark:text-gray-400 group"
                onClick={() => handleSort("date")}
              >
                <div className="flex items-center gap-1">
                  Date/Time
                  <SortIcon columnKey="date" sortConfig={sortConfig} />
                </div>
              </th>
              {isEditable && (
                <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-gray-500 uppercase dark:text-gray-400">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredRecords.length === 0 ? (
              <tr>
                <td
                  colSpan={isEditable ? 5 : 4}
                  className="px-6 py-12 text-center"
                >
                  <div className="flex flex-col items-center">
                    <FunnelIcon className="w-12 h-12 mb-3 text-gray-400" />
                    <p className="mb-2 text-gray-500 dark:text-gray-400">
                      No attendance records found
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                      Try adjusting your filters or add new records
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredRecords.map((record) => {
                const studentColor = getDeterministicColor(
                  record.student?._id || record.student
                );
                const isEditing = editingId === record._id;

                return (
                  <tr
                    key={record._id}
                    className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  >
                    {/* Student Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`
                          w-8 h-8 rounded-lg flex items-center justify-center text-white font-semibold text-sm
                          bg-${studentColor}-500
                        `}
                        >
                          {getInitials(record.student?.name)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {record.student?.name || "Unknown Student"}
                          </p>
                          {record.notes && (
                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              {record.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {record.student?.email || "N/A"}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">
                        ID: {record.student?._id?.slice(-6) || "N/A"}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <div className="flex gap-2">
                          {Object.entries(STATUS_CONFIG).map(
                            ([key, config]) => {
                              const Icon = config.icon;
                              return (
                                <button
                                  key={key}
                                  onClick={() =>
                                    handleStatusUpdate(record._id, key)
                                  }
                                  onMouseEnter={() => setTempStatus(key)}
                                  onMouseLeave={() => setTempStatus(null)}
                                  className={`
                                  p-2 rounded-lg transition-all duration-200
                                  ${
                                    tempStatus === key || record.status === key
                                      ? `${config.bgClass} ${config.borderClass} border-2 scale-110`
                                      : "bg-gray-100 dark:bg-gray-700 hover:scale-105"
                                  }
                                `}
                                  title={config.label}
                                >
                                  <Icon
                                    className={`w-4 h-4 ${config.textClass}`}
                                  />
                                </button>
                              );
                            }
                          )}
                        </div>
                      ) : (
                        <StatusBadge status={record.status} />
                      )}
                    </td>

                    {/* Date/Time */}
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-900 dark:text-white">
                        {formatDate(record.date || record.createdAt)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {record.checkInTime
                          ? `Check-in: ${formatDate(record.checkInTime, {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}`
                          : ""}
                      </p>
                    </td>

                    {/* Actions */}
                    {isEditable && (
                      <td className="px-6 py-4 text-right">
                        {isEditing ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingId(record._id)}
                          >
                            Edit
                          </Button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 dark:bg-gray-700/50 dark:border-gray-700">
        <div className="flex items-center justify-between text-sm">
          <p className="text-gray-600 dark:text-gray-400">
            Showing {filteredRecords.length} of {records.length} records
          </p>

          <div className="flex items-center gap-4">
            {/* Status Legend */}
            <div className="flex gap-3">
              {Object.entries(STATUS_CONFIG).map(([key, config]) => {
                const Icon = config.icon;
                return (
                  <div key={key} className="flex items-center gap-1">
                    <Icon className={`w-4 h-4 ${config.textClass}`} />
                    <span className="text-xs text-gray-600 dark:text-gray-400">
                      {config.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {onUpdateStatus && (
              <Button
                size="sm"
                variant="outline"
                icon={ArrowPathIcon}
                onClick={() => window.location.reload()}
              >
                Refresh
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Additional helper component for bulk actions
export const BulkAttendanceActions = ({ onMarkAll, selectedDate }) => {
  const [status, setStatus] = useState("present");

  return (
    <div className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        Mark all as:
      </span>

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="px-3 py-1.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm"
      >
        <option value="present">Present</option>
        <option value="absent">Absent</option>
        <option value="late">Late</option>
        <option value="excused">Excused</option>
      </select>

      <Button size="sm" variant="primary" onClick={() => onMarkAll(status)}>
        Apply to All
      </Button>
    </div>
  );
};
