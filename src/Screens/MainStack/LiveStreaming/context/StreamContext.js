import React, {createContext, useState, useContext} from 'react';

const StreamContext = createContext(null);

export const StreamProvider = ({children}) => {
  const [localStream, setLocalStream] = useState(null);
  const [participantLocalStream, setParticipantLocalStream] = useState(null);
  const [myData, setMyData] = useState({});
  const [myId, setMyId] = useState(null);
  const [platformCode, setPlatformCode] = useState(false);
  const [isPastCreator, setIsPastCreator] = useState(false);
  const [pastStream, setPastStream] = useState(null);
  const [subRoomName, setSubRoomName] = React.useState('');
  const [routeData, setRouteData] = React.useState({});
  const [liveSubRoomName, setLiveSubRoomName] = React.useState('');
  const [liveMainRoomName, setLiveMainRoomName] = React.useState('');

  return (
    <StreamContext.Provider
      value={{
        localStream,
        setLocalStream,
        participantLocalStream,
        setParticipantLocalStream,
        myData,
        setMyData,
        setMyId,
        myId,
        platformCode,
        setPlatformCode,
        setIsPastCreator,
        isPastCreator,
        setPastStream,
        pastStream,
        setSubRoomName,
        subRoomName,
        setRouteData,
        routeData,
        setLiveSubRoomName,
        liveSubRoomName,
        setLiveMainRoomName,
        liveMainRoomName,
      }}>
      {children}
    </StreamContext.Provider>
  );
};

export const useStream = () => useContext(StreamContext);
