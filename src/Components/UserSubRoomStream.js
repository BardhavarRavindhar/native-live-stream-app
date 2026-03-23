import {Alert, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import CreateRoomModal from './Modals/CreateRoomModal';
import socketManager from '../services/SocketManager';
import CreateUserSeat from './Seats/CreateUserSeat';
import InviteModal from './Modals/InviteModal';
import webRTCManager from '../services/WebRTCManager';
import {useStream} from '../context/StreamContext';

const UserSubRoomStream = () => {
  const [modalVisible, setModalVisible] = React.useState(false);
  const [subRoomName, setSubRoomName] = React.useState('');
  const [subRoomUsers, setSubRoomUSers] = useState([]);
  const [mainRoomUsers, setMainRoomUsers] = useState([]);
  const [invitedSeat, setInvitedSeat] = React.useState(null);
  const [inviteVisible, setInviteVisible] = React.useState(false);
  const {participantLocalStream, setParticipantLocalStream} = useStream();
  const [remoteStreams, setRemoteStreams] = useState([]);

  const onInviteModal = useCallback(index => {
    if (index) {
      setInviteVisible(true);
      setInvitedSeat(index);
    }
  }, []);

  const onCloseInviteModal = useCallback(() => {
    setInviteVisible(false);
  }, []);

  const handleCreateRoom = useCallback(() => {
    setModalVisible(true);
  }, []);

  const onCloseCreateRoom = useCallback(() => {
    setModalVisible(false);
  }, []);

  const invitedUserToSubRoom = useCallback(
    (invitedUser, invitedUserId) => {
      socketManager.onInviteUserToSubRoom(
        subRoomName,
        invitedUser,
        invitedUserId,
        invitedSeat,
      );
      onCloseInviteModal();
    },
    [onCloseInviteModal, subRoomName, invitedSeat],
  );

  const handleNewUserJoined = useCallback(
    async data => {
      if (participantLocalStream) {
        await webRTCManager.createPeerConnectionSender(
          participantLocalStream,
          data.joinnerId,
          data.senderId,
          data.senderSeatNumber,
        );
      }
    },
    [participantLocalStream],
  );

  const handleSubRoomList = useCallback(({subRoomList, roomName}) => {
    setSubRoomName(roomName);
    setSubRoomUSers(subRoomList);
    console.log("working...", subRoomList)
  }, []);

  const handleMainRoomList = useCallback(mainUserList => {
    setMainRoomUsers(mainUserList);
  }, []);

  const handleSendSubRoomInvitation = useCallback(
    ({roomName, from, seatNumber, senderName}) => {
      Alert.alert(
        'Sub-room Invitation',
        `You have been invited to join sub-room: ${roomName} by ${senderName}: ${from}`,
        [
          {
            text: 'Reject',
            style: 'cancel',
          },
          {
            text: 'Accept',
            onPress: () => {
              socketManager.onJoinSubRoom(roomName, seatNumber);
              setSubRoomName(roomName);
            },
          },
        ],
        {cancelable: true},
      );
    },
    [],
  );

  const handleSubRoomJoinError = useCallback(errorMessage => {
    Alert.alert('Error', errorMessage);
  }, []);

  const handleReceiveOffer = useCallback(async data => {
    await webRTCManager.createPeerConnectionJoinner(
      data.creatorId,
      data.offer,
      data.senderSeatNumber,
      data.senderId,
      setRemoteStreams,
    );
  }, []);

  const handleReceiveAnswer = useCallback(async data => {
    await webRTCManager.handleSingalingData({
      type: 'answer',
      answer: data.answer,
      userId: data.userId,
    });
  }, []);

  const handleReceiveIceCandidate = useCallback(async data => {
    await webRTCManager.handleSingalingData({
      type: 'icecandidate',
      candidate: data.candidate,
      userId: data.senderId,
    });
  }, []);

  const handleStreamStarted = useCallback(async data => {
    if (data.isStreamStarted) {
      const stream = await webRTCManager.startLocalStream(
        data.isVideo,
        data.isAudio,
      );
      setParticipantLocalStream(stream);
    }
  }, []);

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
      await webRTCManager.createPeerConnectionSender(
        stream,
        joinnerId,
        senderId,
        senderSeatNumber,
      );
    },
    [],
  );

  const handleSwitchCamera = useCallback(async () => {
    if (participantLocalStream) {
      await webRTCManager.switchCamera(participantLocalStream);
    }
  }, [participantLocalStream]);

  const handleUserLeftSubRoom = useCallback(
    async ({userId}) => {
      const user = mainRoomUsers.find(u => u.userSocketId === userId);
      console.log(user);

      // if (user) {
      //   Alert.alert(`${user.userName} left!`);
      // }
    },
    [mainRoomUsers],
  );

  const handleGettingOwnId = useCallback(
    async ({userId}) => {
      const user = mainRoomUsers.find(u => u.userSocketId === userId);
      if (user) {
        Alert.alert(`${user.userName} left!`);
      }
    },
    [mainRoomUsers],
  );

  useEffect(() => {
    if (participantLocalStream) {
      const userSender = subRoomUsers.find(
        user => user.userSocketId === socketManager.socket.id,
      );
      if (userSender.isStreamStarted) {
        subRoomUsers.forEach(user => {
          if (user.userSocketId !== socketManager.socket.id) {
            handlePeerConnection(
              participantLocalStream,
              user.userSocketId,
              userSender.userSocketId,
              userSender.seatNumber,
            );
          }
        });
      }
    }
  }, [participantLocalStream]);

  useEffect(() => {
    socketManager.onUpdatedUserList(handleMainRoomList);
    socketManager.onNewUserJoined(handleNewUserJoined);
    socketManager.onUpdatedSubRoomUserList(handleSubRoomList);
    socketManager.onSendSubRoomInvitation(handleSendSubRoomInvitation);
    socketManager.onSubRoomJoinError(handleSubRoomJoinError);

    socketManager.onUserLeftSubRoom(handleUserLeftSubRoom);
    socketManager.onGettingOwnId(handleGettingOwnId);

    socketManager.onStreamStarted(handleStreamStarted);
    socketManager.onToggleVideoMedia(handleVideoMedia);
    socketManager.onToggleAudioMedia(handleAudioMedia);
    socketManager.onCameraSwitched(handleSwitchCamera);

    socketManager.onReceiveOffer(handleReceiveOffer);
    socketManager.onReceiveAnswer(handleReceiveAnswer);
    socketManager.onReceiveIceCandidate(handleReceiveIceCandidate);

    return () => {
      socketManager.socket.off('update-user-list', handleMainRoomList);
      socketManager.socket.off('new-user-joined', handleNewUserJoined);
      socketManager.socket.off('update-sub-room', handleSubRoomList);
      socketManager.socket.off(
        'sub-room-invitation',
        handleSendSubRoomInvitation,
      );
      socketManager.socket.off('sub-room-not-found', handleSubRoomJoinError);
      socketManager.socket.off('receive-offer', handleReceiveOffer);
      socketManager.socket.off('receive-answer', handleReceiveAnswer);
      socketManager.socket.off(
        'receive-ice-candidate',
        handleReceiveIceCandidate,
      );
      socketManager.socket.off('toggle-video-media', handleVideoMedia);
      socketManager.socket.off('stream-started', handleStreamStarted);
      socketManager.socket.off('toggle-audio-media', handleAudioMedia);
      socketManager.socket.off('camera-switched', handleSwitchCamera);
      socketManager.socket.off('user-left-from-subroom', handleUserLeftSubRoom);
      socketManager.socket.off('getting-own-id', handleGettingOwnId);
    };
  }, [
    handleMainRoomList,
    handleNewUserJoined,
    handleSubRoomList,
    handleSendSubRoomInvitation,
    handleSubRoomJoinError,
    handleReceiveOffer,
    handleReceiveAnswer,
    handleReceiveIceCandidate,
    handleVideoMedia,
    handleStreamStarted,
    handleAudioMedia,
    handleSwitchCamera,
    handleUserLeftSubRoom,
    handleGettingOwnId,
  ]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.liveText}>
          {subRoomName
            ? `${subRoomName} ${subRoomUsers.length}`
            : 'GuestStream'}
        </Text>
      </View>
      <View style={styles.content}>
        {subRoomName ? (
          <CreateUserSeat
            noOfSeats={6}
            onPress={onInviteModal}
            userInSubRoom={subRoomUsers}
            localStream={participantLocalStream}
            remoteStreams={remoteStreams}
          />
        ) : (
          <TouchableOpacity
            onPress={handleCreateRoom}
            style={styles.createRoomButton}>
            <Text style={styles.createRoomText}>Create Room</Text>
          </TouchableOpacity>
        )}
      </View>

      <CreateRoomModal isVisible={modalVisible} onClose={onCloseCreateRoom} />
      <InviteModal
        isVisible={inviteVisible}
        userList={mainRoomUsers}
        userInSubRooms={subRoomUsers}
        onBack={onCloseInviteModal}
        onInvited={invitedUserToSubRoom}
      />
    </View>
  );
};

export default UserSubRoomStream;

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
