import React, { useState, useEffect } from 'react';
import { LuPlus, LuTrash2, LuCloudUpload } from 'react-icons/lu';
import { toast } from 'react-hot-toast';
import axiosInstance from '../../../utils/axiosInstance';
import SpinnerLoader from '../../../components/Loader/SpinnerLoader';
import Input from '../../../components/inputs/Input';

const SessionKnowledgePanel = ({ sessionId }) => {
    const [notes, setNotes] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    
    const [newNote, setNewNote] = useState({ topic: '', content: '' });
    const [isAddingNote, setIsAddingNote] = useState(false);
    
    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [notesRes, docsRes] = await Promise.all([
                axiosInstance.get(`/api/notes?sessionId=${sessionId}`),
                axiosInstance.get(`/api/knowledge?sessionId=${sessionId}`)
            ]);
            setNotes(notesRes.data || []);
            setDocuments(docsRes.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch session knowledge");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (sessionId) {
            fetchData();
        }
    }, [sessionId]);

    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!newNote.topic || !newNote.content) return toast.error("Topic and content required");
        
        setIsAddingNote(true);
        try {
            await axiosInstance.post('/api/notes', { ...newNote, sessionId });
            toast.success("Note added!");
            setNewNote({ topic: '', content: '' });
            fetchData();
        } catch (error) {
            toast.error("Failed to add note");
        } finally {
            setIsAddingNote(false);
        }
    };

    const handleDeleteNote = async (id) => {
        try {
            await axiosInstance.delete(`/api/notes/${id}`);
            toast.success("Note deleted");
            fetchData();
        } catch (error) {
            toast.error("Failed to delete note");
        }
    };

    const handleUploadDoc = async (e) => {
        e.preventDefault();
        if (!selectedFile) return toast.error("Please select a file");
        
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('sessionId', sessionId);

        try {
            await axiosInstance.post('/api/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success("Document uploaded!");
            setSelectedFile(null);
            fetchData();
        } catch (error) {
            toast.error("Failed to upload document");
        } finally {
            setIsUploading(false);
        }
    };

    const handleDeleteDoc = async (id) => {
        try {
            await axiosInstance.delete(`/api/knowledge/${id}`);
            toast.success("Document deleted");
            fetchData();
        } catch (error) {
            toast.error("Failed to delete document");
        }
    };

    return (
        <div className="p-4 overflow-y-auto h-full pb-20">
            {isLoading ? <SpinnerLoader /> : (
                <div className="flex flex-col gap-6">
                    {/* Notes Section */}
                    <div>
                        <h3 className="font-semibold text-lg border-b pb-2 mb-4">Session Notes</h3>
                        
                        <form onSubmit={handleAddNote} className="mb-6 bg-slate-50 p-4 rounded-lg border">
                            <h4 className="text-sm font-medium mb-3">Add a new note</h4>
                            <div className="flex flex-col gap-3">
                                <Input
                                    value={newNote.topic}
                                    onChange={(e) => setNewNote({...newNote, topic: e.target.value})}
                                    placeholder="Topic/Title"
                                    type="text"
                                />
                                <textarea
                                    value={newNote.content}
                                    onChange={(e) => setNewNote({...newNote, content: e.target.value})}
                                    placeholder="Write your notes here..."
                                    className="w-full text-sm bg-transparent border border-slate-300 px-3 py-2 rounded outline-none focus:border-orange-500 min-h-[100px]"
                                />
                                <button
                                    type="submit"
                                    disabled={isAddingNote}
                                    className="btn-primary flex items-center justify-center gap-2"
                                >
                                    {isAddingNote ? <SpinnerLoader /> : <LuPlus />} Save Note
                                </button>
                            </div>
                        </form>

                        <div className="flex flex-col gap-3">
                            {notes.length === 0 && <p className="text-sm text-slate-500">No notes for this session yet.</p>}
                            {notes.map(note => (
                                <div key={note._id} className="bg-white p-4 rounded shadow-sm border flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-md text-orange-600">{note.topic}</h4>
                                        <p className="text-sm text-slate-700 whitespace-pre-wrap mt-2">{note.content}</p>
                                    </div>
                                    <button onClick={() => handleDeleteNote(note._id)} className="text-red-500 hover:text-red-700">
                                        <LuTrash2 />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Knowledge Base Section */}
                    <div>
                        <h3 className="font-semibold text-lg border-b pb-2 mb-4">Knowledge Base (Documents)</h3>
                        
                        <form onSubmit={handleUploadDoc} className="mb-6 bg-slate-50 p-4 rounded-lg border">
                            <h4 className="text-sm font-medium mb-3">Upload a Document</h4>
                            <div className="flex flex-col gap-3">
                                <input
                                    type="file"
                                    onChange={(e) => setSelectedFile(e.target.files[0])}
                                    className="text-sm"
                                    accept=".pdf,.txt,.md"
                                />
                                <button
                                    type="submit"
                                    disabled={isUploading || !selectedFile}
                                    className="btn-primary flex items-center justify-center gap-2"
                                >
                                    {isUploading ? <SpinnerLoader /> : <LuCloudUpload />} Upload
                                </button>
                            </div>
                        </form>

                        <div className="flex flex-col gap-3">
                            {documents.length === 0 && <p className="text-sm text-slate-500">No documents uploaded for this session.</p>}
                            {documents.map(doc => (
                                <div key={doc._id} className="bg-white p-4 rounded shadow-sm border flex justify-between items-center">
                                    <div>
                                        <h4 className="font-semibold text-md">{doc.fileName}</h4>
                                        <p className="text-xs text-slate-500">{new Date(doc.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <button onClick={() => handleDeleteDoc(doc._id)} className="text-red-500 hover:text-red-700">
                                        <LuTrash2 />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SessionKnowledgePanel;
