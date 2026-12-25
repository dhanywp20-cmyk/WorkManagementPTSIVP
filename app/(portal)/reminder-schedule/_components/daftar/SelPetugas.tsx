'use client';

export function SelPetugas({ uniqueAssignNames }: { uniqueAssignNames: string[] }) {
  return (
    <td className="px-3 py-3 border-r border-gray-200 align-middle overflow-hidden">
      <div className="flex flex-nowrap gap-0.5">
        {uniqueAssignNames.slice(0, 3).map(name => (
          <div key={name} title={name}
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
            {name?.charAt(0)?.toUpperCase() || '?'}
          </div>
        ))}
        {uniqueAssignNames.length > 3 && (
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold bg-gray-100 text-gray-600 shrink-0">+{uniqueAssignNames.length - 3}</div>
        )}
      </div>
      {uniqueAssignNames.length === 1
        ? <span className="text-[11px] font-bold text-gray-800 block mt-0.5 truncate">{uniqueAssignNames[0]}</span>
        : <span className="text-[10px] text-gray-500 mt-0.5 block">{uniqueAssignNames.length} orang</span>
      }
    </td>
  );
}
