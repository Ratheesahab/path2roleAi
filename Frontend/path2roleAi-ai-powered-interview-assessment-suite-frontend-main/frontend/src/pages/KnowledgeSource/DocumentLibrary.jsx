import React, { useEffect, useState } from 'react';
import { LuUpload, LuFileText, LuTrash2, LuImage, LuFile } from 'react-icons/lu';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import moment from "moment";

import DashboardLayout from '../../components/layouts/DashboardLayout';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPath';

const DocumentLibrary = () => {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);

  const fetchDocuments = async () => {
    try {
      // NOTE: Using /api/knowledge as defined in uploadRoutes
      const response = await axiosInstance.get('/api/knowledge');
      setDocuments(response.data);
    } catch (error) {
      console.error("Error fetching documents:", error);
      toast.error("Failed to load documents.");
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select a file first.");
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    const loadingToast = toast.loading("Extracting text and generating AI embeddings...");

    try {
      await axiosInstance.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      toast.success("Document processed and uploaded successfully!", { id: loadingToast });
      setFile(null);
      
      // Reset the file input
      const fileInput = document.getElementById('file-upload');
      if (fileInput) fileInput.value = '';
      
      fetchDocuments();
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error.response?.data?.message || "Failed to upload document", { id: loadingToast });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosInstance.delete(`/api/knowledge/${id}`);
      toast.success("Document deleted");
      fetchDocuments();
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete document");
    }
  };

  const getFileIcon = (fileType) => {
    if (fileType.includes('pdf')) return <LuFileText className="text-red-500" size={32} />;
    if (fileType.includes('image')) return <LuImage className="text-blue-500" size={32} />;
    if (fileType.includes('word') || fileType.includes('document')) return <LuFile className="text-blue-700" size={32} />;
    return <LuFileText className="text-gray-500" size={32} />;
  };

  return (
    <DashboardLayout>
      <div className="container mx-auto pt-6 pb-10 px-4 md:px-6 min-h-screen">
        
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-red-500">
            Knowledge Base
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Upload your notes, resumes, or context documents to personalize your AI interviews.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Upload Section */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-white dark:bg-[#1a1c23] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">Upload Document</h3>
              
              <form onSubmit={handleUpload} className="flex flex-col gap-4">
                <div className="flex items-center justify-center w-full">
                  <label htmlFor="file-upload" className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer ${file ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#0f1014] hover:bg-gray-100 dark:hover:bg-gray-900'} transition-colors`}>
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <LuUpload className={`w-8 h-8 mb-4 ${file ? 'text-orange-500' : 'text-gray-500 dark:text-gray-400'}`} />
                      {file ? (
                        <p className="text-sm text-gray-900 dark:text-white text-center px-4 break-all">{file.name}</p>
                      ) : (
                        <>
                          <p className="mb-2 text-sm text-gray-500 dark:text-gray-400 font-semibold">Click to upload or drag and drop</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">PDF, DOCX, JPG, PNG (Max 10MB)</p>
                        </>
                      )}
                    </div>
                    <input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!file || uploading}
                  className="w-full h-12 flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF9324] to-[#f97316] text-white font-bold rounded-lg shadow-md hover:shadow-orange-500/40 disabled:opacity-50 transition-all"
                >
                  {uploading ? (
                    <span className="animate-pulse">Processing...</span>
                  ) : (
                    <>
                      <LuUpload size={20} />
                      Process & Add to Knowledge Base
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>

          {/* Documents List Section */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <div className="bg-white dark:bg-[#1a1c23] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 h-full">
              <h3 className="text-lg font-semibold mb-6 text-gray-800 dark:text-gray-200 border-b pb-2 dark:border-gray-800">Your Documents</h3>
              
              {documents.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[300px] text-gray-500 text-center">
                  <LuFileText size={48} className="mb-4 text-gray-300 dark:text-gray-600" />
                  <p>No documents uploaded yet.</p>
                  <p className="text-sm mt-2">Upload materials like your resume or study notes to get highly personalized interview sessions.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {documents.map((doc, i) => (
                    <motion.div 
                      key={doc._id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start justify-between p-4 border border-gray-100 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-[#0f1014]"
                    >
                      <div className="flex items-start gap-4 overflow-hidden">
                        <div className="mt-1">
                          {getFileIcon(doc.fileType)}
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-semibold text-gray-800 dark:text-gray-200 truncate pr-2">{doc.fileName}</h4>
                          <p className="text-xs text-gray-500 mt-1">
                            {moment(doc.createdAt).format("MMM DD, YYYY")}
                          </p>
                          <span className="inline-block mt-2 px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-[10px] font-bold rounded-full uppercase tracking-wider">
                            Ready for AI
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDelete(doc._id)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-2"
                        title="Delete Document"
                      >
                        <LuTrash2 size={18} />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default DocumentLibrary;
