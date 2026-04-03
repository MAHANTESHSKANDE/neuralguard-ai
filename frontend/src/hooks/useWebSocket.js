import { useState, useEffect, useRef, useCallback } from 'react';

export const useWebSocket = (url) => {
  const [data, setData] = useState([]);
  const [latestPoint, setLatestPoint] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [anomalyCount, setAnomalyCount] = useState(0);
  const wsRef = useRef(null);

  const connect = useCallback(() => {
    wsRef.current = new WebSocket(url);

    wsRef.current.onopen = () => setIsConnected(true);

    wsRef.current.onmessage = (event) => {
      const point = JSON.parse(event.data);
      setLatestPoint(point);
      if (point.prediction === 'anomaly') {
        setAnomalyCount(prev => prev + 1);
      }
      setData(prev => {
        const updated = [...prev, point];
        return updated.slice(-60); // Keep last 60 points
      });
    };

    wsRef.current.onclose = () => {
      setIsConnected(false);
      setTimeout(connect, 3000); // Auto-reconnect
    };

    wsRef.current.onerror = () => {
      wsRef.current?.close();
    };
  }, [url]);

  useEffect(() => {
    connect();
    return () => wsRef.current?.close();
  }, [connect]);

  return { data, latestPoint, isConnected, anomalyCount };
};
