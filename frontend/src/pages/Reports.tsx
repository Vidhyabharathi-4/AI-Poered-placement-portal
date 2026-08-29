import { useState, useEffect } from 'react';
import { FileText, Download, Loader2, Users, Briefcase } from 'lucide-react';
import { getStudents } from '../services/studentService';
import { getRecruiters } from '../services/recruiterService';

const Reports = () => {
  const [downloading, setDownloading] = useState('');

  const exportToCsv = (filename: string, rows: any[]) => {
    if (!rows || !rows.length) {
      alert('No data to export');
      return;
    }

    // Get headers
    const headers = Object.keys(rows[0]);
    
    // Convert array of objects to CSV string
    const csvContent = [
      headers.join(','),
      ...rows.map(row => 
        headers.map(header => {
          let cell = row[header] === null || row[header] === undefined ? '' : row[header];
          // Escape quotes and wrap in quotes if contains comma
          cell = String(cell).replace(/"/g, '""');
          if (cell.search(/("|,|\n)/g) >= 0) {
            cell = `"${cell}"`;
          }
          return cell;
        }).join(',')
      )
    ].join('\n');

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadStudents = async () => {
    setDownloading('students');
    try {
      const students = await getStudents();
      
      // Clean up data for report
      const reportData = students.map((s: any) => ({
        'Registration No': s.registration_number,
        'Name': s.name,
        'Department': s.department,
        'Email': s.email,
        'Phone': s.phone || '',
        'CGPA': s.cgpa || '',
        'SSLC %': s.sslc_percentage || '',
        'HSC %': s.hsc_percentage || '',
        'Placement Status': s.is_placed ? 'Placed' : 'Unplaced',
        'Company': s.placed_company || '',
        'Package (LPA)': s.placed_ctc || ''
      }));
      
      exportToCsv(`Students_Report_${new Date().toISOString().split('T')[0]}.csv`, reportData);
    } catch (err) {
      alert('Failed to generate students report.');
    } finally {
      setDownloading('');
    }
  };

  const handleDownloadRecruiters = async () => {
    setDownloading('recruiters');
    try {
      const recruiters = await getRecruiters();
      
      // Clean up data for report
      const reportData = recruiters.map((r: any) => ({
        'Company Name': r.company_name,
        'HR Name': r.recruiter_name,
        'Job Role': r.job_role || '',
        'Package (LPA)': r.package_ctc || '',
        'Openings': r.openings || 'Not Specified',
        'Drive Date': r.drive_date ? new Date(r.drive_date).toLocaleDateString() : '',
        'Status': r.status,
        'Location': r.location || '',
        'Email': r.email || '',
        'Phone': r.phone || ''
      }));
      
      exportToCsv(`Companies_Report_${new Date().toISOString().split('T')[0]}.csv`, reportData);
    } catch (err) {
      alert('Failed to generate recruiters report.');
    } finally {
      setDownloading('');
    }
  };

  return (
    <div className="p-6 h-full flex flex-col bg-gray-50/50">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800">Data Exports & Reports</h2>
        <p className="text-sm text-gray-500 mt-1">Download and export system information as CSV files</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        
        {/* Students Report Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Users size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Students Report</h3>
              <p className="text-sm text-gray-500">Full details of all registered students</p>
            </div>
          </div>
          
          <ul className="text-sm text-gray-600 mb-6 space-y-2 flex-1">
            <li>• Includes CGPA and Academic %</li>
            <li>• Includes Placement Status</li>
            <li>• Includes Contact Information</li>
          </ul>

          <button 
            onClick={handleDownloadStudents}
            disabled={downloading !== ''}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {downloading === 'students' ? (
              <><Loader2 size={18} className="animate-spin" /> Generating...</>
            ) : (
              <><Download size={18} /> Export Students Data</>
            )}
          </button>
        </div>

        {/* Recruiters Report Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
              <Briefcase size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Companies & Drives</h3>
              <p className="text-sm text-gray-500">Details of recruiting partners and visits</p>
            </div>
          </div>
          
          <ul className="text-sm text-gray-600 mb-6 space-y-2 flex-1">
            <li>• Includes Drive Dates and Status</li>
            <li>• Includes Package (LPA) and Openings</li>
            <li>• Includes HR Contact Information</li>
          </ul>

          <button 
            onClick={handleDownloadRecruiters}
            disabled={downloading !== ''}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {downloading === 'recruiters' ? (
              <><Loader2 size={18} className="animate-spin" /> Generating...</>
            ) : (
              <><Download size={18} /> Export Companies Data</>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Reports;
