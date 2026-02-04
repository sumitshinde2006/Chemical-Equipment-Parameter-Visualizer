import React, { useState } from 'react';
import { createClient } from './api';

export default function Upload({ auth, onUploaded }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setStatus('');
    if (!file) {
      setStatus('Select a CSV file to upload.');
      return;
    }
    const client = createClient(auth.user, auth.pass);
    const fd = new FormData();
    fd.append('file', file);
    setLoading(true);
    try {
      await client.post('/upload/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setStatus('Upload successful. Dashboard refreshed.');
      onUploaded?.();
    } catch (err) {
      setStatus(
        'Upload failed: ' +
          (err.response?.data?.detail || err.message || 'Unknown error')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form vertical-gap" onSubmit={submit}>
      <label className="field">
        <span>CSV file</span>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => setFile(e.target.files?.[0])}
        />
      </label>
      <div className="row between center">
        <p className="muted tiny">
          Required columns: Equipment Name, Type, Flowrate, Pressure,
          Temperature.
        </p>
        <button className="btn primary" type="submit" disabled={loading}>
          {loading ? 'Uploading…' : 'Upload'}
        </button>
      </div>
      {status && <div className="alert">{status}</div>}
    </form>
  );
}
