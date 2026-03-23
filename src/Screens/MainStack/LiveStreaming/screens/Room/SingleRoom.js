import {Alert, View} from 'react-native';
import React, {useEffect, useCallback} from 'react';
import LiveStream from '../../Components/LiveStream';
import UserSubRoomStream from '../../Components/UserSubRoomStream';
import socketManager from '../../services/SocketManager';
import {useStream} from '../../context/StreamContext';
import webRTCManagerLive from '../../services/WebRTCManagerLive';
import {
  activateKeepAwake,
  deactivateKeepAwake,
} from '@sayem314/react-native-keep-awake';
const SingleRoom = ({route}) => {
  const {
    tcType,
    eventTime,
    scheduleDate,
    host,
    audio,
    flip,
    mainRoom,
    contentId,
  } = route.params;

  const [remoteStream, setRemoteStream] = React.useState(null);
  const [mainUserLists, setMainUserLists] = React.useState([]);
  const [mainRoomName, setMainRoomName] = React.useState(null);
  const {localStream, platformCode, setRouteData} = useStream();

  // const handleJoinedRoom = useCallback(
  //   async userId => {
  //     await webRTCManagerLive.createPeerConnectionCreator(localStream, userId);
  //   },
  //   [localStream],
  // );

  const updateUserList = useCallback(
    mainUserList => {
      setMainUserLists(mainUserList);
    },
    [setMainUserLists],
  );

  const handleReceviedOffer = useCallback(
    async (creatorId, offer, liveRoom) => {
      console.log('handleReceviedOffer');
      if (mainRoom && liveRoom && mainRoom === liveRoom) {
        await webRTCManagerLive.createPeerConnectionJoinner(
          creatorId,
          offer,
          setRemoteStream,
          liveRoom,
        );
      }
    },
    [mainRoom],
  );

  // useEffect(() => {
  //   if (mainUserLists.length > 0) {
  //     handlegoLiveOffer();
  //   }
  // }, [handlegoLiveOffer, mainUserLists]);

  // const handlegoLiveOffer = useCallback(
  //   async data => {
  //     if (data.userList.length > 0) {
  //       data.userList.forEach(async user => {
  //         if (
  //           user.mainRoom === data.mainRoom &&
  //           data.createrId !== user.userSocketId
  //         ) {
  //           await webRTCManagerLive.createPeerConnectionCreator(
  //             localStream,
  //             user.userSocketId,
  //           );
  //         }
  //       });
  //     }
  //   },
  //   [localStream],
  // );

  // const handleReceviedAnswer = useCallback(async (userId, answer) => {
  //   await webRTCManagerLive.handleSingalingData({
  //     userId,
  //     answer,
  //     type: 'answer',
  //   });
  // }, []);

  const handleReceviedCandidate = useCallback(
    async (userId, candidate, liveRoom) => {
      console.log('handleReceviedCandidate');
      if (mainRoom && liveRoom && mainRoom === liveRoom) {
        await webRTCManagerLive.handleSingalingData({
          userId,
          candidate,
          type: 'icecandidate',
        });
      }
    },
    [mainRoom],
  );

  const handleMainRoomCreated = useCallback(async data => {
    console.log('handleMainRoomCreated');
    console.log('data', data);

    setMainRoomName(data.roomName);
  }, []);

  const onSwitchCamera = useCallback(async () => {
    // if (localStream) {
    //   await webRTCManagerLive.switchCamera(localStream);
    // }
  }, []);

  useEffect(() => {
    if (tcType && eventTime && scheduleDate && mainRoom && contentId) {
      setRouteData({
        tcType,
        eventTime,
        scheduleDate,
        mainRoom,
        host,
        contentId,
      });
    }
  }, [
    contentId,
    eventTime,
    host,
    mainRoom,
    scheduleDate,
    setRouteData,
    tcType,
  ]);

  useEffect(() => {
    // socketManager.newUserJoinedInMainRoom(handleJoinedRoom);
    socketManager.receviedOffer(handleReceviedOffer);
    // socketManager.receviedAnswer(handleReceviedAnswer);
    socketManager.receviedIceCandidate(handleReceviedCandidate);
    socketManager.mainRoomCreated(handleMainRoomCreated);
    //socketManager.onUpdategoLive(handlegoLiveOffer);
    socketManager.onUpdatedUserList(updateUserList);
    return () => {
      // socketManager.socket.off('newUserJoined', handleJoinedRoom);
      socketManager.socket.off('offer', handleReceviedOffer);
      //socketManager.socket.off('answer', handleReceviedAnswer);
      socketManager.socket.off('ice-candidate', handleReceviedCandidate);
      socketManager.socket.off('main-room-created', handleMainRoomCreated);
      // socketManager.socket.off('updategoLive', handlegoLiveOffer);
      socketManager.socket.off('update-user-list', updateUserList);
      // webRTCManagerLive.cleanUp();
    };
  }, [
    // handleJoinedRoom,
    handleReceviedOffer,
    //handleReceviedAnswer,
    handleReceviedCandidate,
    handleMainRoomCreated,
    //handlegoLiveOffer,
    updateUserList,
  ]);

  useEffect(() => {
    activateKeepAwake();
    return () => {
      deactivateKeepAwake();
    };
  }, []);

  return (
    <View>
      <LiveStream
        platformCode={platformCode}
        // localStream={localStream}
        remoteStream={remoteStream}
        mainRoomName={mainRoom}
        eventTime={eventTime}
        scheduleDate={scheduleDate}
        contentId={contentId}
        audio={audio}
        flip={flip}
        onSwitchCamera={onSwitchCamera}
      />
      {platformCode === false && <UserSubRoomStream tcType={!host && tcType} />}
    </View>
  );
};

export default SingleRoom;
