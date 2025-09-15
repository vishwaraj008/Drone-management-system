import type { ReactNode } from "react";


// Named Export
export function PageContainer({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-900 p-6 overflow-y-auto">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-6">
        {title}
      </h2>
      {children}
    </div>
  );
}
