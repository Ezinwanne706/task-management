'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronRight, MoreVertical, Loader2, ArrowUpDown } from 'lucide-react';

export interface ColumnDefinition<T> {
  header: string;
  key: string;
  className?: string;
  align?: 'left' | 'center' | 'right';
  // Custom cell mapping function to format output markup dynamically
  render?: (row: T) => React.ReactNode;
}

interface ActionMenuItem<T> {
  label: string;
  icon?: React.ReactNode;
  className?: string;
  onClick: (row: T) => void;
}

interface GenericTableProps<T> {
  title: string;
  data: T[];
  columns: ColumnDefinition<T>[];
  rowKey: (row: T) => string | number;
  isLoading?: boolean;
  
  // Collapsible settings
  collapsible?: boolean;
  defaultExpanded?: boolean;
  
  // Custom header utilities
  headerIcon?: React.ReactNode;
  headerRightActions?: React.ReactNode;
  
  // Row contextual action menu options
  actionMenu?: ActionMenuItem<T>[];
  
  // Clickable interactive row mechanics
  onRowClick?: (row: T) => void;
}

export default function GenericTable<T>({
  title,
  data,
  columns,
  rowKey,
  isLoading = false,
  collapsible = false,
  defaultExpanded = true,
  headerIcon,
  headerRightActions,
  actionMenu,
  onRowClick
}: GenericTableProps<T>) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [openMenuId, setOpenMenuId] = useState<string | number | null>(null);
  const [dropPos, setDropPos] = useState({ top: 0, left: 0 });
  const [selectedRow, setSelectedRow] = useState<T | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openMenuId && menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuId]);

  const toggleExpansion = () => {
    if (collapsible) setIsExpanded(!isExpanded);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8 border border-gray-200">
      {/* Table Section Header */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between select-none">
        <div className="flex items-center gap-2">
          {collapsible && (
            <button 
              onClick={toggleExpansion} 
              className="p-1 text-gray-500 hover:bg-gray-200 rounded transition-colors"
            >
              {isExpanded ? <ChevronDown size={18}/> : <ChevronRight size={18}/>}
            </button>
          )}
          {headerIcon && <div className="text-gray-600">{headerIcon}</div>}
          <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
            {title}
            <span className="bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded-full text-xs font-bold">
              {data.length}
            </span>
          </h3>
        </div>
        {headerRightActions && <div className="flex items-center gap-3">{headerRightActions}</div>}
      </div>

      {/* Main Table Interface */}
      {isExpanded && (
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse border-spacing-0">
            <thead>
              <tr className="bg-[#F9FAFB] text-xs font-bold text-[#667085] uppercase tracking-wider border-b border-gray-200">
                {columns.map((col, idx) => (
                  <th 
                    key={idx} 
                    className={`px-6 py-3.5 font-bold ${col.className || ''} ${
                      col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {col.header}
                  </th>
                ))}
                {actionMenu && <th className="px-6 py-3.5 text-right w-20">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={columns.length + (actionMenu ? 1 : 0)} className="py-12 text-center text-sm font-medium text-gray-400">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                      <span>Syncing Records...</span>
                    </div>
                  </td>
                </tr>
              ) : data.length > 0 ? (
                data.map((row) => {
                  const currentKey = rowKey(row);
                  return (
                    <tr 
                      key={currentKey} 
                      onClick={() => onRowClick && onRowClick(row)}
                      className={`transition-colors border-b border-gray-100 ${onRowClick ? 'cursor-pointer hover:bg-gray-50/80' : 'hover:bg-gray-50/40'}`}
                    >
                      {columns.map((col, cIdx) => (
                        <td 
                          key={cIdx} 
                          className={`px-6 py-4 text-sm font-medium ${col.className || ''} ${
                            col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : 'text-left'
                          }`}
                        >
                          {col.render ? col.render(row) : String((row as any)[col.key] || '')}
                        </td>
                      ))}
                      
                      {actionMenu && (
                        <td className="px-6 py-4 text-right relative" onClick={(e) => e.stopPropagation()}>
                          <button 
                            onClick={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setDropPos({ top: rect.bottom + window.scrollY, left: rect.left - 120 });
                              setSelectedRow(row);
                              setOpenMenuId(openMenuId === currentKey ? null : currentKey);
                            }}
                            className="p-1.5 text-gray-400 border border-gray-200 rounded-lg bg-white shadow-sm hover:bg-gray-50 hover:text-gray-700 transition-all"
                          >
                            <MoreVertical size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={columns.length + (actionMenu ? 1 : 0)} className="py-16 text-center text-sm text-gray-400 font-medium">
                    No records found matching current view parameters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Floating Action Menu Portal Context Map */}
      {openMenuId && selectedRow && createPortal(
        <div 
          ref={menuRef}
          style={{ position: 'absolute', top: dropPos.top + 6, left: dropPos.left, zIndex: 999 }}
          className="w-36 bg-white border border-gray-100 rounded-xl shadow-xl py-1.5 flex flex-col animate-in fade-in slide-in-from-top-1 duration-150"
        >
          {actionMenu?.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                item.onClick(selectedRow);
                setOpenMenuId(null);
              }}
              className={`w-full px-4 py-2 text-xs font-bold text-left flex items-center gap-2 transition-colors ${
                item.className || 'text-gray-700 hover:bg-gray-50'
              } ${idx > 0 ? 'border-t border-gray-50' : ''}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
}