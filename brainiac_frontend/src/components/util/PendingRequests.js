import React, { createContext, useState, useContext, useEffect } from 'react';
import { getPendingRequests } from '../../services/friends';
import { useUser } from './UserContext';

const PendingRequestsContext = createContext();

export const usePendingRequests = () => useContext(PendingRequestsContext);

export const PendingRequestsProvider = ({ children }) => {
  const [pendingRequests, setPendingRequests] = useState([]);
  const { user } = useUser();

  useEffect(() => {
    if (user) {
      getPendingRequests(
        user._id,
        (data) => {
          setPendingRequests(data);
        },
        (error) => {
          console.error('Error fetching pending requests:', error);
        }
      );
    }
  }, [user]);

  return (
    <PendingRequestsContext.Provider value={{ pendingRequests, setPendingRequests }}>
      {children}
    </PendingRequestsContext.Provider>
  );
};
