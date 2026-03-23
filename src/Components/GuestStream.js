import {Alert, StyleSheet, Text, View} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import CreateRoomModal from './Modals/CreateRoomModal';
import {TouchableOpacity} from 'react-native-gesture-handler';
import {useSocket} from '../context/SocketProvider';
import CreateSeats from './Seats/CreateSeats';
import InviteModal from './Modals/InviteModal';
import RemoveModal from './Modals/RemoveModal';

const GuestStream = () => {
  const [modalVisible, setModalVisible] = React.useState(false);
  const [createdSubRoom, setCreatedSubRoom] = React.useState('');
  const [inviteVisible, setInviteVisible] = React.useState(false);
  const [userList, setUserList] = React.useState([]);
  const [subRoomCreatorId, setSubRoomCreatorId] = React.useState(null);
  const [userInSubRoomList, setUserInSubRoomList] = React.useState([]);
  const [invitedSeat, setInvitedSeat] = React.useState(null);
  const [userLeft, setUserLeft] = React.useState('');
  const socket = useSocket();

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

  const handleUserList = users => {
    setUserList(users);
    console.log(users);
  };

  const handleRoomName = roomName => {
    setCreatedSubRoom(roomName);
    //create  peer connection
    console.log(`Sub-room created: ${roomName}`);
  };

  const invitedUserToSubRoom = (invitedUser, invitedUserId) => {
    socket.emit('invite-to-sub-room', {
      roomName: createdSubRoom,
      invitedUser: invitedUser, // Ensure this is not undefined
      invitedUserId: invitedUserId, // Ensure this is not undefined
      seatNumber: invitedSeat,
    });
    onCloseInviteModal();
  };

  const handleSubRoomInvitation = useCallback(data => {
    const {roomName, from, seatNumber} = data;
    Alert.alert(
      'Sub-room Invitation',
      `You have been invited to join sub-room: ${roomName} by ${from}`,
      [
        {
          text: 'Join',
          onPress: () => {
            socket.emit('join-sub-room', {roomName, seatNumber});
            setCreatedSubRoom(roomName);
          },
        },
        {
          text: 'Ignore',
          style: 'cancel',
        },
      ],
      {cancelable: true},
    );
  }, []);

  const handleSubRoomUsers = useCallback(
    ({usersInSubRoom, subRoomCreaterId}) => {
      setUserInSubRoomList(usersInSubRoom);
      setSubRoomCreatorId(subRoomCreaterId);
      // create Peer connection
      console.log('uses in sub Room: ==>', usersInSubRoom);
    },
    [setUserInSubRoomList, setSubRoomCreatorId],
  );

  const onPressLeave = socketId => {
    socket.emit('leave-sub-room', {
      roomName: createdSubRoom,
      socketId: socketId,
    });
    setCreatedSubRoom('');
  };

  const handleUserLeft = ({socketId}) => {
    const user = userList.filter(user => user.id === socketId);
    setUserLeft(user?.[0]?.name);
  };

  const onPressRemove = socketId => {
    socket.emit('remove-user-from-sub-room', {
      roomName: createdSubRoom,
      socketId: socketId,
    });
  };

  const handleUserRemoved = ({roomName}) => {
    setCreatedSubRoom('');
    Alert.alert(
      'Removed from Sub-room',
      `You have been removed from sub-room: ${roomName}`,
      [{text: 'OK', onPress: () => setCreatedSubRoom('')}],
    );
  };

  const onPressVideo = (isVideo, socketId, seatNumber) => {
    socket.emit('toggle-video', {
      roomName: createdSubRoom,
      socketId: socketId,
      isVideo: isVideo,
      seatNumber: seatNumber,
    });
  };

  const onPressAudio = (isAudio, socketId) => {
    socket.emit('toggle-audio', {
      roomName: createdSubRoom,
      socketId: socketId,
      isAudio: isAudio,
    });
  };

  // useEffect(() => {
  //   if (userLeft) {
  //     const timer = setTimeout(() => {
  //       setUserLeft('');
  //     }, 2000);

  //     return () => clearTimeout(timer);
  //   }
  // }, [userLeft]);

  useEffect(() => {
    socket.on('users-list', handleUserList);

    socket.on('sub-room-created', handleRoomName);

    socket.on('sub-room-invitation', handleSubRoomInvitation);

    socket.on('users-in-sub-room', handleSubRoomUsers);

    socket.on('user-left', handleUserLeft);

    socket.on('removed-user-from-sub-room', handleUserRemoved);

    return () => {
      socket.off('users-list', handleUserList);
      socket.off('sub-room-created', handleRoomName);
      socket.off('sub-room-invitation', handleSubRoomInvitation);
      socket.off('users-in-sub-room', handleSubRoomUsers);
      socket.off('user-left', handleUserLeft);
      socket.off('removed-user-from-sub-room', handleUserRemoved);
    };
  }, [
    handleRoomName,
    handleUserList,
    handleSubRoomInvitation,
    handleSubRoomUsers,
    handleUserLeft,
    handleUserRemoved,
  ]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.liveText}>
          {createdSubRoom
            ? `${createdSubRoom} ${userInSubRoomList.length}`
            : 'GuestStream'}
        </Text>
      </View>
      <View style={styles.content}>
        {createdSubRoom ? (
          <CreateSeats
            noOfSeats={2}
            onPress={onInviteModal}
            usersInSubRoom={userInSubRoomList}
            onPressLeave={onPressLeave}
            onPressRemove={onPressRemove}
            onPressVideo={onPressVideo}
            onPressAudio={onPressAudio}
            currentRoom={createdSubRoom}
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
        userList={userList}
        onInvited={invitedUserToSubRoom}
        creatorId={subRoomCreatorId}
        userInSubRooms={userInSubRoomList}
        onBack={onCloseInviteModal}
      />
      <RemoveModal isVisible={userLeft.length > 0} userName={userLeft} />
    </View>
  );
};

export default GuestStream;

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
