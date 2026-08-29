import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, Briefcase, GraduationCap, Building2, Loader2, TrendingUp, ChevronRight } from 'lucide-react';
import { getStudents } from '../services/studentService';
import { getRecruiters } from '../services/recruiterService';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { motion } from 'framer-motion';

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'];
const PIE_COLORS = ['#10b981', '#f43f5e'];

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  
  const [students, setStudents] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [studentsData, companiesData] = await Promise.all([
          getStudents(),
          getRecruiters()
        ]);
        setStudents(studentsData);
        setCompanies(companiesData);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // Compute stats
  const totalStudents = students.length;
  const placedStudents = students.filter(s => s.is_placed).length;
  const unplacedStudents = totalStudents - placedStudents;
  const placementPercentage = totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(1) : '0.0';
  
  const totalCompanies = companies.length;
  const activeDrives = companies.filter(c => c.status !== 'Drive Completed').length;

  // Chart 1: Placed vs Unplaced
  const placementData = [
    { name: 'Placed', value: placedStudents },
    { name: 'Unplaced', value: unplacedStudents }
  ];

  // Chart 2: Department-wise placement
  const deptData = useMemo(() => {
    const depts = ['CSE', 'IT', 'ECE', 'EEE', 'MECH'];
    return depts.map(dept => {
      const deptStudents = students.filter(s => s.department === dept);
      const placed = deptStudents.filter(s => s.is_placed).length;
      return {
        name: dept,
        Placed: placed,
        Unplaced: deptStudents.length - placed,
        Total: deptStudents.length
      };
    });
  }, [students]);

  // Chart 3: Company Status
  const companyStatusData = useMemo(() => {
    const statusCounts = companies.reduce((acc, curr) => {
      acc[curr.status] = (acc[curr.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.keys(statusCounts).map(key => ({
      name: key,
      value: statusCounts[key]
    }));
  }, [companies]);

  const stats = [
    { name: 'Total Students', value: totalStudents, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', delay: 0.1 },
    { name: 'Placed Students', value: placedStudents, icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50', delay: 0.2 },
    { name: 'Unplaced Students', value: unplacedStudents, icon: GraduationCap, color: 'text-rose-500', bg: 'bg-rose-50', delay: 0.3 },
    { name: 'Placement Rate', value: `${placementPercentage}%`, icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50', delay: 0.4 },
    { name: 'Total Companies', value: totalCompanies, icon: Building2, color: 'text-purple-600', bg: 'bg-purple-50', delay: 0.5 },
    { name: 'Active Drives', value: activeDrives, icon: Building2, color: 'text-orange-500', bg: 'bg-orange-50', delay: 0.6 },
  ];

  if (loading) {
    return (
      <div className="h-full flex justify-center items-center">
        <Loader2 className="animate-spin text-blue-500" size={40} />
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5 } }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      className="p-6 bg-gray-50/50 h-full overflow-y-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h2>
        <p className="text-sm text-gray-500 mt-1">Live overview of placement metrics and campus drives.</p>
      </div>
      
      {/* Top Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {stats.map((stat) => (
          <motion.div 
            key={stat.name} 
            variants={cardVariants}
            transition={{ delay: stat.delay, duration: 0.4 }}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col items-center text-center hover:shadow-md transition-shadow relative overflow-hidden group"
          >
            <div className={`p-3 rounded-full mb-3 transition-transform group-hover:scale-110 ${stat.bg} ${stat.color}`}>
              <stat.icon size={22} />
            </div>
            <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{stat.name}</p>
          </motion.div>
        ))}
      </div>
      
      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Placement Pie Chart */}
        <motion.div 
          variants={cardVariants} transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-6">Placement Status</h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={placementData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {placementData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Department Bar Chart */}
        <motion.div 
          variants={cardVariants} transition={{ delay: 0.4 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2 flex flex-col"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-6">Department-wise Placements</h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px' }} />
                <Bar dataKey="Placed" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                <Bar dataKey="Unplaced" stackId="a" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
        
        {/* Drive Status Donut */}
        <motion.div 
          variants={cardVariants} transition={{ delay: 0.5 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-800">Drive Status</h3>
            <Link to="/placement-team" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={companyStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {companyStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="middle" align="right" layout="vertical" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Companies List */}
        <motion.div 
          variants={cardVariants} transition={{ delay: 0.6 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-800">Upcoming & Active Drives</h3>
            <Link to="/recruiters" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center">
              Manage <ChevronRight size={16} />
            </Link>
          </div>
          <div className="space-y-4 overflow-y-auto max-h-[220px] pr-2 custom-scrollbar">
            {companies
              .filter(c => c.status !== 'Completed')
              .slice(0, 5)
              .map(c => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">{c.company_name}</h4>
                    <p className="text-xs text-gray-500">{c.job_role || 'General Role'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-md font-medium ${
                    c.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {c.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{c.package_ctc ? `${c.package_ctc} LPA` : 'TBD'}</p>
                </div>
              </div>
            ))}
            {companies.filter(c => c.status !== 'Completed').length === 0 && (
              <div className="text-center py-8 text-gray-500 text-sm">
                No active or upcoming drives currently.
              </div>
            )}
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
};

export default Dashboard;
