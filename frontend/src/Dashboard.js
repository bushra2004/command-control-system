import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './Dashboard.css';

const Dashboard = () => {
  const [socket, setSocket] = useState(null);
  const [serverStatus, setServerStatus] = useState('disconnected');
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [command, setCommand] = useState('');
  const [output, setOutput] = useState([]);

  useEffect(() => {
    // Connect to Flask backend
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setServerStatus('connected');
      addOutput('Connected to C2 server');
    });

    newSocket.on('server_status', (data) => {
      setServerStatus(data.status);
      addOutput(`Server status: ${data.status}`);
    });

    newSocket.on('client_connected', (data) => {
      addOutput(`Client connected: ${data.client_id}`);
      newSocket.emit('get_clients');
    });

    newSocket.on('client_disconnected', (data) => {
      addOutput(`Client disconnected: ${data.client_id}`);
      newSocket.emit('get_clients');
    });

    newSocket.on('clients_data', (data) => {
      setClients(data);
    });

    newSocket.on('command_sent', (data) => {
      addOutput(`Command sent to ${data.client_id}: ${data.command}`);
    });

    return () => newSocket.close();
  }, []);

  const addOutput = (message) => {
    setOutput(prev => [...prev, {
      timestamp: new Date().toLocaleTimeString(),
      message: message
    }]);
  };

  const startServer = () => {
    if (socket) {
      socket.emit('start_server');
      addOutput('Starting C2 server...');
    }
  };

  const sendCommand = () => {
    if (socket && selectedClient && command.trim()) {
      socket.emit('send_command', {
        client_id: selectedClient,
        command: command.trim()
      });
      setCommand('');
    }
  };

  const refreshClients = () => {
    if (socket) {
      socket.emit('get_clients');
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🛡️ C2 Control Dashboard</h1>
        <div className="server-status">
          Status: <span className={`status-${serverStatus}`}>{serverStatus}</span>
        </div>
      </header>

      <div className="dashboard-content">
        {/* Control Panel */}
        <div className="control-panel">
          <button onClick={startServer} disabled={serverStatus === 'running'}>
            Start C2 Server
          </button>
          <button onClick={refreshClients}>
            Refresh Clients
          </button>
        </div>

        {/* Clients List */}
        <div className="clients-section">
          <h3>Connected Clients ({clients.length})</h3>
          <div className="clients-list">
            {clients.map(client => (
              <div 
                key={client.id} 
                className={`client-card ${selectedClient === client.id ? 'selected' : ''}`}
                onClick={() => setSelectedClient(client.id)}
              >
                <div className="client-id">{client.id}</div>
                <div className="client-info">
                  <span>IP: {client.address}</span>
                  <span>Connected: {client.connected_at}</span>
                </div>
              </div>
            ))}
            {clients.length === 0 && (
              <div className="no-clients">No clients connected</div>
            )}
          </div>
        </div>

        {/* Command Interface */}
        <div className="command-section">
          <h3>Command Execution</h3>
          <div className="command-input">
            <select 
              value={selectedClient} 
              onChange={(e) => setSelectedClient(e.target.value)}
            >
              <option value="">Select a client</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>
                  {client.id}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="Enter command (e.g., whoami, systeminfo)"
              onKeyPress={(e) => e.key === 'Enter' && sendCommand()}
            />
            <button onClick={sendCommand} disabled={!selectedClient || !command.trim()}>
              Send Command
            </button>
          </div>
        </div>

        {/* Output Console */}
        <div className="output-section">
          <h3>Output Console</h3>
          <div className="output-console">
            {output.map((item, index) => (
              <div key={index} className="output-line">
                <span className="timestamp">[{item.timestamp}]</span>
                <span className="message">{item.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;