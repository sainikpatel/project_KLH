// src/components/FileUpload.jsx — Drag-and-drop PDF uploader with progress

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, X } from 'lucide-react';
import { uploadPDF } from '../api/api';

export default function FileUpload({ employeeId, onUploadSuccess }) {
    const [status, setStatus] = useState('idle'); // idle | uploading | success | error
    const [message, setMessage] = useState('');
    const [fileName, setFileName] = useState('');
    const [chunks, setChunks] = useState(0);

    const onDrop = useCallback(async (acceptedFiles, rejectedFiles) => {
        if (rejectedFiles.length > 0) {
            setStatus('error');
            setMessage('Only PDF files are accepted.');
            return;
        }

        const file = acceptedFiles[0];
        if (!file) return;

        setFileName(file.name);
        setStatus('uploading');
        setMessage('Processing PDF and building knowledge base...');

        try {
            const result = await uploadPDF(file, employeeId, 'Employee');
            setChunks(result.chunks_created || 0);
            setStatus('success');
            setMessage(`Successfully indexed ${result.chunks_created} sections from "${file.name}"`);
            onUploadSuccess && onUploadSuccess(result);
        } catch (err) {
            setStatus('error');
            setMessage(err.response?.data?.detail || 'Upload failed. Please try again.');
        }
    }, [employeeId, onUploadSuccess]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'application/pdf': ['.pdf'] },
        maxFiles: 1,
        maxSize: 50 * 1024 * 1024,
        disabled: status === 'uploading',
    });

    const reset = () => {
        setStatus('idle');
        setMessage('');
        setFileName('');
        setChunks(0);
    };

    return (
        <div className="w-full">
            {status !== 'success' ? (
                <div
                    {...getRootProps()}
                    className={`
            relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
            transition-all duration-300
            ${isDragActive
                            ? 'border-brand-400 bg-brand-500/10 scale-[1.01]'
                            : status === 'uploading'
                                ? 'border-purple-400 bg-purple-500/5 cursor-not-allowed'
                                : 'border-white/20 hover:border-brand-400 hover:bg-white/5'
                        }
          `}
                >
                    <input {...getInputProps()} />

                    <div className="flex flex-col items-center gap-3">
                        {status === 'uploading' ? (
                            <>
                                <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
                                <p className="text-slate-300 font-medium">Processing {fileName}...</p>
                                <p className="text-slate-500 text-sm">
                                    Extracting text, creating embeddings, building knowledge base
                                </p>
                                <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
                                    <div className="h-full bg-gradient-to-r from-brand-500 to-purple-500 rounded-full animate-pulse w-3/4" />
                                </div>
                            </>
                        ) : status === 'error' ? (
                            <>
                                <AlertCircle className="w-10 h-10 text-red-400" />
                                <p className="text-red-300 font-medium">Upload failed</p>
                                <p className="text-slate-400 text-sm">{message}</p>
                                <button onClick={(e) => { e.stopPropagation(); reset(); }}
                                    className="btn-secondary text-sm mt-2">
                                    Try Again
                                </button>
                            </>
                        ) : (
                            <>
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center
                  ${isDragActive ? 'bg-brand-500/20' : 'bg-white/5'}
                  transition-all duration-200`}>
                                    <Upload className={`w-7 h-7 ${isDragActive ? 'text-brand-300' : 'text-slate-400'}`} />
                                </div>
                                <div>
                                    <p className="text-slate-200 font-semibold">
                                        {isDragActive ? 'Drop your PDF here' : 'Upload Policy Document'}
                                    </p>
                                    <p className="text-slate-500 text-sm mt-1">
                                        Drag & drop a PDF or click to browse • Max 50 MB
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            ) : (
                /* Success state */
                <div className="glass-card p-5 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                            <span className="text-slate-200 font-medium text-sm truncate">{fileName}</span>
                        </div>
                        <p className="text-emerald-400 text-sm mt-1">{message}</p>
                    </div>
                    <button onClick={reset} className="text-slate-500 hover:text-slate-300 transition-colors shrink-0">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
