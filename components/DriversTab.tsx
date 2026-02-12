
import React, { useState } from 'react';
import { Driver } from '../types';
import { Plus, Search, Trash2, Edit2, X, Camera, AlertTriangle } from 'lucide-react';

interface DriversTabProps {
  drivers: Driver[];
  onUpdate: (drivers: Driver[]) => void;
}

const DriversTab: React.FC<DriversTabProps> = ({ drivers, onUpdate }) => {
  const [search, setSearch] = useState('');
  const [isEditing, setIsEditing] = useState<string | null>(null); // 'new' or driver.id
  const [editForm, setEditForm] = useState<Partial<Driver>>({});
  
  // Deletion state
  const [deletingDriver, setDeletingDriver] = useState<Driver | null>(null);
  const [confirmName, setConfirmName] = useState('');

  const filteredDrivers = drivers.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.truckNumber.toLowerCase().includes(search.toLowerCase())
  );

  const startEdit = (driver?: Driver) => {
    if (driver) {
      setIsEditing(driver.id);
      setEditForm({ ...driver });
    } else {
      setIsEditing('new');
      setEditForm({ id: crypto.randomUUID(), name: '', truckNumber: '', tareWeight: 0 });
    }
  };

  const closeEdit = () => {
    setIsEditing(null);
    setEditForm({});
  };

  const handleSave = () => {
    if (!editForm.name || !editForm.truckNumber) return;

    let updatedDrivers: Driver[];
    if (isEditing === 'new') {
      updatedDrivers = [...drivers, editForm as Driver];
    } else {
      updatedDrivers = drivers.map(d => d.id === isEditing ? (editForm as Driver) : d);
    }
    
    onUpdate(updatedDrivers);
    closeEdit();
  };

  const initiateDelete = (driver: Driver) => {
    setDeletingDriver(driver);
    setConfirmName('');
  };

  const confirmDelete = () => {
    if (deletingDriver && confirmName.trim() === deletingDriver.name.trim()) {
      const updatedDrivers = drivers.filter(d => d.id !== deletingDriver.id);
      onUpdate(updatedDrivers);
      setDeletingDriver(null);
      setConfirmName('');
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto pb-24">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search drivers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-900 rounded-[1.5rem] shadow-sm focus:ring-2 focus:ring-blue-500 border-none dark:text-white font-bold"
          />
        </div>
        <button 
          onClick={() => startEdit()}
          className="p-4 bg-blue-600 text-white rounded-2xl shadow-lg active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-4">
        {filteredDrivers.map(driver => (
          <div key={driver.id} className="bg-white dark:bg-gray-900 p-5 rounded-[2rem] shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-4 transition-all">
            <div className="w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center overflow-hidden border-2 border-white dark:border-gray-700 shadow-sm flex-shrink-0">
              {driver.avatar ? (
                <img src={driver.avatar} alt={driver.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-xl font-black text-blue-600 dark:text-blue-400">
                  {driver.name.charAt(0)}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-black text-lg dark:text-white truncate">{driver.name}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-bold text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-md">{driver.truckNumber}</span>
                <span className="text-xs font-black text-blue-600">{driver.tareWeight} kg</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => startEdit(driver)} 
                className="p-3 text-gray-400 hover:text-blue-500 bg-gray-50 dark:bg-gray-800 rounded-xl transition-colors"
                aria-label="Edit"
              >
                <Edit2 size={20} />
              </button>
              <button 
                onClick={() => initiateDelete(driver)} 
                className="p-3 text-gray-400 hover:text-red-500 bg-red-50 dark:bg-red-900/10 rounded-xl transition-colors"
                aria-label="Delete"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
        {filteredDrivers.length === 0 && (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-[2rem] border-2 border-dashed border-gray-100 dark:border-gray-800">
            <p className="text-gray-400 font-bold">No drivers found.</p>
          </div>
        )}
      </div>

      {/* Edit Overlay */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200] flex items-center justify-center p-6">
          <div className="bg-white dark:bg-gray-900 w-full max-w-sm rounded-[3rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black dark:text-white">
                {isEditing === 'new' ? 'Add Driver' : 'Edit Info'}
              </h2>
              <button onClick={closeEdit} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full dark:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-5">
              <div className="flex justify-center mb-8">
                <label className="relative cursor-pointer group">
                  <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden border-4 border-white dark:border-gray-700 shadow-xl">
                    {editForm.avatar ? (
                      <img src={editForm.avatar} className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-gray-300" />
                    )}
                  </div>
                  <div className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full border-2 border-white">
                    <Plus size={16} />
                  </div>
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 ml-2">Driver Name</label>
                <input 
                  type="text" 
                  value={editForm.name || ''}
                  onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 dark:text-white font-bold"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 ml-2">Truck No.</label>
                <input 
                  type="text" 
                  value={editForm.truckNumber || ''}
                  onChange={e => setEditForm({ ...editForm, truckNumber: e.target.value })}
                  className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 dark:text-white font-bold"
                  placeholder="e.g. TRK-4455"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 ml-2">Tare Weight (kg)</label>
                <input 
                  type="number" 
                  value={editForm.tareWeight || ''}
                  onChange={e => setEditForm({ ...editForm, tareWeight: Number(e.target.value) })}
                  className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 dark:text-white font-bold"
                  placeholder="0"
                />
              </div>

              <button 
                onClick={handleSave}
                className="w-full py-5 mt-6 bg-blue-600 text-white rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-transform"
              >
                Save Driver
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingDriver && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[300] flex items-center justify-center p-6">
          <div className="bg-white dark:bg-gray-900 w-full max-w-sm rounded-[3rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center mb-4">
                <AlertTriangle size={32} className="text-red-500" />
              </div>
              <h2 className="text-2xl font-black dark:text-white mb-2">Delete Driver?</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                To confirm deleting <span className="font-black text-red-500">"{deletingDriver.name}"</span>, please type their name below.
              </p>
            </div>

            <div className="space-y-4">
              <input 
                type="text" 
                value={confirmName}
                onChange={(e) => setConfirmName(e.target.value)}
                className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 border-2 border-red-100 dark:border-red-900/30 rounded-2xl focus:ring-2 focus:ring-red-500 dark:text-white font-bold text-center"
                placeholder="Type driver name"
                autoFocus
              />

              <div className="flex gap-3">
                <button 
                  onClick={() => setDeletingDriver(null)}
                  className="flex-1 py-4 font-bold text-gray-500 bg-gray-100 dark:bg-gray-800 rounded-2xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  disabled={confirmName.trim() !== deletingDriver.name.trim()}
                  onClick={confirmDelete}
                  className={`flex-1 py-4 font-black rounded-2xl shadow-lg transition-all
                    ${confirmName.trim() === deletingDriver.name.trim() 
                      ? 'bg-red-600 text-white active:scale-95' 
                      : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'}
                  `}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DriversTab;
