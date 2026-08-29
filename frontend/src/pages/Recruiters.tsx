import { useState, useEffect } from 'react';
import { Briefcase, Plus, Edit2, Trash2, X, Loader2, Search, Filter } from 'lucide-react';
import { getRecruiters, createRecruiter, updateRecruiter, deleteRecruiter } from '../services/recruiterService';
import type { Recruiter } from '../services/recruiterService';

const Recruiters = () => {
  const [recruiters, setRecruiters] = useState<Recruiter[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecruiter, setEditingRecruiter] = useState<Recruiter | null>(null);
  const [formData, setFormData] = useState<Partial<Recruiter>>({});
  const [formError, setFormError] = useState('');
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchRecruiters = async () => {
    setLoading(true);
    try {
      const data = await getRecruiters();
      setRecruiters(data);
    } catch (err) {
      console.error('Failed to fetch recruiters', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruiters();
  }, []);

  const handleOpenAdd = () => {
    setEditingRecruiter(null);
    setFormData({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (recruiter: Recruiter) => {
    setEditingRecruiter(recruiter);
    setFormData(recruiter);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this company/recruiter?')) {
      try {
        await deleteRecruiter(id);
        setRecruiters(recruiters.filter((r) => r.id !== id));
      } catch (err) {
        alert('Failed to delete recruiter');
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: name === 'package_ctc' ? parseFloat(value) : value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    try {
      // Clean up datetime for backend if needed
      let submitData = { ...formData };
      if (submitData.drive_date && submitData.drive_date.length === 10) {
        submitData.drive_date = `${submitData.drive_date}T00:00:00`;
      }

      if (editingRecruiter) {
        await updateRecruiter(editingRecruiter.id, submitData);
      } else {
        await createRecruiter(submitData);
      }
      setIsModalOpen(false);
      fetchRecruiters();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'Failed to save company details');
    }
  };

  const filteredRecruiters = recruiters.filter(r => {
    const matchesSearch = (r.company_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
                          (r.job_role?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string | null) => {
    switch(status) {
      case 'Cold': return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">Cold</span>;
      case 'Warm': return <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">Warm</span>;
      case 'Hot': return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">Hot</span>;
      case 'Drive Completed': return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Drive Completed</span>;
      default: return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">{status || 'Unknown'}</span>;
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Companies & Drives</h2>
          <p className="text-sm text-gray-500 mt-1">Manage recruiting companies, LPA, and drive status</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
        >
          <Plus size={18} /> Add Company
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-full max-w-md">
          <Search className="text-gray-400 mr-2" size={18} />
          <input 
            type="text"
            placeholder="Search by company or role..."
            className="bg-transparent border-none outline-none text-sm w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-gray-400" />
          <span className="text-sm font-medium text-gray-700">Status:</span>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="All">All Drives</option>
            <option value="Cold">Cold</option>
            <option value="Warm">Warm</option>
            <option value="Hot">Hot</option>
            <option value="Drive Completed">Drive Completed</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex-1 overflow-hidden flex flex-col">
        {loading ? (
          <div className="flex-1 flex justify-center items-center">
            <Loader2 className="animate-spin text-blue-500" size={40} />
          </div>
        ) : filteredRecruiters.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Briefcase className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="text-lg font-medium text-gray-900">No companies found</h3>
              <p className="text-sm text-gray-500 mt-1">Try adjusting filters or add a new company.</p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-xs uppercase tracking-wider">
                  <th className="p-4 font-semibold">Company</th>
                  <th className="p-4 font-semibold">Role</th>
                  <th className="p-4 font-semibold">Package (LPA)</th>
                  <th className="p-4 font-semibold">Location</th>
                  <th className="p-4 font-semibold">Drive Date</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredRecruiters.map((r) => (
                  <tr key={r.id} className="hover:bg-blue-50/50 transition-colors">
                    <td className="p-4 font-medium text-gray-900">
                      <div>{r.company_name}</div>
                      <div className="text-xs text-gray-500 font-normal">{r.recruiter_name} • {r.phone}</div>
                    </td>
                    <td className="p-4 text-gray-700">{r.job_role || '-'}</td>
                    <td className="p-4 text-gray-700 font-medium">
                      {r.package_ctc ? `${r.package_ctc} LPA` : '-'}
                    </td>
                    <td className="p-4 text-gray-600">{r.location || '-'}</td>
                    <td className="p-4 text-gray-600">
                      {r.drive_date ? new Date(r.drive_date).toLocaleDateString() : '-'}
                    </td>
                    <td className="p-4">
                      {getStatusBadge(r.status)}
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => handleOpenEdit(r)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-blue-50 mr-2">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(r.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b flex justify-between items-center sticky top-0 bg-white rounded-t-xl z-10">
              <h3 className="text-lg font-bold text-gray-800">{editingRecruiter ? 'Edit Company' : 'Add Company'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="recruiter-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formError && (
                  <div className="col-span-1 md:col-span-2 bg-red-50 text-red-700 p-3 rounded-md text-sm border border-red-100">
                    {formError}
                  </div>
                )}
                
                <div className="col-span-1 md:col-span-2">
                  <h4 className="text-sm font-bold text-gray-700 border-b pb-2 mb-3">Company Details</h4>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                  <input required type="text" name="company_name" value={formData.company_name || ''} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location / Address</label>
                  <input type="text" name="location" value={formData.location || ''} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>

                <div className="col-span-1 md:col-span-2 mt-2">
                  <h4 className="text-sm font-bold text-gray-700 border-b pb-2 mb-3">Drive Details</h4>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Job Role</label>
                  <input type="text" name="job_role" value={formData.job_role || ''} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Package (LPA)</label>
                  <input type="number" step="0.1" name="package_ctc" value={formData.package_ctc || ''} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Drive Date</label>
                  <input type="date" name="drive_date" value={formData.drive_date ? formData.drive_date.substring(0, 10) : ''} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select name="status" value={formData.status || 'Cold'} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500 bg-white">
                    <option value="Cold">Cold (Contacted)</option>
                    <option value="Warm">Warm (In Talks)</option>
                    <option value="Hot">Hot (Confirmed)</option>
                    <option value="Drive Completed">Drive Completed</option>
                  </select>
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Eligibility Criteria</label>
                  <input type="text" name="eligibility" value={formData.eligibility || ''} onChange={handleChange} placeholder="e.g. 60% across 10th, 12th, UG" className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>

                <div className="col-span-1 md:col-span-2 mt-2">
                  <h4 className="text-sm font-bold text-gray-700 border-b pb-2 mb-3">Contact Person (HR)</h4>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Recruiter / HR Name *</label>
                  <input required type="text" name="recruiter_name" value={formData.recruiter_name || ''} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input type="text" name="phone" value={formData.phone || ''} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" name="email" value={formData.email || ''} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                </div>

              </form>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3 rounded-b-xl sticky bottom-0 z-10">
              <button onClick={() => setIsModalOpen(false)} type="button" className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-200 rounded-lg transition-colors">
                Cancel
              </button>
              <button type="submit" form="recruiter-form" className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                {editingRecruiter ? 'Update Company' : 'Save Company'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Recruiters;
