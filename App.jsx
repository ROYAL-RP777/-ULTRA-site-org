import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// შენი ჩაშენებული და გამართული სერვერის მონაცემები
const SUPABASE_URL = 'https://cjpfsfwuvjsjqebonayx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_EIIOlr_LS1jzRYjRqOyNHA_u3oJBiCN';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export default function App() {
  const [view, setView] = useState('home'); // home, chat, files, apanel
  const [userEmail, setUserEmail] = useState('');
  
  // რეგისტრაციის ფორმა
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');

  // ჩატის მონაცემები
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  // ფაილების მონაცემები
  const [files, setFiles] = useState([]);
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');

  // ადმინის პანელი
  const [adminPass, setAdminPass] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchMessages();
    fetchFiles();
    
    // URL-ის შემოწმება /apanel-ისთვის
    if (window.location.pathname === '/apanel') {
      setView('apanel');
    }
  }, []);

  // 1. რეგისტრაცია და ლოგების შენახვა ბაზაში
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('https://api.ipify.org?format=json');
      const data = await res.json();
      const ip = data.ip;

      await supabase.from('security_logs').insert([
        { name: regName, email: regEmail, password: regPass, ip_address: ip, action_type: 'REGISTER' }
      ]);

      alert('რეგისტრაცია წარმატებით დასრულდა!');
      setUserEmail(regEmail);
      setRegName(''); setRegEmail(''); setRegPass('');
    } catch (err) {
      console.error(err);
      alert('შეცდომა რეგისტრაციისას');
    }
  };

  // 2. ჩატის შეტყობინებების წამოღება და გაგზავნა
  const fetchMessages = async () => {
    const { data } = await supabase.from('chat_messages').select('*').order('created_at', { ascending: true });
    if (data) setMessages(data);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    const sender = userEmail || 'სტუმარი';
    await supabase.from('chat_messages').insert([{ user_email: sender, message: newMessage }]);
    setNewMessage('');
    fetchMessages();
  };

  // 3. ფაილების ატვირთვა
  const fetchFiles = async () => {
    const { data } = await supabase.from('uploaded_files').select('*').order('created_at', { ascending: false });
    if (data) setFiles(data);
  };

  const handleUploadFile = async (e) => {
    e.preventDefault();
    if (!fileName || !fileUrl) return;
    await supabase.from('uploaded_files').insert([
      { file_name: fileName, file_url: fileUrl, file_size: 'N/A', uploaded_by: userEmail || 'სტუმარი' }
    ]);
    setFileName(''); setFileUrl('');
    fetchFiles();
  };

  // 4. ადმინის შესვლა
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (adminPass === 'nemosa777') {
      setIsAdmin(true);
      const { data } = await supabase.from('security_logs').select('*').order('created_at', { ascending: false });
      if (data) setLogs(data);
    } else {
      alert('არასწორი პაროლი!');
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px', maxWidth: '600px', margin: 'auto', background: '#121212', color: '#fff', minHeight: '100vh' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '20px', borderBottom: '1px solid #333', paddingBottom: '10px' }}>
        <button onClick={() => setView('home')} style={btnStyle}>მთავარი</button>
        <button onClick={() => setView('chat')} style={btnStyle}>ჩატი</button>
        <button onClick={() => setView('files')} style={btnStyle}>ფაილები</button>
        <button onClick={() => setView('apanel')} style={btnStyle}>ადმინი</button>
      </nav>

      {/* მთავარი / რეგისტრაცია */}
      {view === 'home' && (
        <div>
          <h2>საიტზე რეგისტრაცია</h2>
          <form onSubmit={handleRegister} style={formStyle}>
            ახალი სახელი: <input type="text" value={regName} onChange={e => setRegName(e.target.value)} required style={inputStyle} />
            ელ-ფოსტა: <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} required style={inputStyle} />
            პაროლი: <input type="password" value={regPass} onChange={e => setRegPass(e.target.value)} required style={inputStyle} />
            <button type="submit" style={submitStyle}>რეგისტრაცია</button>
          </form>
          {userEmail && <p style={{ color: 'lightgreen' }}>შემოსული ხარ როგორც: {userEmail}</p>}
        </div>
      )}

      {/* ჩატი */}
      {view === 'chat' && (
        <div>
          <h2>საიტის საერთო ჩატი</h2>
          <div style={{ height: '300px', overflowY: 'scroll', border: '1px solid #444', padding: '10px', marginBottom: '10px', background: '#1e1e1e' }}>
            {messages.map((m, index) => (
              <p key={index}><strong>{m.user_email}:</strong> {m.message}</p>
            ))}
          </div>
          <form onSubmit={sendMessage} style={{ display: 'flex', gap: '10px' }}>
            <input type="text" value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="დაწერე შეტყობინება..." style={{ ...inputStyle, flex: 1 }} />
            <button type="submit" style={submitStyle}>გაგზავნა</button>
          </form>
        </div>
      )}

      {/* ფაილები */}
      {view === 'files' && (
        <div>
          <h2>ფაილების გაზიარება</h2>
          <form onSubmit={handleUploadFile} style={formStyle}>
            ფაილის სახელი: <input type="text" value={fileName} onChange={e => setFileName(e.target.value)} required style={inputStyle} />
            ფაილის ლინკი: <input type="text" value={fileUrl} onChange={e => setFileUrl(e.target.value)} required style={inputStyle} />
            <button type="submit" style={submitStyle}>ატვირთვა</button>
          </form>
          <h3>ატვირთული ფაილები:</h3>
          <ul>
            {files.map((f, i) => (
              <li key={i}><a href={f.file_url} target="_blank" rel="noreferrer" style={{ color: '#4da6ff' }}>{f.file_name}</a> (ატვირთა: {f.uploaded_by})</li>
            ))}
          </ul>
        </div>
      )}

      {/* ადმინის პანელი */}
      {view === 'apanel' && (
        <div>
          <h2>ადმინისტრატორის პანელი</h2>
          {!isAdmin ? (
            <form onSubmit={handleAdminLogin} style={formStyle}>
              ჩაწერეთ ადმინის პაროლი: <input type="password" value={adminPass} onChange={e => setAdminPass(e.target.value)} required style={inputStyle} />
              <button type="submit" style={submitStyle}>შესვლა</button>
            </form>
          ) : (
            <div>
              <p style={{ color: 'lightgreen' }}>წარმატებით შეხვედით ადმინკაში!</p>
              <h3>მომხმარებლების ლოგები და IP-ები:</h3>
              <table border="1" style={{ width: '100%', borderCollapse: 'collapse', borderColor: '#444', fontSize: '12px' }}>
                <thead>
                  <tr style={{ background: '#222' }}>
                    <th>სახელი</th>
                    <th>ელ-ფოსტა</th>
                    <th>პაროლი</th>
                    <th>IP მისამართი</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l, i) => (
                    <tr key={i}>
                      <td>{l.name}</td>
                      <td>{l.email}</td>
                      <td>{l.password}</td>
                      <td>{l.ip_address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const btnStyle = { padding: '8px 12px', background: '#333', color: '#fff', border: 'none', cursor: 'pointer', borderRadius: '4px' };
const formStyle = { display: 'flex', flexDirection: 'column', gap: '10px' };
const inputStyle = { padding: '8px', background: '#222', border: '1px solid #444', color: '#fff', borderRadius: '4px' };
const submitStyle = { padding: '10px', background: '#0070f3', color: '#fff', border: 'none', cursor: 'pointer', borderRadius: '4px' };
