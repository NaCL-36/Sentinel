window.SENTINEL_CONFIG = {
  API_URL: 'http://127.0.0.1:8000',
  PREDICT_PATH: '/api/predict',
  SIMULATE_PATH: '/api/simulate',
  METRICS_PATH: '/api/metrics',
  TIMEOUT_MS: 15000,
  SHOW_CONFIDENCE: true,
  FEATURES: [
    { name: 'proto', label: 'Protocol', type: 'select', required: true, options: ['tcp', 'udp', 'icmp', 'arp', 'ospf', 'sctp'], hint: 'Network protocol' },
    { name: 'service', label: 'Service', type: 'select', required: true, options: ['http', 'dns', 'smtp', 'ftp', 'ftp-data', 'ssh', 'pop3', 'unknown'], hint: 'Application service' },
    { name: 'state', label: 'Connection State', type: 'select', required: true, options: ['FIN', 'INT', 'CON', 'REQ', 'RST', 'ECO', 'ACC'], hint: 'TCP/flow state' },
    { name: 'dur', label: 'Duration (sec)', type: 'number', required: true, min: 0, max: 100, step: 0.01, hint: 'Flow total duration' },
    { name: 'sbytes', label: 'Source Bytes', type: 'number', required: true, min: 0, max: 100000000, step: 1, hint: 'Bytes sent from source' },
    { name: 'dbytes', label: 'Destination Bytes', type: 'number', required: true, min: 0, max: 100000000, step: 1, hint: 'Bytes sent from destination' },
    { name: 'spkts', label: 'Source Packets', type: 'number', required: true, min: 0, max: 100000, step: 1, hint: 'Packets sent from source' },
    { name: 'dpkts', label: 'Destination Packets', type: 'number', required: true, min: 0, max: 100000, step: 1, hint: 'Packets sent from destination' },
    { name: 'sttl', label: 'Source TTL', type: 'number', required: true, min: 0, max: 255, step: 1, hint: 'Source time to live (e.g. 62, 254)' },
    { name: 'dttl', label: 'Destination TTL', type: 'number', required: true, min: 0, max: 255, step: 1, hint: 'Destination time to live (e.g. 252)' },
    { name: 'rate', label: 'Packet Rate', type: 'number', required: true, min: 0, max: 10000000, step: 0.1, hint: 'Packets per second' },
    { name: 'sload', label: 'Source Load', type: 'number', required: false, min: 0, max: 10000000000, step: 0.1, hint: 'Source bits per second' },
    { name: 'dload', label: 'Destination Load', type: 'number', required: false, min: 0, max: 10000000000, step: 0.1, hint: 'Destination bits per second' },
    { name: 'smean', label: 'Mean Source Packet Size', type: 'number', required: false, min: 0, max: 10000000, step: 0.1, hint: 'Mean source packet size' },
    { name: 'dmean', label: 'Mean Destination Packet Size', type: 'number', required: false, min: 0, max: 10000000, step: 0.1, hint: 'Mean destination packet size' },
    { name: 'ct_state_ttl', label: 'Connection State TTL Count', type: 'number', required: false, min: 0, max: 255, step: 1, hint: 'Connections sharing state and TTL' },
    { name: 'ct_srv_dst', label: 'Service-Destination Count', type: 'number', required: false, min: 0, max: 100000, step: 1, hint: 'Connections to the same service and destination' }
  ]
};