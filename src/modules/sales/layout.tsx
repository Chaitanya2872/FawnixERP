import React, { type ReactNode } from "react";

interface SalesLayoutProps {
  children: ReactNode;
  onCreateOrder?: () => void;
  showCreateButton?: boolean;
  title?: string;
  description?: string;
  actions?: ReactNode;
  createOrderButton?: ReactNode;
}

export const SalesLayout: React.FC<SalesLayoutProps> = ({
  children,
  onCreateOrder,
  showCreateButton = true,
  title = "Sales Orders",
  description = "Manage your sales orders and track your sales pipeline",
  actions,
  createOrderButton,
}) => {
  return (
    <div className="flex w-full min-w-0 flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
        </div>

        <div className="flex items-center gap-3">
          {actions}
          {createOrderButton}
          {showCreateButton && onCreateOrder && (
            <button
              onClick={onCreateOrder}
              className="inline-flex items-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <svg className="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Order
            </button>
          )}
        </div>
      </div>

      <div className="w-full min-w-0">{children}</div>
    </div>
  );
};

export const SalesCompactLayout: React.FC<{
  children: ReactNode;
  title?: string;
  actions?: ReactNode;
}> = ({ children, title, actions }) => {
  return (
    <div className="space-y-6">
      {(title || actions) && (
        <div className="flex items-center justify-between">
          {title && <h2 className="text-xl font-semibold text-gray-900">{title}</h2>}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
};

export default SalesLayout;
