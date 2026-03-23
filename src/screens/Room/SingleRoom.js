import {View} from 'react-native';
import React, {useEffect, useCallback} from 'react';
import LiveStream from '../../Components/LiveStream';
import UserSubRoomStream from '../../Components/UserSubRoomStream';
import socketManager from '../../services/SocketManager';
import {useStream} from '../../context/StreamContext';
import webRTCManagerLive from '../../services/WebRTCManagerLive';

const SingleRoom = () => {
  const [remoteStream, setRemoteStream] = React.useState(null);
  const {localStream} = useStream();

  const handleJoinedRoom = useCallback(
    async userId => {
      await webRTCManagerLive.createPeerConnectionCreator(localStream, userId);
    },
    [localStream],
  );

  const handleReceviedOffer = useCallback(async (creatorId, offer) => {
    await webRTCManagerLive.createPeerConnectionJoinner(
      creatorId,
      offer,
      setRemoteStream,
    );
  }, []);

  const handleReceviedAnswer = useCallback(async (userId, answer) => {
    await webRTCManagerLive.handleSingalingData({
      userId,
      answer,
      type: 'answer',
    });
  }, []);

  const handleReceviedCandidate = useCallback(async (userId, candidate) => {
    await webRTCManagerLive.handleSingalingData({
      userId,
      candidate,
      type: 'icecandidate',
    });
  }, []);

  const onSwitchCamera = useCallback(async () => {
    if (localStream) {
      await webRTCManagerLive.switchCamera(localStream);
    }
  }, [localStream]);

  useEffect(() => {
    socketManager.newUserJoinedInMainRoom(handleJoinedRoom);
    socketManager.receviedOffer(handleReceviedOffer);
    socketManager.receviedAnswer(handleReceviedAnswer);
    socketManager.receviedIceCandidate(handleReceviedCandidate);

    return () => {
      socketManager.socket.off('newUserJoined', handleJoinedRoom);
      socketManager.socket.off('offer', handleReceviedOffer);
      socketManager.socket.off('answer', handleReceviedAnswer);
      socketManager.socket.off('ice-candidate', handleReceviedCandidate);
      webRTCManagerLive.cleanUp();
    };
  }, [
    handleJoinedRoom,
    handleReceviedOffer,
    handleReceviedAnswer,
    handleReceviedCandidate,
  ]);
  return (
    <View>
      <LiveStream
        localStream={localStream}
        remoteStream={remoteStream}
        onSwitchCamera={onSwitchCamera}
      />
      {localStream === null && <UserSubRoomStream />}
    </View>
  );
};

export default SingleRoom;
