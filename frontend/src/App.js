import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';

function App() {
  const [socket, setSocket] = useState(null);
  const [status, setStatus] = useState('Connecting...');
  const [clients, setClients] = useState([]);
  const [activities, setActivities] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [command, setCommand] = useState('');

  useEffect(() => {
    // Connect to your backend on port 8080
    const newSocket = io('http://localhost:8080');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setStatus('Connected to C2 Server ✅');
      addActivity('WebSocket connected successfully');
    });

    newSocket.on('server_status', (data) => {
      setStatus(data.status || 'Connected');
      if (data.message) {
        addActivity(data.message);
      }
    });

    newSocket.on('clients_update', (data) => {
      setClients(data);
    });

    newSocket.on('client_connected', (client) => {
      addActivity(`🆕 ${client.id} connected from ${client.ip}`);
    });

    newSocket.on('client_disconnected', (data) => {
      addActivity(`❌ ${data.client_id} disconnected`);
    });

    newSocket.on('activity_update', (data) => {
      setActivities(data);
    });

    newSocket.on('command_response', (data) => {
      addActivity(`📨 Response from ${data.client_id}: ${data.output}`);
    });

    newSocket.on('disconnect', () => {
      setStatus('Disconnected from Server ❌');
    });

    return () => newSocket.close();
  }, []);

  const addActivity = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    const activity = `[${timestamp}] ${message}`;
    setActivities(prev => [...prev.slice(-19), activity]); // Keep last 20
  };

  const startServer = () => {
    if (socket) {
      socket.emit('start_c2_server');
      addActivity('🚀 Starting C2 server on port 4444...');
    }
  };

  const simulateClient = () => {
    if (socket) {
      socket.emit('simulate_client');
    }
  };

  const sendCommand = () => {
    if (socket && selectedClient && command.trim()) {
      socket.emit('send_command', {
        client_id: selectedClient,
        command: command.trim()
      });
      addActivity(`📡 Sending to ${selectedClient}: ${command}`);
      setCommand('');
    }
  };

  const refreshClients = () => {
    if (socket) {
      addActivity('🔄 Refreshing client list...');
      // The server will automatically send clients_update
    }
  };

  return (
    <div style={{ 
      padding: '20px', 
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#0d1117',
      color: 'white',
      minHeight: '100vh'
    }}>
      <h1 style={{ color: '#58a6ff', marginBottom: '30px' }}>
        🚀 C2 Command & Control Dashboard
      </h1>
      
      {/* Status Card */}
      <div style={{
        backgroundColor: '#161b22',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '20px',
        border: '1px solid #30363d'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#c9d1d9' }}>System Status</h3>
        <div style={{ 
          color: status.includes('✅') ? '#3fb950' : '#f85149',
          fontSize: '18px',
          fontWeight: 'bold'
        }}>
          {status}
        </div>
        <div style={{ fontSize: '14px', color: '#8b949e', marginTop: '5px' }}>
          Backend: localhost:8080 • C2 Port: 4444
        </div>
      </div>

      {/* Control Buttons */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button 
          onClick={startServer}
          style={{
            padding: '12px 24px',
            backgroundColor: '#238636',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          🎯 Start C2 Server
        </button>
        
        <button 
          onClick={simulateClient}
          style={{
            padding: '12px 24px',
            backgroundColor: '#db61a2',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          📱 Simulate Client
        </button>
        
        <button 
          onClick={refreshClients}
          style={{
            padding: '12px 24px',
            backgroundColor: '#58a6ff',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          📊 Refresh Clients
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Clients Panel */}
        <div style={{
          backgroundColor: '#161b22',
          padding: '20px',
          borderRadius: '8px',
          border: '1px solid #30363d'
        }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#c9d1d9' }}>
            Connected Clients ({clients.length})
          </h3>
          
          {clients.length === 0 ? (
            <div style={{ color: '#8b949e', textAlign: 'center', padding: '20px' }}>
              No clients connected. Start the C2 server and run client.py
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              {clients.map(client => (
                <div 
                  key={client.id} 
                  onClick={() => setSelectedClient(client.id)}
                  style={{
                    backgroundColor: selectedClient === client.id ? '#1c2128' : '#0d1117',
                    border: selectedClient === client.id ? '2px solid #58a6ff' : '1px solid #30363d',
                    borderRadius: '6px',
                    padding: '15px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontWeight: 'bold', color: '#58a6ff' }}>
                    🔗 {client.id}
                  </div>
                  <div style={{ fontSize: '14px', color: '#8b949e' }}>
                    {client.ip}:{client.port} • Connected: {client.connected_at}
                  </div>
                  <div style={{
                    color: '#3fb950',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    marginTop: '5px'
                  }}>
                    ● ACTIVE
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Command & Activities Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Command Input */}
          <div style={{
            backgroundColor: '#161b22',
            padding: '20px',
            borderRadius: '8px',
            border: '1px solid #30363d'
          }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#c9d1d9' }}>Command Execution</h3>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <select 
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                style={{
                  flex: '1',
                  padding: '10px',
                  backgroundColor: '#0d1117',
                  border: '1px solid #30363d',
                  borderRadius: '6px',
                  color: 'white'
                }}
              >
                <option value="">Select a client</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>
                    {client.id}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendCommand()}
                placeholder="Enter command (whoami, systeminfo, ls, etc.)"
                style={{
                  flex: '1',
                  padding: '10px',
                  backgroundColor: '#0d1117',
                  border: '1px solid #30363d',
                  borderRadius: '6px',
                  color: 'white'
                }}
              />
              <button 
                onClick={sendCommand}
                disabled={!selectedClient || !command.trim()}
                style={{
                  padding: '10px 20px',
                  backgroundColor: !selectedClient || !command.trim() ? '#484f58' : '#da3633',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: !selectedClient || !command.trim() ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold'
                }}
              >
                ⚡ Execute
              </button>
            </div>
          </div>

          {/* Activities Panel */}
          <div style={{
            backgroundColor: '#161b22',
            padding: '20px',
            borderRadius: '8px',
            border: '1px solid #30363d',
            flex: '1'
          }}>
            <h3 style={{ margin: '0 0 15px 0', color: '#c9d1d9' }}>Activity Log</h3>
            <div style={{ 
              height: '300px', 
              overflowY: 'auto', 
              fontFamily: 'monospace', 
              fontSize: '14px',
              backgroundColor: '#0d1117',
              padding: '15px',
              borderRadius: '6px',
              border: '1px solid #30363d'
            }}>
              {activities.map((activity, index) => (
                <div key={index} style={{ 
                  marginBottom: '8px', 
                  color: '#c9d1d9',
                  padding: '5px',
                  borderLeft: '3px solid #58a6ff',
                  paddingLeft: '10px'
                }}>
                  {activity}
                </div>
              ))}
              {activities.length === 0 && (
                <div style={{ color: '#8b949e', textAlign: 'center', padding: '20px' }}>
                  No activities yet. Connect clients and send commands.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;