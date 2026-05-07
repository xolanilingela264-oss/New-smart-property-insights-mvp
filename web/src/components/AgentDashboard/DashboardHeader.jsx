export function DashboardHeader({ agent, onSignOut }) {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Agent Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Welcome back, {agent.full_name}
              {agent.agency_name && ` • ${agent.agency_name}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/find-agents"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium hidden sm:block"
            >
              My Public Profile
            </a>
            <button
              onClick={onSignOut}
              className="text-sm text-gray-600 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
