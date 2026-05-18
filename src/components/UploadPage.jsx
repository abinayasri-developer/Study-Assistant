import { useState } from 'react';
import { uploadNote } from '../api.js';

export default function UploadPage({ token }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setStatus('Please choose a file first.');
      return;
    }
    setLoading(true);
    setStatus('Uploading file...');
    const result = await uploadNote(selectedFile, title, token);
    if (result.noteId) {
      setStatus('Upload successful! Refresh the summary or quiz page to continue.');
      setSelectedFile(null);
      setTitle('');
      setLoading(false);
    } else {
      setStatus(result.error || 'Upload failed.');
      setLoading(false);
    }
  };

  return (
    <div className="page-grid upload-grid">
      <section className="card upload-card">
        <div className="card-header">
          <div>
            <h2>Upload Study Notes</h2>
            <p>Drop a PDF or text file and we'll automatically convert it into intelligent content.</p>
          </div>
          <span className="badge">Fast import</span>
        </div>
        <form onSubmit={handleSubmit} className="upload-form">
          <label>
            Note Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional note title" />
          </label>
          <label className="file-dropzone">
            <span className="drop-text">Drag & drop your file here, or click to browse</span>
            <input type="file" accept=".txt,.pdf" onChange={(e) => setSelectedFile(e.target.files[0])} />
          </label>
          {selectedFile && (
            <div className="file-preview">
              <p><strong>Selected file:</strong> {selectedFile.name}</p>
              <p><strong>Size:</strong> {(selectedFile.size / 1024).toFixed(1)} KB</p>
            </div>
          )}
          <button type="submit" className={loading ? 'primary-button loading' : 'primary-button'} disabled={loading}>
            {loading ? <span className="button-spinner" /> : null}
            {loading ? 'Uploading...' : 'Upload Note'}
          </button>
        </form>
        {status && <p className="status-message">{status}</p>}
      </section>
      <section className="card upload-hints">
        <h3>Upload tips</h3>
        <ul>
          <li>Use clear note titles so you can search them faster.</li>
          <li>Small sections create more accurate summaries.</li>
          <li>PDF and plain text are both supported.</li>
        </ul>
      </section>
    </div>
  );
}
