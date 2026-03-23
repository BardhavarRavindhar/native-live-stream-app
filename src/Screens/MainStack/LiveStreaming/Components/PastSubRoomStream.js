import {Alert, BackHandler, StyleSheet, View} from 'react-native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import socketManager from '../services/SocketManager';
import webRTCManager from '../services/WebRTCManager';
import {useStream} from '../context/StreamContext';
import RemoveModal from './Modals/RemoveModal';
import {generateRandomRoom} from '../Helper/Images';
import PastInvitedModal from './Modals/PastInvitedModal';
import {useNavigation} from '@react-navigation/native';
import PastCreateUserSeat from './Seats/PastCreateUserSeat';
import {useSelector} from 'react-redux';
import {showSucess} from '../../../../utils/helperFunctions';
import Icon from 'react-native-vector-icons/Ionicons';
import colors from '../../../../styles/colors';
import {moderateScale} from '../../../../styles/responsiveSize';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

let RETRY = 0;

const PastSubRoomStream = ({tcType}) => {
  const [subRoomUsers, setSubRoomUSers] = useState([]);
  const [invitedSeat, setInvitedSeat] = React.useState(null);
  const [inviteVisible, setInviteVisible] = React.useState(false);
  const {
    participantLocalStream,
    setParticipantLocalStream,
    pastStream,
    setSubRoomName,
    subRoomName,
  } = useStream();
  const [remoteStreams, setRemoteStreams] = useState([]);
  const [userLeft, setUserLeft] = React.useState('');
  const [userRemoved, setUserRemoved] = React.useState('');
  const [removeByUser, setRemoveByUser] = React.useState('');
  const [invitedList, setInvitedList] = React.useState([]);
  const navigation = useNavigation();
  const userData = useSelector(state => state.auth.userData);
  const [backPressCount, setBackPressCount] = useState(0);
  const backPressTimeout = useRef(null);
  const insets = useSafeAreaInsets();

  const subRoomCreaterId = userData && userData?.data?._id;
  const subRoomCreaterName = userData && userData?.data?.name;

  const onInviteModal = useCallback(
    index => {
      if (index !== undefined && index !== null) {
        if (subRoomUsers.length === 0) {
          const randStr = generateRandomRoom(12);
          setSubRoomName(randStr);
          socketManager.onCreatePastSubRoom(
            subRoomCreaterName,
            randStr,
            index,
            subRoomCreaterId,
          );
        } else if (subRoomName !== '') {
          setInviteVisible(true);
          setInvitedSeat(index);
        }
      }
    },
    [
      subRoomUsers.length,
      subRoomName,
      subRoomCreaterName,
      subRoomCreaterId,
      setSubRoomName,
    ],
  );

  const onHandleInvitedList = useCallback(({initialAllUserSocket}) => {
    // console.log(initialAllUserSocket);
    setInvitedList(initialAllUserSocket);
  }, []);

  const onCloseInviteModal = useCallback(() => {
    setInviteVisible(false);
  }, []);

  const invitedUserToSubRoom = useCallback(
    invitedUserId => {
      socketManager.onInviteUserToPastSubRoom(
        subRoomName,
        invitedUserId,
        invitedSeat,
        pastStream,
        tcType,
      );
      onCloseInviteModal();
    },
    [subRoomName, invitedSeat, pastStream, tcType, onCloseInviteModal],
  );

  const handleNewUserJoined = useCallback(
    async data => {
      if (participantLocalStream && subRoomName) {
        await webRTCManager.createPeerConnectionSenderForPast(
          participantLocalStream,
          data.joinnerId,
          data.senderId,
          data.senderSeatNumber,
          subRoomName,
          '',
        );
      }
    },
    [participantLocalStream, subRoomName],
  );

  const handleSubRoomList = useCallback(
    ({pastSubRoomList, roomName}) => {
      if (roomName !== subRoomName) {
        setSubRoomName(roomName);
      }
      setSubRoomUSers(pastSubRoomList);
    },
    [setSubRoomName, subRoomName],
  );

  const handleReceiveOffer = useCallback(
    async data => {
      if (subRoomName && subRoomName === data.subRoom) {
        await webRTCManager.createPeerConnectionJoinnerForPast(
          data.creatorId,
          data.offer,
          data.senderSeatNumber,
          data.senderId,
          setRemoteStreams,
          '',
          data.subRoom,
        );
      }
    },
    [subRoomName],
  );

  const handleReceiveAnswer = useCallback(
    async data => {
      if (subRoomName && subRoomName === data.subRoom) {
        await webRTCManager.handleSingalingData({
          type: 'answer',
          answer: data.answer,
          userId: data.userId,
        });
      }
    },
    [subRoomName],
  );

  const handleReceiveIceCandidate = useCallback(
    async data => {
      if (subRoomName && subRoomName === data.subRoom) {
        await webRTCManager.handleSingalingData({
          type: 'icecandidate',
          candidate: data.candidate,
          userId: data.senderId,
        });
      }
    },
    [subRoomName],
  );

  const handleStreamStarted = useCallback(
    async data => {
      if (data.isStreamStarted) {
        RETRY = 0;
        const stream = await webRTCManager.startLocalStream(
          data.isVideo,
          data.isAudio,
        );
        setParticipantLocalStream(stream);
      }
    },
    [setParticipantLocalStream],
  );

  const handleVideoMedia = useCallback(
    async data => {
      if (participantLocalStream) {
        await webRTCManager.toggleVideo(data.isVideo, participantLocalStream);
      }
    },
    [participantLocalStream],
  );

  const handleAudioMedia = useCallback(
    async data => {
      if (participantLocalStream) {
        await webRTCManager.toggleAudio(data.isAudio, participantLocalStream);
      }
    },
    [participantLocalStream],
  );

  const handlePeerConnection = useCallback(
    async (stream, joinnerId, senderId, senderSeatNumber) => {
      if (stream && subRoomName) {
        await webRTCManager.createPeerConnectionSenderForPast(
          stream,
          joinnerId,
          senderId,
          senderSeatNumber,
          subRoomName,
          '',
        );
      }
    },
    [subRoomName],
  );

  const handleSwitchCamera = useCallback(async () => {
    if (participantLocalStream) {
      await webRTCManager.switchCamera(participantLocalStream);
    }
  }, [participantLocalStream]);

  const handleUserLeftSubRoom = useCallback(
    async ({userId, userName}) => {
      if (userId && userName) {
        setUserLeft(userName);

        if (remoteStreams) {
          const stream = remoteStreams.find(u => u.senderId === userId);
          if (stream) {
            await webRTCManager.stopRemoteStreamTrack(stream.stream);
          }
        }

        // Remove the stream associated with the user who left
        setRemoteStreams(prevRemoteStreams =>
          prevRemoteStreams.filter(stream => stream.senderId !== userId),
        );
      }
    },
    [remoteStreams],
  );

  useEffect(() => {
    if (userLeft !== '' || (userRemoved !== '' && removeByUser !== '')) {
      const timer = setTimeout(() => {
        setUserLeft('');
        setUserRemoved('');
        setRemoveByUser('');
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [userLeft, userRemoved, removeByUser]);

  const handleUserLeaved = useCallback(
    async ({userId}) => {
      if (userId && participantLocalStream) {
        if (remoteStreams) {
          remoteStreams.forEach(stream => {
            webRTCManager.stopRemoteStreamTrack(stream.stream);
          });
        }
        await webRTCManager.cleanUp(participantLocalStream, userId);
        setSubRoomName('');
        setParticipantLocalStream(null);
        setRemoteStreams([]);
        navigation.navigate('performance');
      }
    },
    [
      navigation,
      participantLocalStream,
      remoteStreams,
      setParticipantLocalStream,
      setSubRoomName,
    ],
  );

  const handleUserRemovedFromSubRoom = useCallback(
    async ({userId, removedBy, userRemove, removedByUser}) => {
      if (userRemove && removedByUser) {
        if (remoteStreams) {
          const stream = remoteStreams.find(u => u.senderId === userId);
          if (stream) {
            await webRTCManager.stopRemoteStreamTrack(stream.stream);
          }
        }
        setUserRemoved(userRemove);
        setRemoveByUser(removedByUser);
        setRemoteStreams(prevRemoteStreams =>
          prevRemoteStreams.filter(stream => stream.senderId !== userId),
        );
      }
    },
    [remoteStreams],
  );

  const handleHostLeave = useCallback(
    async ({userId}) => {
      if (remoteStreams) {
        remoteStreams.forEach(stream => {
          webRTCManager.stopRemoteStreamTrack(stream.stream);
        });
        setRemoteStreams([]);
      }
      if (participantLocalStream) {
        await webRTCManager.cleanUp(participantLocalStream, userId);
        setParticipantLocalStream(null);
      }
      setSubRoomName('');
      navigation.navigate('performance');
    },
    [
      navigation,
      participantLocalStream,
      remoteStreams,
      setParticipantLocalStream,
      setSubRoomName,
    ],
  );

  const handleUserRemoved = useCallback(
    async ({removedBy, userId, removedByUser}) => {
      if (remoteStreams) {
        remoteStreams.forEach(stream => {
          webRTCManager.stopRemoteStreamTrack(stream.stream);
        });
        setRemoteStreams([]);
      }
      if (participantLocalStream) {
        await webRTCManager.cleanUp(participantLocalStream, userId);
        setParticipantLocalStream(null);
      }
      setSubRoomName('');
      navigation.navigate('performance');
      Alert.alert(`You have removed by ${removedByUser}`);
    },
    [
      navigation,
      participantLocalStream,
      remoteStreams,
      setParticipantLocalStream,
      setSubRoomName,
    ],
  );

  const onPressCloseButton = useCallback(async () => {
    socketManager.onChangedEvent(true);
    navigation.goBack();
  }, [navigation]);

  useEffect(() => {
    if (participantLocalStream && RETRY === 0) {
      const userSender = subRoomUsers.find(
        user => user.userSocketId === socketManager.socket.id,
      );
      if (userSender.isStreamStarted) {
        subRoomUsers.forEach(user => {
          if (
            user.userSocketId !== socketManager.socket.id &&
            user.roomName === userSender.roomName
          ) {
            handlePeerConnection(
              participantLocalStream,
              user.userSocketId,
              userSender.userSocketId,
              userSender.seatNumber,
            );
          }
        });
        RETRY++;
      }
    }
  }, [handlePeerConnection, participantLocalStream, subRoomUsers]);

  useEffect(() => {
    socketManager.onNewUserJoinedPast(handleNewUserJoined);
    socketManager.onUpdatedPastSubRoomUserList(handleSubRoomList);

    socketManager.invitedPastList(onHandleInvitedList);
    socketManager.onHostLeave(handleHostLeave);

    socketManager.onUserLeftSubRoomPast(handleUserLeftSubRoom);
    socketManager.onUserLeavedPast(handleUserLeaved);
    socketManager.onUserRemovedFromPastSubRoom(handleUserRemovedFromSubRoom);
    socketManager.onUserRemovedPast(handleUserRemoved);

    socketManager.onStreamStartedPast(handleStreamStarted);
    socketManager.onToggleVideoMediaPast(handleVideoMedia);
    socketManager.onToggleAudioMediaPast(handleAudioMedia);
    socketManager.onCameraSwitchedPast(handleSwitchCamera);

    socketManager.onPastReceiveOffer(handleReceiveOffer);
    socketManager.onPastReceiveAnswer(handleReceiveAnswer);
    socketManager.onPastReceiveIceCandidate(handleReceiveIceCandidate);

    return () => {
      socketManager.socket.off(
        'new-user-joined-past-sub-room',
        handleNewUserJoined,
      );
      socketManager.socket.off('past-update-sub-room', handleSubRoomList);
      socketManager.socket.off('past-receive-offer', handleReceiveOffer);
      socketManager.socket.off('past-receive-answer', handleReceiveAnswer);
      socketManager.socket.off(
        'past-receive-ice-candidate',
        handleReceiveIceCandidate,
      );
      socketManager.socket.off('invited-past-list', onHandleInvitedList);
      socketManager.socket.off('toggle-video-media-past', handleVideoMedia);
      socketManager.socket.off('stream-started-past', handleStreamStarted);
      socketManager.socket.off('toggle-audio-media-past', handleAudioMedia);
      socketManager.socket.off('camera-switched-past', handleSwitchCamera);

      socketManager.socket.off(
        'user-left-from-past-subroom',
        handleUserLeftSubRoom,
      );
      socketManager.socket.off('user-leaved-past-subroom', handleUserLeaved);
      socketManager.socket.off(
        'user-removed-from-past-sub-room',
        handleUserRemovedFromSubRoom,
      );
      socketManager.socket.off('host-leave-sub-room', handleHostLeave);
      socketManager.socket.off('user-removed-past-subroom', handleUserRemoved);
    };
  }, [
    handleNewUserJoined,
    handleSubRoomList,
    handleReceiveOffer,
    handleReceiveAnswer,
    handleReceiveIceCandidate,
    handleVideoMedia,
    handleStreamStarted,
    handleAudioMedia,
    handleSwitchCamera,
    handleUserLeftSubRoom,
    handleUserLeaved,
    handleUserRemovedFromSubRoom,
    handleUserRemoved,
    onHandleInvitedList,
    handleHostLeave,
  ]);

  useEffect(() => {
    const backAction = async () => {
      if (backPressCount === 0) {
        setBackPressCount(1);
        showSucess('Are you sure you want to back, if yes press again');
        backPressTimeout.current = setTimeout(() => {
          setBackPressCount(0);
        }, 2000);

        return true;
      } else if (backPressCount === 1) {
        clearTimeout(backPressTimeout.current); // Clear timeout if the button is pressed again within 2 seconds
        setBackPressCount(0); // Reset count

        const backUser =
          subRoomUsers &&
          subRoomUsers.length > 0 &&
          subRoomUsers.find(
            user => user.userSocketId === socketManager.socket.id,
          );

        if (backUser) {
          socketManager.onLeaveSubRoomPast(
            backUser.roomName,
            backUser.userSocketId,
          );
        }
        navigation.goBack();
        return true; // Prevent default back action
      }
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [backPressCount, navigation, remoteStreams, subRoomUsers]);

  return (
    <>
      {!subRoomName && (
        <View
          style={{
            position: 'absolute',
            top: insets.top + moderateScale(14),
            right: moderateScale(14),
            zIndex: 10,
          }}>
          <Icon
            name="close-circle"
            color={colors.themeColor}
            size={34}
            onPress={onPressCloseButton}
          />
        </View>
      )}
      <View style={styles.container}>
        <View style={styles.content}>
          <PastCreateUserSeat
            noOfSeats={tcType}
            onPress={onInviteModal}
            subRoom={subRoomName}
            userInSubRoom={subRoomUsers}
            localStream={participantLocalStream}
            remoteStreams={remoteStreams}
          />
        </View>
        <PastInvitedModal
          isVisible={inviteVisible}
          userList={invitedList}
          userInSubRooms={subRoomUsers}
          onBack={onCloseInviteModal}
          onInvited={invitedUserToSubRoom}
        />
        <RemoveModal
          isVisible={
            userLeft !== '' || (removeByUser !== '' && userRemoved !== '')
          }
          userLeft={userLeft}
          userRemoved={userRemoved}
          removeByUser={removeByUser}
        />
      </View>
    </>
  );
};

export default PastSubRoomStream;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '50%',
    backgroundColor: 'black',
  },
  header: {
    width: '100%',
    alignItems: 'center', // Center the text horizontally
  },
  content: {
    flex: 1, // Take up the remaining space
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
  },
  liveText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  createRoomButton: {
    backgroundColor: '#1E90FF', // Example button color
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  createRoomText: {
    color: '#fff',
    fontSize: 16,
  },
});
