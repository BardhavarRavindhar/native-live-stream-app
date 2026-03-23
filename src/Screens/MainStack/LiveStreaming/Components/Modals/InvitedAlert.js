import React, {useCallback, useEffect} from 'react';
import {Alert} from 'react-native';
import socketManager from '../../services/SocketManager';
import {useStream} from '../../context/StreamContext';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';

const InvitedAlert = () => {
  const {setSubRoomName, setPastStream} = useStream();
  const navigation = useNavigation();
  const userData = useSelector(state => state.auth.userData);

  // const subRoomCreaterId = userData && userData?.data?._id;
  const userName = userData && userData?.data?.name;
  const handleSendSubRoomInvitation = useCallback(
    ({
      roomName,
      from,
      seatNumber,
      senderName,
      stream,
      roomCreatorUserId,
      roomCreatorSocketId,
      ticketType,
    }) => {
      Alert.alert(
        'Sub-room Invitation',
        `You have been invited to join room: ${roomName} by ${senderName}: ${from}`,
        [
          {
            text: 'Reject',
            style: 'cancel',
          },
          {
            text: 'Accept',
            onPress: () => {
              socketManager.onJoinPastSubRoom(
                roomName,
                seatNumber,
                userName,
                roomCreatorUserId,
                roomCreatorSocketId,
              );
              setSubRoomName(roomName);
              setPastStream(stream);
              navigation.navigate('pastStream', {
                data: stream,
                tcType: ticketType,
              });
            },
          },
        ],
        {cancelable: true},
      );
    },
    [userName, setSubRoomName, setPastStream, navigation],
  );

  useEffect(() => {
    socketManager.onSendPastSubRoomInvitation(handleSendSubRoomInvitation);

    return () => {
      socketManager.socket.off(
        'past-sub-room-invitation',
        handleSendSubRoomInvitation,
      );
    };
  }, [handleSendSubRoomInvitation]);

  return null;
};

export default InvitedAlert;
