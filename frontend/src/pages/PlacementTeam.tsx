import { useState, useEffect } from 'react';
import { Building2, MapPin, Calendar, Users, Loader2, Filter } from 'lucide-react';
import { getRecruiters } from '../services/recruiterService';
import type { Recruiter } from '../services/recruiterService';

const PlacementTeam = () => {
  const [companies, setCompanies] = useState<Recruiter[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const data = await getRecruiters();
        setCompanies(data);
      } catch (err) {
        console.error('Failed to fetch companies', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  const getStatusColor = (status: string | null) => {
    switch(status) {
      case 'Cold': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'Warm': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Hot': return 'bg-red-100 text-red-700 border-red-200';
      case 'Drive Completed': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const filteredCompanies = companies.filter(c => {
    if (activeFilter === 'All') return true;
    return c.status === activeFilter;
  });

  const filters = [
    { label: 'All', value: 'All' },
    { label: 'Cold (Contacted)', value: 'Cold' },
    { label: 'Warm (In Talks)', value: 'Warm' },
    { label: 'Hot (Confirmed)', value: 'Hot' },
    { label: 'Drive Completed', value: 'Drive Completed' },
  ];

  if (loading) {
    return (
      <div className="h-full flex justify-center items-center">
        <Loader2 className="animate-spin text-blue-500" size={40} />
      </div>
    );
  }

  return (
    <div className="p-6 h-full flex flex-col overflow-y-auto bg-gray-50/50">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Company Drives Overview</h2>
          <p className="text-sm text-gray-500 mt-1">Track visiting companies, openings, and campus drive pipeline</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-200 mb-6 inline-flex flex-wrap gap-2 items-center">
        <div className="px-3 flex items-center text-gray-400 border-r border-gray-200">
          <Filter size={18} />
        </div>
        {filters.map(filter => (
          <button
            key={filter.value}
            onClick={() => setActiveFilter(filter.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeFilter === filter.value 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
        {filteredCompanies.map((company) => (
          <div key={company.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
            <div className="p-5 border-b border-gray-50 flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                  <Building2 size={18} className="text-blue-600" />
                  {company.company_name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">{company.job_role || 'General Role'}</p>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full border font-medium whitespace-nowrap ${getStatusColor(company.status)}`}>
                {company.status || 'Unknown'}
              </span>
            </div>
            
            <div className="p-5 space-y-4 flex-1">
              <div className="flex items-start gap-3 text-sm text-gray-600">
                <Calendar size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">Drive Date</p>
                  <p>{company.drive_date ? new Date(company.drive_date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) : 'To Be Announced'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm text-gray-600">
                <Users size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">Openings</p>
                  <p>{company.openings ? `${company.openings} Positions` : 'Not specified'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm text-gray-600">
                <MapPin size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">Location / Address</p>
                  <p className="line-clamp-2">{company.location || 'Not provided'}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 border-t border-gray-100 mt-auto">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Package</span>
                <span className="font-bold text-blue-700">{company.package_ctc ? `${company.package_ctc} LPA` : 'TBD'}</span>
              </div>
            </div>
          </div>
        ))}

        {filteredCompanies.length === 0 && (
          <div className="col-span-full py-12 text-center bg-white rounded-xl border border-dashed border-gray-300">
            <Filter className="mx-auto text-gray-300 mb-3" size={48} />
            <h3 className="text-lg font-medium text-gray-900">No companies found</h3>
            <p className="text-gray-500">No companies match the "{activeFilter}" filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlacementTeam;
