import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
 
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  pageSize?: number;
  loading?: boolean;
  onPageChange: (page: number) => void;
}
 
export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  loading = false,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;
 
  const showsRange = Boolean(totalItems && pageSize);
 
  const start = showsRange ? (currentPage - 1) * (pageSize as number) + 1 : 0;
 
  const end = showsRange
    ? Math.min(currentPage * (pageSize as number), totalItems as number)
    : 0;
 
  return (
    <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
      <p className="text-sm text-gray-500">
        {showsRange
          ? `Showing ${start}-${end} of ${totalItems}`
          : `Page ${currentPage} of ${totalPages}`}
      </p>
 
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={currentPage === 1 || loading}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
 
        <span className="text-sm font-medium">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : currentPage}
        </span>
 
        <button
          type="button"
          disabled={currentPage >= totalPages || loading}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}