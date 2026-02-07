import React from 'react';

const AuditDataViewer = ({ data }) => {
    if (!data || Object.keys(data).length === 0) {
        return <span className="text-gray-400 italic text-xs">Sin datos técnicos adicionales.</span>;
    }

    if (data.datos_anteriores || data.datos_nuevos) {
        return <ComparisonView oldData={data.datos_anteriores} newData={data.datos_nuevos} />;
    }

    return <SimpleKeyValueView data={data} />;
};

const SimpleKeyValueView = ({ data }) => {
    return (
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 text-sm font-mono overflow-x-auto">
            <div className="grid grid-cols-1 gap-y-1">
                {Object.entries(data).map(([key, value]) => (
                    <div key={key} className="flex flex-col sm:flex-row sm:gap-2 border-b border-gray-100 last:border-0 pb-1 last:pb-0">
                        <span className="font-semibold text-gray-600 capitalize min-w-[140px] text-xs">
                            {key.replace(/_/g, ' ')}:
                        </span>
                        <span className="text-gray-800 break-all text-xs">
                            {typeof value === 'object' && value !== null 
                                ? JSON.stringify(value) 
                                : String(value)}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ComparisonView = ({ oldData = {}, newData = {} }) => {
    const allKeys = Array.from(new Set([...Object.keys(oldData || {}), ...Object.keys(newData || {})]));

    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden text-xs">
            <div className="grid grid-cols-3 bg-gray-100 font-bold p-2 border-b border-gray-200 text-gray-700 uppercase tracking-wider">
                <div className="col-span-1">Campo</div>
                <div className="col-span-1 text-red-600">Valor Anterior</div>
                <div className="col-span-1 text-green-600">Valor Nuevo</div>
            </div>
            
            <div className="divide-y divide-gray-100 bg-white max-h-60 overflow-y-auto">
                {allKeys.map((key) => {
                    const valOld = oldData ? oldData[key] : undefined;
                    const valNew = newData ? newData[key] : undefined;
                    
                    const strOld = typeof valOld === 'object' ? JSON.stringify(valOld) : String(valOld ?? '');
                    const strNew = typeof valNew === 'object' ? JSON.stringify(valNew) : String(valNew ?? '');

                    const hasChanged = strOld !== strNew;

                    if (!hasChanged) return null;

                    return (
                        <div key={key} className="grid grid-cols-3 p-2 bg-yellow-50/50 hover:bg-yellow-50">
                            <div className="font-medium text-gray-700 capitalize break-words pr-2">
                                {key.replace(/_/g, ' ')}
                            </div>
                            <div className="text-gray-500 break-words pr-2 font-mono">
                                {valOld !== undefined ? strOld : <span className="text-gray-300 italic">-</span>}
                            </div>
                            <div className="font-medium text-gray-900 break-words font-mono">
                                {valNew !== undefined ? strNew : <span className="text-gray-300 italic">-</span>}
                            </div>
                        </div>
                    );
                })}
                
                {allKeys.length === 0 && (
                    <div className="p-4 text-center text-gray-400">No hay datos comparativos disponibles.</div>
                )}
            </div>
        </div>
    );
};

export default AuditDataViewer;