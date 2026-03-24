export default function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="w-full max-w-[440px] flex flex-col items-center">
        <div className="animate-pulse">
          <div className="mb-8 p-3 bg-gray-200 rounded-xl w-16 h-16 mx-auto"></div>
          <div className="h-8 bg-gray-200 rounded w-64 mb-4 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-48 mb-8 mx-auto"></div>
          <div className="h-12 bg-gray-200 rounded w-full mb-4"></div>
          <div className="h-12 bg-gray-200 rounded w-full"></div>
        </div>
      </div>
    </div>
  );
}