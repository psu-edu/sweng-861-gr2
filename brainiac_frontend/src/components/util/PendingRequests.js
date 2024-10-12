import React, { createContext, useState, useContext } from 'react';

const PendingRequestsContext = createContext();

export const usePendingRequests = () => useContext(PendingRequestsContext);

export const PendingRequestsProvider = ({ children }) => {
  const [pendingRequests, setPendingRequests] = useState([]);

  return (
    <PendingRequestsContext.Provider value={{ pendingRequests, setPendingRequests }}>
      {children}
    </PendingRequestsContext.Provider>
  );
};