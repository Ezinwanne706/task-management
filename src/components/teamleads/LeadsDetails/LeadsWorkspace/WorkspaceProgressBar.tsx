'use client';

interface WorkspaceProgressBarProps {
  progress: number;
  label: string;
  completed: number;
  total: number;
  additionalText?: string;
  isPersonal?: boolean;
  showPercentageAbove?: boolean;  // New prop for overall bar
}

const WorkspaceProgressBar: React.FC<WorkspaceProgressBarProps> = ({ progress, label, completed, total, additionalText, isPersonal = false, showPercentageAbove = false }) => {
  // Determine percentage color
  const getPercentageColor = (progress: number) => {
    if (progress >= 70) return 'text-green-600';
    if (progress < 50) return 'text-red-600';
    return 'text-yellow-600';  
  };

  return (
    <div className={`mb-4 ${isPersonal ? '' : 'border border-gray-200'} rounded-lg p-2 bg-white`}>
     
      {isPersonal || showPercentageAbove ? (
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-medium">{label}</h4>
          <span className={`font-medium ${getPercentageColor(progress)}`}>{progress.toFixed(0)}%</span>
        </div>
      ) : (
        <h4 className="font-medium mb-2">{label}</h4>
      )}
      
      <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
        <div className="bg-blue-600 h-4 rounded-full" style={{ width: `${progress}%` }}></div>
      </div>
     
      {/* For overall progress bar (showPercentageAbove), only show additionalText if provided */}
      {showPercentageAbove ? (
        additionalText && <p className="text-sm text-gray-600">{additionalText}</p>
      ) : (
        <p className="text-sm text-gray-600">
          {isPersonal ? `${completed} of ${total} tasks completed` : `${completed} of ${total} tasks completed (${progress.toFixed(0)}%)`}
        </p>
      )}
    </div>
  );
};

export default WorkspaceProgressBar;