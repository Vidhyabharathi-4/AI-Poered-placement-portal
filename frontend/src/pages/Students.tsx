import React, { useState, useEffect, useRef } from 'react';
import { getStudents, deleteStudent, importExcel, downloadExcelTemplate, createStudent, updateStudent } from '../services/studentService';
import type { Student } from '../types';
import { Search, Upload, Plus, Download, FileSpreadsheet, Loader2, MoreVertical, Edit2, Trash2, X, Link as LinkIcon, ExternalLink } from 'lucide-react';
import clsx from 'clsx';

const Students = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentForm, setStudentForm] = useState<Partial<Student>>({});
  const [formError, setFormError] = useState('');
  
  // Upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchStudents = async (query = '') => {
    setLoading(true);
    try {
      const data = await getStudents(0, 100, query);
      setStudents(data);
    } catch (err) {
      console.error('Failed to fetch students', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStudents(searchQuery);
  };

  const handleReset = () => {
    setSearchQuery('');
    fetchStudents('');
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await deleteStudent(id);
        setStudents(students.filter(s => s.id !== id));
      } catch (err) {
        alert('Failed to delete student');
      }
    }
  };

  const handleUploadSubmit = async () => {
    if (!uploadFile) return;
    setUploading(true);
    setUploadError('');
    setUploadResult(null);
    try {
      const result = await importExcel(uploadFile);
      setUploadResult(result);
      fetchStudents();
    } catch (err: any) {
      setUploadError(err.response?.data?.detail || 'Failed to upload Excel file');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setStudentForm(student);
    setIsStudentModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setStudentForm({});
    setIsStudentModalOpen(true);
  };

  const handleStudentFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    let finalValue: any = value;
    
    if (type === 'checkbox') {
      finalValue = (e.target as HTMLInputElement).checked;
    } else if (type === 'number') {
      finalValue = value ? Number(value) : null;
    }

    setStudentForm({ ...studentForm, [name]: finalValue });
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, studentForm);
      } else {
        await createStudent(studentForm);
      }
      setIsStudentModalOpen(false);
      fetchStudents();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || 'Failed to save student');
    }
  };

  const renderLink = (link: string | null, label: string) => {
    if (!link || link === '-') return '-';
    return (
      <a href={link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
        {label} <ExternalLink size={12} />
      </a>
    );
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Student Details</h2>
          <p className="text-sm text-gray-500 mt-1">Manage student information and records</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => { setIsUploadModalOpen(true); setUploadResult(null); setUploadError(''); setUploadFile(null); }}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm font-medium"
          >
            <FileSpreadsheet size={18} /> Upload Excel
          </button>
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
          >
            <Plus size={18} /> Add Student
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, registration, department..." 
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
            Search
          </button>
          <button type="button" onClick={handleReset} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">
            Reset
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex-1 overflow-hidden flex flex-col">
        {loading ? (
          <div className="flex-1 flex justify-center items-center">
            <Loader2 className="animate-spin text-blue-500" size={40} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[2000px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 text-xs uppercase tracking-wider">
                  <th className="p-4 font-semibold">S.No</th>
                  <th className="p-4 font-semibold">Name</th>
                  <th className="p-4 font-semibold">Reg No</th>
                  <th className="p-4 font-semibold">Department</th>
                  <th className="p-4 font-semibold">Gender</th>
                  <th className="p-4 font-semibold">Hostel / Day Scholar</th>
                  <th className="p-4 font-semibold">SSLC %</th>
                  <th className="p-4 font-semibold">HSC %</th>
                  <th className="p-4 font-semibold">UG %</th>
                  <th className="p-4 font-semibold">PG %</th>
                  <th className="p-4 font-semibold">GitHub ID</th>
                  <th className="p-4 font-semibold">LinkedIn ID</th>
                  <th className="p-4 font-semibold">Portfolio</th>
                  <th className="p-4 font-semibold">Photo</th>
                  <th className="p-4 font-semibold">Resume</th>
                  <th className="p-4 font-semibold">Self Intro Video</th>
                  <th className="p-4 font-semibold">Graduation Year</th>
                  <th className="p-4 font-semibold">Contact No</th>
                  <th className="p-4 font-semibold">Email ID</th>
                  <th className="p-4 font-semibold text-center sticky right-0 bg-gray-50 shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.1)]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {students.map((student, idx) => (
                  <tr key={student.id} className="hover:bg-blue-50/50 transition-colors group">
                    <td className="p-4 text-gray-500">{idx + 1}</td>
                    <td className="p-4 font-medium text-gray-900">{student.name}</td>
                    <td className="p-4 text-gray-600 font-mono text-xs">{student.registration_number}</td>
                    <td className="p-4 text-gray-600">{student.department}</td>
                    <td className="p-4 text-gray-600">{student.gender || '-'}</td>
                    <td className="p-4 text-gray-600">{student.accommodation || '-'}</td>
                    <td className="p-4 text-gray-600">{student.sslc_percentage ?? '-'}</td>
                    <td className="p-4 text-gray-600">{student.hsc_percentage ?? '-'}</td>
                    <td className="p-4 text-gray-600">{student.ug_percentage ?? '-'}</td>
                    <td className="p-4 text-gray-600">{student.pg_percentage ?? '-'}</td>
                    <td className="p-4">{renderLink(student.github_id ? `https://github.com/${student.github_id}` : null, 'GitHub')}</td>
                    <td className="p-4">{renderLink(student.linkedin_id ? `https://linkedin.com/in/${student.linkedin_id}` : null, 'LinkedIn')}</td>
                    <td className="p-4">{renderLink(student.portfolio_link, 'Portfolio')}</td>
                    <td className="p-4">{renderLink(student.photo_link, 'View Photo')}</td>
                    <td className="p-4">{renderLink(student.resume_link, 'Resume')}</td>
                    <td className="p-4">{renderLink(student.self_intro_video_link, 'Video')}</td>
                    <td className="p-4 text-gray-600">{student.graduation_year ?? '-'}</td>
                    <td className="p-4 text-gray-600">{student.phone || '-'}</td>
                    <td className="p-4 text-gray-600">{student.email}</td>
                    <td className="p-4 text-center sticky right-0 bg-white group-hover:bg-blue-50/50 transition-colors shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.1)]">
                      <div className="relative inline-block text-left group/dropdown">
                        <button className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                          <MoreVertical size={16} />
                        </button>
                        <div className="absolute right-0 mt-2 w-36 bg-white rounded-md shadow-lg opacity-0 invisible group-hover/dropdown:opacity-100 group-hover/dropdown:visible transition-all z-10 border border-gray-100">
                          <div className="py-1">
                            <button onClick={() => handleOpenEdit(student)} className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                              <Edit2 size={14} className="mr-2" /> Edit
                            </button>
                            <button onClick={() => handleDelete(student.id)} className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                              <Trash2 size={14} className="mr-2" /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={20} className="p-8 text-center text-gray-500">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Excel Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">Upload Excel</h3>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-600">Upload student data using the standard format.</p>
                <button onClick={downloadExcelTemplate} className="text-sm text-blue-600 hover:underline flex items-center">
                  <Download size={14} className="mr-1" /> Template
                </button>
              </div>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                <p className="text-sm font-medium text-gray-700">
                  {uploadFile ? uploadFile.name : 'Click to select Excel file'}
                </p>
                <p className="text-xs text-gray-500 mt-1">.xlsx or .xls files only</p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)} 
                  accept=".xlsx, .xls" 
                  className="hidden" 
                />
              </div>

              {uploadError && (
                <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm border border-red-100">
                  {uploadError}
                </div>
              )}

              {uploadResult && (
                <div className="bg-green-50 text-green-800 p-4 rounded-md text-sm border border-green-100">
                  <p className="font-bold mb-1">Import Summary:</p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Imported: {uploadResult.imported}</li>
                    <li>Skipped: {uploadResult.skipped}</li>
                  </ul>
                  {uploadResult.errors?.length > 0 && (
                    <div className="mt-3">
                      <p className="font-semibold text-red-700">Errors:</p>
                      <ul className="list-disc pl-5 text-red-600 max-h-32 overflow-y-auto">
                        {uploadResult.errors.map((e: any, i: number) => (
                          <li key={i}>Row {e.row}: {e.error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
              <button onClick={() => setIsUploadModalOpen(false)} className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-200 rounded-lg transition-colors">
                Cancel
              </button>
              <button 
                onClick={handleUploadSubmit} 
                disabled={!uploadFile || uploading}
                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center transition-colors"
              >
                {uploading ? <Loader2 className="animate-spin mr-2" size={18} /> : null}
                {uploading ? 'Importing...' : 'Import Students'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Student Modal */}
      {isStudentModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">{editingStudent ? 'Edit Student' : 'Add Student'}</h3>
              <button onClick={() => setIsStudentModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <form id="student-form" onSubmit={handleStudentSubmit} className="space-y-8">
                {formError && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm border border-red-100">
                    {formError}
                  </div>
                )}
                
                {/* Personal Information */}
                <section>
                  <h4 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-4 border-b pb-2">Personal Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                      <input required type="text" name="name" value={studentForm.name || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Registration Number *</label>
                      <input required type="text" name="registration_number" value={studentForm.registration_number || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Email *</label>
                      <input required type="email" name="email" value={studentForm.email || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Contact Number</label>
                      <input type="text" name="phone" value={studentForm.phone || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Department *</label>
                      <input required type="text" name="department" value={studentForm.department || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Gender</label>
                      <select name="gender" value={studentForm.gender || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500">
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Accommodation</label>
                      <select name="accommodation" value={studentForm.accommodation || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm focus:ring-blue-500 focus:border-blue-500">
                        <option value="">Select</option>
                        <option value="Hostel">Hostel</option>
                        <option value="Day Scholar">Day Scholar</option>
                      </select>
                    </div>
                  </div>
                </section>

                {/* Academic Information */}
                <section>
                  <h4 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-4 border-b pb-2">Academic Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">SSLC %</label>
                      <input type="number" step="0.01" name="sslc_percentage" value={studentForm.sslc_percentage || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">HSC %</label>
                      <input type="number" step="0.01" name="hsc_percentage" value={studentForm.hsc_percentage || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">UG %</label>
                      <input type="number" step="0.01" name="ug_percentage" value={studentForm.ug_percentage || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">PG %</label>
                      <input type="number" step="0.01" name="pg_percentage" value={studentForm.pg_percentage || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">CGPA</label>
                      <input type="number" step="0.01" name="cgpa" value={studentForm.cgpa || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Year of Study</label>
                      <input type="number" name="year_of_study" value={studentForm.year_of_study || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Year of Graduation</label>
                      <input type="number" name="graduation_year" value={studentForm.graduation_year || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                  </div>
                </section>

                {/* Online Profiles & Links */}
                <section>
                  <h4 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-4 border-b pb-2">Online Profiles & Links</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">GitHub ID</label>
                      <input type="text" name="github_id" value={studentForm.github_id || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">LinkedIn ID</label>
                      <input type="text" name="linkedin_id" value={studentForm.linkedin_id || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Portfolio Link</label>
                      <input type="text" name="portfolio_link" value={studentForm.portfolio_link || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Photo Link</label>
                      <input type="text" name="photo_link" value={studentForm.photo_link || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Resume Link</label>
                      <input type="text" name="resume_link" value={studentForm.resume_link || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-700 mb-1">Self Introduction Video Link</label>
                      <input type="text" name="self_intro_video_link" value={studentForm.self_intro_video_link || ''} onChange={handleStudentFormChange} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                  </div>
                </section>

                {/* Additional Information */}
                <section>
                  <h4 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-4 border-b pb-2">Additional Information</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Skills</label>
                      <textarea name="skills" value={studentForm.skills || ''} onChange={handleStudentFormChange} rows={2} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Projects</label>
                      <textarea name="projects" value={studentForm.projects || ''} onChange={handleStudentFormChange} rows={2} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Achievements</label>
                      <textarea name="achievements" value={studentForm.achievements || ''} onChange={handleStudentFormChange} rows={2} className="w-full px-3 py-2 border rounded-md text-sm" />
                    </div>
                  </div>
                </section>

                {/* Placement Information */}
                <section>
                  <h4 className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-4 border-b pb-2">Placement Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <div className="flex items-center">
                      <input type="checkbox" name="is_placed" id="is_placed" checked={!!studentForm.is_placed} onChange={handleStudentFormChange} className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                      <label htmlFor="is_placed" className="ml-2 block text-sm font-medium text-gray-700">Placed</label>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Placed Company</label>
                      <input type="text" name="placed_company" value={studentForm.placed_company || ''} onChange={handleStudentFormChange} disabled={!studentForm.is_placed} className="w-full px-3 py-2 border rounded-md text-sm disabled:bg-gray-100 disabled:text-gray-400" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Placed CTC</label>
                      <input type="number" step="0.01" name="placed_ctc" value={studentForm.placed_ctc || ''} onChange={handleStudentFormChange} disabled={!studentForm.is_placed} className="w-full px-3 py-2 border rounded-md text-sm disabled:bg-gray-100 disabled:text-gray-400" />
                    </div>
                  </div>
                </section>
              </form>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
              <button onClick={() => setIsStudentModalOpen(false)} type="button" className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-200 rounded-lg transition-colors">
                Cancel
              </button>
              <button type="submit" form="student-form" className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
                {editingStudent ? 'Update Student' : 'Save Student'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
