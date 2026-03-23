import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useCallback, useRef, useState, useEffect} from 'react';
import {addImage} from '../../Helper/Images';
import FilledSeats from './FilledSeats';
import {useSocket} from '../../context/SocketProvider';
import {
  mediaDevices,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
} from 'react-native-webrtc';
import peer from '../../services/peer';

const config = {
  iceServers: [
    {
      urls: [
        'stun:stun.l.google.com:19302',
        'stun:global.stun.twilio.com:3478',
      ],
    },
  ],
};

const CreateSeats = ({
  noOfSeats,
  onPress,
  usersInSubRoom,
  onPressLeave,
  onPressRemove,
  onPressVideo,
  onPressAudio,
  currentRoom,
}) => {
  const emptyArray = Array.from({length: noOfSeats});
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height / 2.3;
  const numColumns = 2;
  const socket = useSocket();
  const peerConnections = useRef({});
  const [userStreams, setUserStreams] = useState({});
  const [localStream, setLocalStream] = useState(null);
  const seatNumberTrackMap = useRef(new Map());

  const numRows = Math.ceil(emptyArray.length / numColumns);

  const itemHeight = screenHeight / numRows;

  const stopVideoStream = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream('');
    }
  };

  const startVideoStream = useCallback(async () => {
    if (!localStream) {
      const stream = await mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setLocalStream(stream);

      // initialCall()

      usersInSubRoom.forEach(user => {
        if (user.id !== socket.id) {
          initialCall(user.id, user.seatNumber, stream);
        }
      });
    }
  }, [localStream, usersInSubRoom, socket]);

  const createPeerConnection = (socketId, seatNumber) => {
    const pc = new RTCPeerConnection(config);

    pc.onicecandidate = event => {
      if (event.candidate) {
        socket.emit('new-ice-candidate', {
          to: socketId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = event => {
      // console.log('Remote stream received:', event.streams[0]);
      const remoteStream = event.streams[0];
      setUserStreams(prevStream => {
        const updatedStreams = {
          ...prevStream,
          [socketId]: {
            ...prevStream[socketId],
            seatNo: seatNumber,
            stream: remoteStream,
          },
        };
        // console.log('Updated user streams:', updatedStreams);
        return updatedStreams;
      });
    };

    peerConnections.current[socketId] = pc;
    return pc;
  };

  const initialCall = async (socketId, seatNumber, stream) => {
    // const pc = createPeerConnection(socketId, seatNumber);
    // stream.getTracks().forEach(track => pc.addTrack(track, stream));
    const offer = await peer.getOffer();
    // socket.emit('offer', {
    //   roomName: currentRoom,
    //   socketId: socketId,
    //   offer: offer,
    //   targetSeat: seatNumber,
    // });
    socket.emit('user:call', {
      to: socketId,
      offer: offer,
      seatNumber: seatNumber,
    });
    // await pc.setLocalDescription(offer);
    // socket.emit('new-offer', {
    //   to: socketId,
    //   from: socket.id,
    //   offer: offer,
    //   seatNumber: seatNumber,
    // });
  };

  const handleIncommingCall = useCallback(
    async ({from, offer, seatNumber}) => {
      // setRemoteSocketId(from);
      // const stream = await mediaDevices.getUserMedia({
      //   audio: true,
      //   video: true,
      // });
      // setMyStream(stream);
      // setLocalStream(stream);
      // console.log(`Incoming Call`, from, offer, seatNumber);
      const ans = await peer.getAnswer(offer);
      socket.emit('call:accepted', {to: from, ans, seatNumber});
    },
    [socket],
  );

  // const sendStreams = useCallback(
  //   (seatNumber) => {
  //     for (const track of localStream.getTracks()) {
  //       // Add track to peer
  //       peer.peer.addTrack(track, localStream);
  //       // Map the track to the seat number
  //       seatNumberTrackMap.current.set(track, seatNumber);
  //     }
  //   },
  //   [localStream],
  // );

  const sendStreams = useCallback(
    seatNumber => {
      for (const track of localStream.getTracks()) {
        peer.peer.addTrack(track, localStream);
      }
    },
    [localStream],
  );

  const handleCallAccepted = useCallback(
    ({from, ans, seatNumber}) => {
      peer.setLocalDescription(ans);
      // console.log('Call Accepted!', ans);
      sendStreams(seatNumber);
    },
    [sendStreams],
  );

  const handleNegoNeeded = useCallback(async () => {
    // console.log("workig");
    const offer = await peer.getOffer();
    usersInSubRoom.forEach(user => {
      if (user.id !== socket.id) {
        // initialCall(user.id, user.seatNumber, stream);
        socket.emit('peer:nego:needed', {
          offer,
          to: user.id,
          seatNumber: user.seatNumber,
        });
      }
    });
  }, [socket, usersInSubRoom]);

  useEffect(() => {
    peer.peer.addEventListener('negotiationneeded', handleNegoNeeded);
    return () => {
      peer.peer.removeEventListener('negotiationneeded', handleNegoNeeded);
    };
  }, [handleNegoNeeded]);

  const handleNegoNeedIncomming = useCallback(
    async ({from, offer, seatNumber}) => {
      const ans = await peer.getAnswer(offer);
      socket.emit('peer:nego:done', {to: from, ans, seatNumber});
      // console.log('peer:nego:done', seatNumber);
    },
    [socket],
  );

  const handleNegoNeedFinal = useCallback(async ({ans, seatNumber}) => {
    await peer.setLocalDescription(ans);
    // console.log('peer:nego:final', seatNumber);
  }, []);

  // useEffect(() => {
  //   peer.peer.addEventListener('track', async (ev) => {
  //     const remoteStream = ev.streams[0];
  //     console.log('Remote Stream:', remoteStream);
  //     // Retrieve the seat number from the map using the track
  //     remoteStream.getTracks().forEach(track => {
  //       const seatNumber = seatNumberTrackMap.current.get(track);
  //       console.log('Track:', track, 'Seat Number:', seatNumber);
  //     });
  //     // setUserStreams(remoteStream);
  //   });
  // }, []);

  useEffect(() => {
    peer.peer.addEventListener('track', async ev => {
      const remoteStream = ev.streams;
      // console.log('track', remoteStream);
      setUserStreams(remoteStream);
    });
  }, []);

  useEffect(() => {
    // const getMediaStream = async () => {
    //   try {
    //     const stream = await mediaDevices.getUserMedia({
    //       audio: true,
    //       video: true,
    //     });
    //     setLocalStream(stream);

    //     // Start making calls only after the stream is availa
    //     usersInSubRoom.forEach(user => initialCall(user.id, user.seatNumber));
    //   } catch (error) {
    //     console.error('Error accessing media devices.', error);
    //   }
    // };
    // getMediaStream();

    // usersInSubRoom.forEach(user => initialCall(user.id, user.seatNumber));

    // socket.on('new-offer', async ({from, offer, seatNumber}) => {
    //   console.log(offer);
    //   const pc = createPeerConnection(from, seatNumber);
    //   await pc.setRemoteDescription(new RTCSessionDescription(offer));
    //   const answer = await pc.createAnswer();
    //   await pc.setLocalDescription(answer);
    //   socket.emit('new-answer', {to: from, answer, seatNumber});
    // });

    // socket.on('new-answer', async ({from, answer}) => {
    //   console.log(answer);
    //   const pc = peerConnections.current[from];
    //   if (pc) {
    //     await pc.setRemoteDescription(new RTCSessionDescription(answer));
    //   }
    // });

    // socket.on('new-ice-candidate', ({from, candidate}) => {
    //   console.log(candidate);
    //   const pc = peerConnections.current[from];
    //   if (pc) {
    //     pc.addIceCandidate(new RTCIceCandidate(candidate));
    //   }
    // });

    socket.on('incomming:call', handleIncommingCall);
    socket.on('call:accepted', handleCallAccepted);
    socket.on('peer:nego:needed', handleNegoNeedIncomming);
    socket.on('peer:nego:final', handleNegoNeedFinal);

    return () => {
      // socket.off('new-offer');
      // socket.off('new-answer');
      // socket.off('new-ice-candidate');
      socket.off('incomming:call', handleIncommingCall);
      socket.off('call:accepted', handleCallAccepted);
      socket.off('peer:nego:needed', handleNegoNeedIncomming);
      socket.off('peer:nego:final', handleNegoNeedFinal);
      Object.values(peerConnections.current).forEach(pc => pc.close());
    };
  }, [
    handleIncommingCall,
    handleCallAccepted,
    handleNegoNeedIncomming,
    handleNegoNeedFinal,
  ]);

  const renderItem = ({item, index}) => {
    const userAtSeat = usersInSubRoom.find(user => user.seatNumber === index);
    const currentUserIsHost = usersInSubRoom.find(
      user => user.id === socket.id,
    )?.isHost;

    return (
      <View
        style={[
          styles.itemContainer,
          {width: screenWidth / numColumns, height: itemHeight},
        ]}>
        {userAtSeat ? (
          <FilledSeats
            userAtSeat={userAtSeat}
            currentUserId={socket.id}
            currentUserIsHost={currentUserIsHost}
            onPressLeave={onPressLeave}
            onPressRemove={onPressRemove}
            onPressVideo={onPressVideo}
            startVideoStream={startVideoStream}
            stopVideoStream={stopVideoStream}
            onPressAudio={onPressAudio}
            usersInSubRoom={usersInSubRoom}
            currentRoom={currentRoom}
            localStream={localStream}
            userStreams={userStreams}
          />
        ) : (
          <TouchableOpacity onPress={() => onPress(index)}>
            <Image source={addImage} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <FlatList
      data={emptyArray}
      renderItem={renderItem}
      keyExtractor={(item, index) => index.toString()}
      numColumns={numColumns}
      scrollEnabled={false}
    />
  );
};

export default CreateSeats;

const styles = StyleSheet.create({
  itemContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: 'gold',
  },
});
