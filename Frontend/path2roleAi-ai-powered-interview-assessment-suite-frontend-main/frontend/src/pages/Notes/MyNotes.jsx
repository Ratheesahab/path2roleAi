import React, { useEffect, useState, useMemo } from 'react';
import { LuPlus, LuTrash2, LuSave, LuPencil } from 'react-icons/lu';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import SimpleMdeReact from "react-simplemde-editor";
import "easymde/dist/easymde.min.css";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import moment from "moment";

import DashboardLayout from '../../components/layouts/DashboardLayout';
import Modal from '../../components/Modal';
import DeleteAlertContent from '../../components/DeleteAlertContent';

import axiosInstance from '../../utils/axiosInstance';

const MyNotes = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [editTopic, setEditTopic] = useState("");

  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [newTopic, setNewTopic] = useState("");
  const [openDeleteAlert, setOpenDeleteAlert] = useState({ open: false, data: null });

  const fetchNotes = async () => {
    try {
      const response = await axiosInstance.get('/api/notes');
      setNotes(response.data);
      if (response.data.length > 0 && !selectedNote) {
        setSelectedNote(response.data[0]);
      } else if (selectedNote) {
        // Refresh selected note
        const refreshed = response.data.find(n => n._id === selectedNote._id);
        setSelectedNote(refreshed || response.data[0]);
      }
    } catch (error) {
      console.error("Error fetching notes:", error);
      toast.error("Failed to load notes");
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!newTopic.trim()) {
      toast.error("Please enter a topic");
      return;
    }
    
    try {
      const response = await axiosInstance.post('/api/notes', {
        topic: newTopic,
        content: `# ${newTopic}\nStart taking your notes here...`
      });
      toast.success("Note created");
      setOpenCreateModal(false);
      setNewTopic("");
      fetchNotes();
      setSelectedNote(response.data);
      setIsEditing(true);
      setEditContent(response.data.content);
      setEditTopic(response.data.topic);
    } catch (error) {
      console.error("Create note error:", error);
      toast.error("Failed to create note");
    }
  };

  const handleSaveEdit = async () => {
    try {
      if (!selectedNote) return;
      
      const response = await axiosInstance.put(`/api/notes/${selectedNote._id}`, {
        topic: editTopic,
        content: editContent
      });
      
      toast.success("Note saved successfully");
      setIsEditing(false);
      fetchNotes();
      setSelectedNote(response.data);
    } catch (error) {
      console.error("Save note error:", error);
      toast.error("Failed to save note");
    }
  };

  const handleDeleteNote = async (note) => {
    try {
      await axiosInstance.delete(`/api/notes/${note._id}`);
      toast.success("Note deleted");
      setOpenDeleteAlert({ open: false, data: null });
      if (selectedNote?._id === note._id) {
        setSelectedNote(null);
      }
      fetchNotes();
    } catch (error) {
      console.error("Delete note error:", error);
      toast.error("Failed to delete note");
    }
  };

  const startEditing = () => {
    setEditContent(selectedNote.content);
    setEditTopic(selectedNote.topic);
    setIsEditing(true);
  };

  const editorOptions = useMemo(() => {
    return {
      autofocus: true,
      spellChecker: false,
      placeholder: "Write your technical notes here...",
    };
  }, []);

  return (
    <DashboardLayout>
      <div className="container mx-auto pt-6 pb-10 px-4 md:px-6 min-h-[90vh] flex flex-col md:flex-row gap-6">
        
        {/* Sidebar for Notes List */}
        <div className="w-full md:w-1/3 lg:w-1/4 flex flex-col bg-white dark:bg-[#1a1c23] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden h-full">
          <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
            <h2 className="font-bold text-gray-800 dark:text-gray-200">My Notes</h2>
            <button 
              onClick={() => setOpenCreateModal(true)}
              className="p-2 bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-lg hover:bg-orange-200 dark:hover:bg-orange-500/30 transition-colors"
            >
              <LuPlus size={20} />
            </button>
          </div>
          
          <div className="overflow-y-auto flex-1 h-[600px]">
            {notes.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <p>No notes found.</p>
                <p className="text-sm mt-2">Create notes on topics to improve AI context.</p>
              </div>
            ) : (
              <ul>
                {notes.map(note => (
                  <li 
                    key={note._id}
                    onClick={() => {
                        setSelectedNote(note);
                        setIsEditing(false);
                    }}
                    className={`p-4 border-b border-gray-50 dark:border-gray-800/50 cursor-pointer transition-colors ${selectedNote?._id === note._id ? 'bg-orange-50 dark:bg-orange-900/10 border-l-4 border-l-orange-500' : 'hover:bg-gray-50 dark:hover:bg-gray-800/40 border-l-4 border-l-transparent'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="overflow-hidden">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-200 truncate">{note.topic}</h4>
                        <p className="text-xs text-gray-400 mt-1">{moment(note.updatedAt).fromNow()}</p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenDeleteAlert({ open: true, data: note });
                        }}
                        className="text-gray-400 hover:text-red-500 mt-1"
                      >
                        <LuTrash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Note Editor / Viewer Area */}
        <div className="flex-1 bg-white dark:bg-[#1a1c23] rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden h-full flex flex-col">
          {selectedNote ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                {isEditing ? (
                  <input 
                    type="text" 
                    value={editTopic} 
                    onChange={(e) => setEditTopic(e.target.value)}
                    className="bg-white dark:bg-[#0f1014] border border-gray-300 dark:border-gray-700 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-orange-500 w-1/2 font-semibold text-gray-800 dark:text-gray-200"
                  />
                ) : (
                  <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">{selectedNote.topic}</h2>
                )}
                
                <div>
                  {isEditing ? (
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setIsEditing(false)}
                            className="flex items-center gap-2 px-4 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleSaveEdit}
                            className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition-colors text-sm font-medium shadow-sm"
                        >
                            <LuSave size={16} /> Save
                        </button>
                    </div>
                  ) : (
                    <button 
                      onClick={startEditing}
                      className="flex items-center gap-2 px-4 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
                    >
                      <LuPencil size={16} /> Edit
                    </button>
                  )}
                </div>
              </div>

              {/* Content Area */}
              <div className="p-6 flex-1 overflow-y-auto h-[530px] prose-container">
                {isEditing ? (
                  <div className="h-full">
                    <SimpleMdeReact 
                      value={editContent} 
                      onChange={setEditContent} 
                      options={editorOptions}
                    />
                  </div>
                ) : (
                  <div className="prose prose-orange lg:prose-lg max-w-none dark:prose-invert">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {selectedNote.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 h-[600px] text-gray-400">
              <LuPencil size={64} className="mb-4 text-gray-200 dark:text-gray-700" />
              <h3 className="text-xl font-semibold mb-2">Select a Note</h3>
              <p>Choose a note from the sidebar or create a new one.</p>
            </div>
          )}
        </div>

      </div>

      {/* Create Modal */}
      <Modal isOpen={openCreateModal} onClose={() => setOpenCreateModal(false)} title="Create New Note">
        <form onSubmit={handleCreateNote}>
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Note Topic</label>
                <input 
                    type="text" 
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="e.g. React Hooks, Node.js Event Loop"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-[#0f1014] text-gray-900 dark:text-white"
                    required
                />
            </div>
            <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={() => setOpenCreateModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors font-medium shadow-sm"
                >
                  Create
                </button>
            </div>
        </form>
      </Modal>

      {/* Delete Alert */}
      <Modal isOpen={openDeleteAlert?.open} onClose={() => setOpenDeleteAlert({ open: false, data: null })} title="Delete Note">
        <div className="w-[30vw]">
          <DeleteAlertContent
            content="Are you sure you want to delete this note? This action cannot be undone."
            onDelete={() => handleDeleteNote(openDeleteAlert?.data)}
          />
        </div>
      </Modal>

    </DashboardLayout>
  );
};

export default MyNotes;
