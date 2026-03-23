import React, {createContext, useState, useContext} from 'react';

const StreamContext = createContext(null);

export const StreamProvider = ({children}) => {
  const [localStream, setLocalStream] = useState(null);
  const [participantLocalStream, setParticipantLocalStream] = useState(null);
  return (
    <StreamContext.Provider
      value={{
        localStream,
        setLocalStream,
        participantLocalStream,
        setParticipantLocalStream,
      }}>
      {children}
    </StreamContext.Provider>
  );
};

export const useStream = () => useContext(StreamContext);
